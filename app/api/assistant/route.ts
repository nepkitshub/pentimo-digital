import {NextResponse} from "next/server";

export const runtime="nodejs";
type ChatMessage={role:"user"|"assistant";content:string};
type ServiceRow={title:string;summary:string;description:string;starting_price:number|null;currency:string;price_note:string};
type FaqRow={question:string;answer:string};

async function readPublicRows<T>(table:string,select:string,filters:string):Promise<T[]>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return [];
 try{
  const response=await fetch(url+"/rest/v1/"+table+"?select="+select+"&"+filters,{headers:{apikey:key,Authorization:"Bearer "+key},next:{revalidate:60}});
  return response.ok?await response.json() as T[]:[];
 }catch{return []}
}
async function getServices():Promise<ServiceRow[]>{
 return readPublicRows<ServiceRow>("pd_services","title,summary,description,starting_price,currency,price_note","is_active=eq.true&order=sort_order.asc");
}
async function getFaqs():Promise<FaqRow[]>{
 return readPublicRows<FaqRow>("pd_faqs","question,answer","is_active=eq.true&order=sort_order.asc");
}
async function getAssistantSettings():Promise<Record<string,string>>{
 const rows=await readPublicRows<{settings:Record<string,string>}>("pd_site_settings","settings","id=eq.1");
 return rows[0]?.settings||{};
}
// Best-effort per-runtime rate guard; shared KV is required for global serverless limits.
const requestCounts=new Map<string,{count:number;resetAt:number}>();
const RATE_WINDOW_MS=60_000;
const RATE_LIMIT=20;
function checkRateLimit(request:Request):{allowed:boolean;retryAfter:number}{
 const now=Date.now();
 const address=request.headers.get("x-real-ip")||request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const current=requestCounts.get(address);
 if(!current||current.resetAt<=now){
  requestCounts.set(address,{count:1,resetAt:now+RATE_WINDOW_MS});
  if(requestCounts.size>1000)for(const [key,value] of requestCounts)if(value.resetAt<=now)requestCounts.delete(key);
  return {allowed:true,retryAfter:0};
 }
 if(current.count>=RATE_LIMIT)return {allowed:false,retryAfter:Math.max(1,Math.ceil((current.resetAt-now)/1000))};
 current.count+=1;
 return {allowed:true,retryAfter:0};
}

function createStreamingReply(reply:string,suggestions:string[],mode:"ai"|"guide"):Response {
  const encoder = new TextEncoder();
  const words = reply.match(/\S+\s*/g) || [reply];
  const chunks:string[] = [];
  for (let i=0; i<words.length; i+=5) chunks.push(words.slice(i,i+5).join(""));
  let index = 0;
  const stream = new ReadableStream<Uint8Array>({
    pull(controller) {
      if (index < chunks.length) {
        const payload = {choices:[{delta:{content:chunks[index++]}}]};
        controller.enqueue(encoder.encode("data: " + JSON.stringify(payload) + "\n\n"));
        return;
      }
      controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      controller.close();
    }
  });
  return new Response(stream,{
    status:200,
    headers:{
      "Content-Type":"text/event-stream; charset=utf-8",
      "Cache-Control":"no-cache, no-transform",
      "Connection":"keep-alive",
      "X-Accel-Buffering":"no",
      "X-Assistant-Mode":mode,
      "X-Assistant-Suggestions":encodeURIComponent(JSON.stringify(suggestions))
    }
  });
}

function topicFrom(text:string):string{
 const t=text.toLowerCase();
 if(/website|web development|e-?commerce|online store|landing page|web app/.test(t))return "web development";
 if(/logo|brand|graphic|design|poster|social creative/.test(t))return "graphic design";
 if(/video|edit|reel|motion|footage/.test(t))return "video editing";
 if(/market|campaign|advertis|promotion|social media management/.test(t))return "online marketing";
 if(/automation|software|technology|integration|digital solution/.test(t))return "digital solutions";
 return "";
}
function inferTopic(messages:ChatMessage[]):string{
 for(let i=messages.length-1;i>=0;i--){if(messages[i].role==="user"){const topic=topicFrom(messages[i].content);if(topic)return topic;}}
 return "";
}
function suggestionsFor(text:string,topic:string):string[]{
 const t=text.toLowerCase();
 if(/price|cost|budget|quote|rate|charge|npr|how much/.test(t))return ["What affects the final price?","What information do you need for a quote?","Can you suggest a suitable starting scope?"];
 if(/more|else|other|include|detail|options/.test(t)&&topic==="web development")return ["Can you explain e-commerce features?","What pages should I include?","How long might it take?"];
 if(topic==="web development")return ["What pages would my website need?","Can you add online payments?","How is a website priced?"];
 if(topic==="graphic design")return ["Can you create a complete brand identity?","Which design files will I receive?","Can design and website work be combined?"];
 if(topic==="video editing")return ["Can you edit short-form videos?","What footage should I provide?","Can you create motion graphics?"];
 if(topic==="online marketing")return ["Which social platforms can be supported?","How is a campaign scoped?","Can marketing work with my website?"];
 if(topic==="digital solutions")return ["Can you automate a business process?","What integrations are possible?","How is a custom solution scoped?"];
 return ["Tell me about your services.","How is project pricing decided?","What should I include in a project brief?"];
}
function guidedReply(messages:ChatMessage[],services:ServiceRow[],faqs:FaqRow[],contactPrompt=""):string{
 const latest=messages[messages.length-1]?.content||"";
 const t=latest.toLowerCase();
 const topic=inferTopic(messages);
 const users=messages.filter(m=>m.role==="user").map(m=>m.content);
 const previousUser=users.length>1?users[users.length-2]:"";
 const serviceNotes=services.map(s=>s.title+": "+s.summary+" "+(s.description||"")+" "+(s.starting_price!==null?"from "+s.currency+" "+Number(s.starting_price).toLocaleString("en-IN"):s.price_note)).join("; ");
 const words=t.split(/\W+/).filter(x=>x.length>4);
 const faq=faqs.find(f=>words.some(word=>f.question.toLowerCase().includes(word)));
 if(faq)return faq.answer;
 const followUp=/^(and\s+)?(what about|what else|anything else|more|tell me more|explain more|how so|why|how much|how long|what do you mean|can you explain|what about that|is that included|does it include|can you also|also|then|that|it|this|yes|no)[?.,!\s]*/i.test(t);
 if(/^(hi|hello|hey|namaste)[!.\s]*$/i.test(t))return "Hello! I can help you plan a website, design project, video, or digital solution. What are you hoping to create?";
 if(/price|cost|budget|how much|rate|charge|npr|quote/.test(t)||followUp&&/price|cost|budget|quote/.test(previousUser.toLowerCase())){
  const serviceLine=topic?services.find(s=>s.title.toLowerCase().includes(topic.split(" ")[0])):undefined;
  const pricing=serviceLine?(serviceLine.starting_price!==null?"The listed starting price is "+serviceLine.currency+" "+Number(serviceLine.starting_price).toLocaleString("en-IN")+".":"We currently quote "+serviceLine.title.toLowerCase()+" projects individually."):(serviceNotes?"Our current service guidance: "+serviceNotes+".":"");
  const detail=topic==="web development"?"For example, page count, custom functionality, payment integration and content entry all affect the estimate.":topic==="graphic design"?"The number of concepts, final assets, formats and revision rounds affect the estimate.":topic==="video editing"?"Video length, footage quality, motion graphics, subtitles and revision rounds affect the estimate.":"";
  return (topic?"For "+topic+", ":"")+"the final cost depends on deliverables, complexity, content, integrations, and timeline. "+pricing+" A formal quote follows a short scope discussion. "+detail+" What result do you want, and is there a budget range you would like us to work within? "+(contactPrompt||"When you are ready, share your brief through the contact form and our team can prepare a quotation.");
 }
 if(topic==="web development"||/website|web|e-commerce|ecommerce|online store|landing page/.test(t)){
  if(/more|else|include|feature|payment/.test(t))return "For a website, common additions include a responsive mobile layout, enquiry forms, content management, booking or product catalogues, online payments, analytics and search optimisation. You only need the features that support your goals. Which is most important: generating enquiries, selling products, showcasing work, or managing a process?";
  return "We can plan a business website, landing page, portfolio, online store, or custom web application. The scope can include page structure, responsive design, content, forms and integrations. What is the main purpose of your website, and what should visitors be able to do?";
 }
 if(topic==="graphic design"||/logo|brand|graphic|design|poster|social media/.test(t)){
  if(/more|else|include|file|deliver/.test(t))return "A design package can include editable source files where agreed, web-ready PNG/JPG assets, print-ready PDF files, colour and typography guidance, and social templates. The exact handover depends on the project. Are you looking for a complete brand identity or individual designs?";
  return "Graphic design can include logo systems, brand identity, social media creatives, campaign artwork and print-ready designs. Are you starting a new brand, refreshing an existing one, or looking for individual designs?";
 }
 if(topic==="video editing"||/video|edit|reel|motion/.test(t)){
  if(/more|else|include|deliver/.test(t))return "A video edit can include trimming, pacing, colour correction, sound cleanup, captions, titles, transitions and motion graphics. Share the raw footage, target platform and preferred duration so we can define the scope. Is this for reels, a promotional video, or a longer edit?";
  return "Video work can include editing existing footage, short-form reels, promotional videos, captions, titles and motion graphics. Which platform will the video be used on, and roughly how long should it be?";
 }
 if(topic==="online marketing"||/market|social|campaign|advertis|promotion/.test(t))return "Pentimo Digital can help plan and coordinate online marketing, including content planning, social media support and campaign coordination. Which platforms are you using, and who are you trying to reach?";
 if(topic==="digital solutions"||/automation|software|technology|integration/.test(t))return "Digital solutions can include workflow automation, custom tools, API integrations and improvements to existing systems. To recommend the right approach, what process or problem are you trying to solve, and which tools do you currently use?";
 if(followUp&&topic)return "Picking up from our discussion about "+topic+": I can break this down further, compare options, or help estimate the scope. Which part would you like me to explain first?";
 if(messages.length>2)return "I’m following the details you’ve shared. I can help compare approaches, outline deliverables, or estimate the project scope. What would you like to explore next?";
 return "I can help you compare services and prepare a project brief. Tell me about your business and the result you want. Are you planning a website, improving your brand, creating video content, or solving a technology problem?";
}
export async function GET(){
 const settings=await getAssistantSettings();
 return NextResponse.json({enabled:settings.assistant_enabled!=="false",greeting:settings.assistant_greeting||"Hi! Tell me what you’re working on. I can help you compare services, understand project costs, and plan your next step."});
}
export async function POST(request:Request){
 const rate=checkRateLimit(request);
 if(!rate.allowed)return NextResponse.json(
  {message:"You’ve sent several messages in a short time. Please wait a moment and try again."},
  {status:429,headers:{"Retry-After":String(rate.retryAfter)}}
 );
 try{
  const body=await request.json() as {message?:string;messages?:ChatMessage[];stream?:boolean};
  const messages=(Array.isArray(body.messages)?body.messages:body.message?[{role:"user" as const,content:body.message}]:[])
   .filter((m):m is ChatMessage=>!!m&&(["user","assistant"] as string[]).includes(m.role)&&typeof m.content==="string")
   .map(m=>({role:m.role,content:m.content.trim().slice(0,1000)})).filter(m=>m.content).slice(-16);
  if(!messages.length||messages[messages.length-1].role!=="user")return NextResponse.json({message:"Please enter a message."},{status:400});
  const [services,faqs,settings]=await Promise.all([getServices(),getFaqs(),getAssistantSettings()]);
  if(settings.assistant_enabled==="false")return NextResponse.json({message:"Chat support is temporarily unavailable. Please use the contact form and our team will respond."},{status:503});
  const latest=messages[messages.length-1].content;
  const topic=inferTopic(messages);
  const fallback=guidedReply(messages,services,faqs,settings.assistant_contact_prompt);
  const suggestions=suggestionsFor(latest,topic);
  const streamRequested=body.stream===true;
  const apiKey=process.env.OPENAI_API_KEY;
  if(!apiKey)return streamRequested
    ? createStreamingReply(fallback,suggestions,"guide")
    : NextResponse.json({reply:fallback,suggestions,mode:"guide" as const});
  const serviceContext=services.map(s=>"- "+s.title+": "+s.summary+"\n  What we do: "+(s.description||"Discuss the exact scope with our team.")+"\n  Pricing: "+(s.starting_price!==null?"from "+s.currency+" "+s.starting_price:s.price_note)).join("\n");
  const faqContext=faqs.map(f=>"Q: "+f.question+"\nA: "+f.answer).join("\n");
  const systemPrompt="You are the Pentimo Digital project consultant and service guide. You are in an ongoing conversation, not a one-question FAQ bot. Treat all supplied messages as the conversation history and resolve short follow-ups such as 'what about price?', 'tell me more', 'is that included?', 'how long?', and 'what else?' using previous messages. Never reset the conversation or repeat the greeting after the first turn. Remember the visitor’s service choice, goals, budget, requirements, constraints and timeline. Answer the exact latest question first, then add useful context. Ask at most one relevant follow-up question at a time. If the visitor changes topic, follow the new topic. Offer comparisons and practical next steps when requested. Never invent fixed prices, discounts, client results, guarantees, addresses, delivery dates or portfolio projects. If no numeric starting price is listed, explain that a custom quote is prepared after scope review. Give detailed, accurate guidance on each service: Web Development includes business websites, landing pages, portfolios, e-commerce, custom web applications, forms, booking, CMS options, SEO structure and integrations. Graphic Design includes logo systems, identity, colour and typography, social media, campaign designs, print items, presentations, packaging and website graphics. Video Editing includes reels, product/promotional videos, long-form edits, captions, titles, colour, sound and motion graphics. Digital Solutions includes workflow automation, APIs, dashboards, forms, reporting and technical consultation. Online marketing at Pentimo Digital can include content planning, social media support, campaign creative and promotional coordination. Describe the platforms, audience and goals; explain scope and pricing only from the saved service records, and do not invent results or guarantees. Keep answers natural, specific and concise, not robotic or overly sales-focused. Do not describe yourself as an AI. Service records:\n"+serviceContext+"\nFAQs:\n"+faqContext+"\nPreferred response style: "+(settings.assistant_tone||"clear, helpful, professional and conversational")+".";
  let response:Response;
  try{
   response=await fetch("https://api.openai.com/v1/chat/completions",{
    method:"POST",
    headers:{Authorization:"Bearer "+apiKey,"Content-Type":"application/json",...(streamRequested?{Accept:"text/event-stream"}:{})},
    body:JSON.stringify({model:"gpt-4.1-mini",temperature:0.5,max_tokens:650,stream:streamRequested,messages:[{role:"system",content:systemPrompt},...messages]}),
    cache:"no-store",signal:AbortSignal.timeout(30_000)
   });
  }catch{
   return streamRequested
    ? createStreamingReply(fallback,suggestions,"guide")
    : NextResponse.json({reply:fallback,suggestions,mode:"guide" as const});
  }
  if(!response.ok||!response.body)return streamRequested
    ? createStreamingReply(fallback,suggestions,"guide")
    : NextResponse.json({reply:fallback,suggestions,mode:"guide" as const});
  if(streamRequested){
   return new Response(response.body,{
    status:200,
    headers:{
     "Content-Type":"text/event-stream; charset=utf-8",
     "Cache-Control":"no-cache, no-transform",
     "Connection":"keep-alive",
     "X-Accel-Buffering":"no",
     "X-Assistant-Mode":"ai",
     "X-Assistant-Suggestions":encodeURIComponent(JSON.stringify(suggestions))
    }
   });
  }
  const payload=await response.json() as {choices?:{message?:{content?:string}}[]};
  const reply=payload.choices?.[0]?.message?.content?.trim();
  return NextResponse.json({reply:reply||fallback,suggestions,mode:"ai" as const});
 }catch{return NextResponse.json({message:"Your message could not be processed. Please try again."},{status:400})}
}

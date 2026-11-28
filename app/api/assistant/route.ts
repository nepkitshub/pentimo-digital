import {NextResponse} from "next/server";

export const runtime="nodejs";
type ChatMessage={role:"user"|"assistant";content:string};
type ServiceRow={title:string;summary:string;starting_price:number|null;currency:string;price_note:string};

async function getServices():Promise<ServiceRow[]>{
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return [];
 try{const response=await fetch(`${url}/rest/v1/pd_services?select=title,summary,starting_price,currency,price_note&is_active=eq.true&order=sort_order.asc`,{headers:{apikey:key,Authorization:`Bearer ${key}`},cache:"no-store"});return response.ok?await response.json() as ServiceRow[]:[]}catch{return []}
}
async function getFaqs(){
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 if(!url||!key)return [];
 try{const response=await fetch(`${url}/rest/v1/pd_faqs?select=question,answer&is_active=eq.true&order=sort_order.asc`,{headers:{apikey:key,Authorization:`Bearer ${key}`},cache:"no-store"});return response.ok?await response.json() as {question:string;answer:string}[]:[]}catch{return []}
}
function suggestionsFor(text:string):string[]{
 const t=text.toLowerCase();
 if(/price|cost|budget|quote|rate|charge|npr/.test(t))return ["What affects the final price?","Can you suggest a starting scope?","How do I request a formal quote?"];
 if(/website|web|e-?commerce|landing page/.test(t))return ["What pages would my website need?","Can you add online payments?","How long does a typical project take?"];
 if(/design|logo|brand|poster|social/.test(t))return ["Can you create a full brand identity?","What design files will I receive?","Can design and website work be combined?"];
 if(/video|edit|reel|motion/.test(t))return ["Can you edit short-form videos?","What footage should I provide?","Can you create motion graphics?"];
 if(/marketing|campaign|advert|promotion/.test(t))return ["Which social platforms can be supported?","How is a campaign scoped?","Can marketing be coordinated with a website?"];
 return ["Tell me about your services.","How is project pricing decided?","What should I include in a project brief?"];
}
function guidedReply(messages:ChatMessage[],services:ServiceRow[],faqs:{question:string;answer:string}[]):string{
 const latest=messages[messages.length-1]?.content||"";
 const full=messages.filter(m=>m.role==="user").map(m=>m.content).join(" ").toLowerCase();
 const t=latest.toLowerCase();
 const serviceNotes=services.map(s=>`${s.title}: ${s.starting_price!==null?`from ${s.currency} ${Number(s.starting_price).toLocaleString("en-IN")}`:s.price_note}`).join("; ");
 const faq=faqs.find(f=>t.split(/\W+/).filter(x=>x.length>4).some(word=>f.question.toLowerCase().includes(word)));
 if(faq)return faq.answer;
 if(/price|cost|budget|how much|rate|charge|npr|quote/.test(t)||(/price|cost|budget|quote/.test(full)&&/it|that|this|more|detail/.test(t))){
  return `Project cost depends on the deliverables, complexity, content, integrations, and timeline. ${serviceNotes? `Our current guidance is: ${serviceNotes}. `:""}There is no fixed package price until we understand the work. What are you looking to create, and do you have a comfortable budget range?`;
 }
 if(/website|web|e-commerce|ecommerce|online store|landing page/.test(t)||(/website|web/.test(full)&&/that|it|more|include/.test(t))){
  return "For a website, we can plan a business site, landing page, portfolio, online store, or a custom web application. The scope usually covers page structure, responsive design, content, forms, and any integrations you need. What is the main purpose of the site, and what should visitors be able to do?";
 }
 if(/logo|brand|graphic|design|poster|social media/.test(t)){
  return "Graphic design can include a logo system, complete brand identity, social media creatives, campaign artwork, and print-ready files. To scope it well, are you starting a new brand, refreshing an existing one, or looking for individual designs?";
 }
 if(/video|edit|reel|motion/.test(t)){
  return "Video work can include editing existing footage, short-form reels, promotional videos, captions, titles, and motion graphics. What platform will the video be used on, and roughly how long should it be?";
 }
 if(/market|social|campaign|advertis|promotion/.test(t)){
  return "Online marketing can be coordinated through Pentimo’s sister-company partnership. The work may include content planning, social media support, and campaign coordination. Which platforms or audience are you trying to reach?";
 }
 if(/hello|hi|hey|namaste/.test(t)){
  return "Hello! I can help you plan a website, design project, video, digital solution, or online marketing brief. What are you hoping to achieve?";
 }
 if(messages.length>2){
  return "Thanks, that gives me a little more context. To make the recommendation more useful, could you share the main result you want, the most important deliverable, and any deadline you are working toward? I can then help you shape a sensible scope.";
 }
 return "I can help you compare services and prepare a project brief. Tell me a little about your business and the outcome you want. For example, are you trying to launch a website, improve your brand identity, create video content, or reach more people online?";
}
export async function POST(request:Request){
 try{
  const body=await request.json() as {message?:string;messages?:ChatMessage[]};
  const messages=(Array.isArray(body.messages)?body.messages:body.message?[{role:"user" as const,content:body.message}]:[])
   .filter((m):m is ChatMessage=>!!m&&(["user","assistant"] as string[]).includes(m.role)&&typeof m.content==="string")
   .map(m=>({role:m.role,content:m.content.trim().slice(0,1000)})).filter(m=>m.content).slice(-12);
  if(!messages.length||messages[messages.length-1].role!=="user")return NextResponse.json({message:"Please enter a message."},{status:400});
  const services=await getServices();const faqs=await getFaqs();const latest=messages[messages.length-1].content;
  const fallback=guidedReply(messages,services,faqs);
  const suggestions=suggestionsFor(latest);
  const apiKey=process.env.OPENAI_API_KEY;
  if(!apiKey)return NextResponse.json({reply:fallback,suggestions,mode:"guide" as const});
  const serviceContext=services.map(s=>`- ${s.title}: ${s.summary}; ${s.starting_price!==null?`from ${s.currency} ${s.starting_price}`:s.price_note}`).join("\n");
  const faqContext=faqs.map(f=>`Q: ${f.question}\nA: ${f.answer}`).join("\n");
  const response=await fetch("https://api.openai.com/v1/chat/completions",{
   method:"POST",headers:{Authorization:`Bearer ${apiKey}`,"Content-Type":"application/json"},
   body:JSON.stringify({model:"gpt-4.1-mini",temperature:0.45,max_tokens:420,messages:[
    {role:"system",content:`You are the Pentimo Digital website project guide. Have a natural multi-turn conversation. Remember the conversation context in the messages; don't restart or repeat generic introductions on follow-up questions. Ask one useful clarifying question when requirements are unclear. Give practical, specific answers and help the visitor compare services, understand cost factors, and prepare a project brief. Services: web development, graphic design, video editing, digital solutions, and online marketing coordinated through a sister-company partner. Never claim online marketing is fulfilled directly by Pentimo. Never invent fixed prices, discounts, client results, addresses, delivery dates, guarantees, or project examples. If there is no numeric starting price, say that a custom quote is prepared after scope review. Encourage the contact form for a formal quote. Keep replies concise but helpful. Service data:\n${serviceContext}\nFAQs:\n${faqContext}`},
    ...messages
   ]}),cache:"no-store"
  });
  if(!response.ok)return NextResponse.json({reply:fallback,suggestions,mode:"guide" as const});
  const payload=await response.json() as {choices?:{message?:{content?:string}}[]};
  const reply=payload.choices?.[0]?.message?.content?.trim();
  return NextResponse.json({reply:reply||fallback,suggestions,mode:"ai" as const});
 }catch{return NextResponse.json({message:"The service guide could not process that message. Please try again."},{status:400})}
}

import { NextResponse } from "next/server";

export const runtime = "nodejs";

type ServiceRow = { title: string; summary: string; starting_price: number | null; currency: string; price_note: string };

async function getServices(): Promise<ServiceRow[]> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return [];
  try {
    const response = await fetch(`${url}/rest/v1/pd_services?select=title,summary,starting_price,currency,price_note&is_active=eq.true&order=sort_order.asc`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      cache: "no-store"
    });
    if (!response.ok) return [];
    return await response.json() as ServiceRow[];
  } catch {
    return [];
  }
}

function guidedReply(message: string, services: ServiceRow[]) {
  const text = message.toLowerCase();
  const serviceList = services.map(service => service.title).join(", ") || "web development, graphic design, video editing, and digital solutions";
  if (/price|cost|budget|how much|rate|charge|npr|quote/.test(text)) {
    const priceNotes = services.map(service => `${service.title}: ${service.starting_price !== null ? `from ${service.currency} ${Number(service.starting_price).toLocaleString("en-IN")}` : service.price_note}`).join("; ");
    return `Pentimo currently scopes projects individually. ${priceNotes ? `Our current pricing notes are: ${priceNotes}. ` : ""}The final quotation depends on the deliverables, complexity, timeline, and any integrations. Tell us what you need and the budget range you have in mind, and the team can prepare a more useful estimate. The initial discussion does not commit you to a project.`;
  }
  if (/website|web|e-commerce|ecommerce|online store/.test(text)) {
    return "For a website, we can discuss a business website, landing page, portfolio, e-commerce experience, or a custom web application. Cost depends on the number of pages, features, content, and integrations. What kind of website are you planning, and what should visitors be able to do?";
  }
  if (/logo|brand|graphic|design|poster|social media/.test(text)) {
    return "Our graphic design work can include logo systems, brand identity, social media creatives, campaign visuals, and print-ready designs. The quotation depends on how many assets you need, the formats, and the usage. Do you need a complete identity or a specific design deliverable?";
  }
  if (/video|edit|reel|motion/.test(text)) {
    return "We work on video editing, short-form social content, promotional videos, captions, titles, and motion graphics. Pricing depends on video length, source footage, edit complexity, and revisions. What platform and approximate video length are you targeting?";
  }
  if (/market|social|campaign|advertis|promotion/.test(text)) {
    return "Pentimo can coordinate online marketing requirements through its sister-company partnership. This may include content planning, social media support, and campaign coordination. The exact scope and quotation are confirmed with the partner based on your goals. Which platforms are you focusing on?";
  }
  if (/hello|hi|hey|namaste/.test(text)) {
    return "Hello! I can help you explore our services and plan a project. We work across web development, graphic design, video editing, digital solutions, and partner-enabled online marketing. What would you like to make?";
  }
  return `I can help you explore ${serviceList}. To point you in the right direction, tell me a little about your business, what you want to create or improve, and any budget or deadline you are working with. If you prefer, you can also send the team a project enquiry.`;
}

export async function POST(request: Request) {
  try {
    const body = await request.json() as { message?: string };
    const message = body.message?.trim();
    if (!message || message.length > 1000) {
      return NextResponse.json({ message: "Please enter a question of up to 1,000 characters." }, { status: 400 });
    }
    const services = await getServices();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ reply: guidedReply(message, services), mode: "guide" as const });

    const context = services.map(service =>
      `- ${service.title}: ${service.summary}. Price: ${service.starting_price !== null ? `${service.currency} ${service.starting_price} starting from` : service.price_note}.`
    ).join("\n");
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        temperature: 0.35,
        max_tokens: 350,
        messages: [
          { role: "system", content: `You are the Pentimo Digital website service assistant. Explain services clearly, help visitors scope projects, and collect useful context. The company offers web development, graphic design, video editing, digital solutions, and online marketing coordinated through a sister-company partner. Never claim that the marketing is delivered directly by Pentimo. Never invent fixed prices, discounts, client results, addresses, turnaround times, or guarantees. When no starting price is recorded, say that pricing is a custom quotation based on scope. Encourage visitors to use the project enquiry form for a formal quote. Be concise and professional. Current service data:\n${context || "Service details are provided on the website."}` },
          { role: "user", content: message }
        ]
      }),
      cache: "no-store"
    });
    if (!response.ok) {
      return NextResponse.json({ reply: guidedReply(message, services), mode: "guide" as const });
    }
    const result = await response.json() as { choices?: { message?: { content?: string } }[] };
    const reply = result.choices?.[0]?.message?.content?.trim();
    return NextResponse.json({ reply: reply || guidedReply(message, services), mode: "ai" as const });
  } catch {
    return NextResponse.json({ message: "The service guide could not process that message. Please try again." }, { status: 400 });
  }
}

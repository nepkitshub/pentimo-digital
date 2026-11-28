import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

const notificationRequests=new Map<string,{count:number;resetAt:number}>();
const notificationWindow=60_000;
const notificationLimit=8;

function checkNotificationLimit(request:Request):{allowed:boolean;retryAfter:number}{
  const now=Date.now();
  const ip=request.headers.get("x-real-ip")||request.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
  const entry=notificationRequests.get(ip);
  if(!entry||entry.resetAt<=now){
    notificationRequests.set(ip,{count:1,resetAt:now+notificationWindow});
    if(notificationRequests.size>1000){
      for(const [key,value] of notificationRequests)if(value.resetAt<=now)notificationRequests.delete(key);
    }
    return {allowed:true,retryAfter:0};
  }
  if(entry.count>=notificationLimit)return {allowed:false,retryAfter:Math.max(1,Math.ceil((entry.resetAt-now)/1000))};
  entry.count+=1;
  return {allowed:true,retryAfter:0};
}

type ContactPayload = { name?: string; email?: string; phone?: string; service?: string; budget?: string; message?: string };

export async function POST(request: Request) {
  const limit=checkNotificationLimit(request);
  if(!limit.allowed){
    return NextResponse.json(
      {message:"Too many notification requests. Please wait before trying again."},
      {status:429,headers:{"Retry-After":String(limit.retryAfter)}}
    );
  }
  const contentLength=Number(request.headers.get("content-length")||0);
  if(contentLength>16_384)return NextResponse.json({message:"Request is too large."},{status:413});
  try {
    const payload = await request.json() as ContactPayload;
    const name = payload.name?.trim();
    const email = payload.email?.trim();
    const phone = payload.phone?.trim() || "Not provided";
    const service = payload.service?.trim() || "Not specified";
    const budget = payload.budget?.trim() || "Not specified";
    const message = payload.message?.trim();

    if (!name || name.length > 100 || !email || email.length > 254 ||
        !/^\S+@\S+\.\S+$/.test(email) || phone.length > 30 ||
        service.length > 100 || budget.length > 100 ||
        !message || message.length < 10 || message.length > 4000) {
      return NextResponse.json({ message: "Please provide valid contact and project details." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO_EMAIL;
    const from = process.env.CONTACT_FROM_EMAIL;
    if (!apiKey || !to || !from) {
      return NextResponse.json({ message: "Email notification is not configured." }, { status: 503 });
    }

    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from, to, replyTo: email,
      subject: `New Pentimo Digital enquiry — ${service}`,
      text: [
        `Name: ${name}`, `Email: ${email}`, `Phone: ${phone}`,
        `Service: ${service}`, `Budget: ${budget}`, "",
        "Project details:", message
      ].join("\n")
    });

    if (result.error) return NextResponse.json({ message: "Email notification could not be delivered." }, { status: 502 });
    return NextResponse.json({ message: "Enquiry notification sent." });
  } catch {
    return NextResponse.json({ message: "Invalid request." }, { status: 400 });
  }
}

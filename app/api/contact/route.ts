import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

type ContactPayload = { name?: string; email?: string; service?: string; message?: string };

export async function POST(request: Request) {
  try {
    const payload = await request.json() as ContactPayload;
    const name = payload.name?.trim();
    const email = payload.email?.trim();
    const service = payload.service?.trim() || "Not specified";
    const message = payload.message?.trim();

    if (!name || !email || !message || message.length < 10 || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ message: "Please provide a valid name, email, and project message." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const to = process.env.CONTACT_TO_EMAIL;
    const from = process.env.CONTACT_FROM_EMAIL;

    if (!apiKey || !to || !from) {
      return NextResponse.json({ message: "The enquiry form is not configured yet. Please try again later." }, { status: 503 });
    }

    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from,
      to,
      replyTo: email,
      subject: `New Pentimo Digital enquiry — ${service}`,
      text: `Name: ${name}\nEmail: ${email}\nService: ${service}\n\nMessage:\n${message}`
    });

    if (result.error) return NextResponse.json({ message: "We could not send your enquiry. Please try again later." }, { status: 502 });
    return NextResponse.json({ message: "Your enquiry was sent successfully." });
  } catch {
    return NextResponse.json({ message: "Invalid request. Please try again." }, { status: 400 });
  }
}

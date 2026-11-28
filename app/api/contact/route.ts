import { NextResponse } from "next/server";
import { Resend } from "resend";

export const runtime = "nodejs";

type ContactPayload = { name?: string; email?: string; phone?: string; service?: string; budget?: string; message?: string };

export async function POST(request: Request) {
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

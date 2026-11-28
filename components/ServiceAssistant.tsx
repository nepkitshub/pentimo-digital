"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowUpRight, Bot, LoaderCircle, Send, Sparkles } from "lucide-react";

type ChatMessage = { role: "user" | "assistant"; content: string };

const starters = ["How much does a website cost?", "Which service is right for my business?", "Can I combine design and development?"];

export function ServiceAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "Hello! I can help you understand Pentimo’s services, project costs, and the best next step. What are you planning to create?" }
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<"ai" | "guide" | "unknown">("unknown");

  async function sendMessage(event?: FormEvent<HTMLFormElement>, prompt?: string) {
    event?.preventDefault();
    const content = (prompt ?? input).trim();
    if (!content || busy) return;
    setInput("");
    setMessages(current => [...current, { role: "user", content }]);
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content })
      });
      const data = await response.json() as { reply?: string; mode?: "ai" | "guide"; message?: string };
      if (!response.ok) throw new Error(data.message || "The assistant is unavailable right now.");
      setMode(data.mode || "guide");
      setMessages(current => [...current, { role: "assistant", content: data.reply || "Please share a little more about your project." }]);
    } catch (error) {
      setMessages(current => [...current, { role: "assistant", content: error instanceof Error ? error.message : "Please try again, or send us a project enquiry." }]);
    } finally {
      setBusy(false);
    }
  }

  return <section className="section assistant-section" id="service-assistant">
    <div className="container assistant-layout">
      <div className="assistant-copy">
        <div className="eyebrow">A little help, right when you need it</div>
        <h2>Not sure where<br/>to <span className="gradient-text">start?</span></h2>
        <p>Ask about our web development, graphic design, video editing, digital solutions, or partner-enabled online marketing. You can also ask how project costs are estimated.</p>
        <div className="assistant-points"><span><Sparkles size={16}/> Service guidance</span><span><Sparkles size={16}/> Cost expectations</span><span><Sparkles size={16}/> Project next steps</span></div>
        <Link href="/contact" className="assistant-contact-link">Prefer a direct conversation? Contact the team <ArrowUpRight size={16}/></Link>
      </div>
      <div className="assistant-widget">
        <div className="assistant-widget-head"><span className="assistant-bot-icon"><Bot size={19}/></span><span><strong>Pentimo service guide</strong><small>{mode === "ai" ? "AI assistant online" : mode === "guide" ? "Service guide · instant replies" : "Ask a question about your project"}</small></span><span className="assistant-live-dot"/></div>
        <div className="assistant-messages" aria-live="polite">
          {messages.map((message, index) => <div className={`assistant-message ${message.role}`} key={index}><span>{message.role === "assistant" ? "P" : "YOU"}</span><p>{message.content}</p></div>)}
          {busy && <div className="assistant-thinking"><LoaderCircle size={16}/> Preparing a reply…</div>}
        </div>
        {messages.length === 1 && <div className="assistant-starters">{starters.map(item => <button key={item} type="button" onClick={() => void sendMessage(undefined, item)}>{item} <ArrowUpRight size={13}/></button>)}</div>}
        <form className="assistant-input-row" onSubmit={sendMessage}>
          <label className="sr-only" htmlFor="assistant-input">Message the service guide</label>
          <input id="assistant-input" value={input} onChange={event => setInput(event.target.value)} placeholder="Type your question…" maxLength={1000} disabled={busy}/>
          <button type="submit" aria-label="Send message" disabled={busy || !input.trim()}><Send size={17}/></button>
        </form>
        <div className="assistant-disclaimer">Project quotes are confirmed by the team. Do not share passwords or confidential information here.</div>
      </div>
    </div>
  </section>;
}

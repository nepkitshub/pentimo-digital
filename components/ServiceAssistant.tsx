"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, ChevronDown, MessageCircle, RotateCcw, Send, X } from "lucide-react";

type Message={role:"user"|"assistant";content:string};
type AssistantReply={reply:string;suggestions?:string[];mode?:"ai"|"guide"};

const starters=["What services do you offer?","How is a website priced?","I need help choosing a service."];

export function ServiceAssistant() {
  const [open,setOpen]=useState(false);
  const [messages,setMessages]=useState<Message[]>([{role:"assistant",content:"Hi! Tell me what you’re working on. I can help you compare services, understand project costs, or figure out the best next step."}]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [suggestions,setSuggestions]=useState(starters);
  const scrollRef=useRef<HTMLDivElement>(null);
  const conversationVersion=useRef(0);
  useEffect(()=>{if(open)scrollRef.current?.scrollTo({top:scrollRef.current.scrollHeight,behavior:"smooth"})},[messages,open,busy]);
  useEffect(()=>{
    let active=true;
    const initialVersion=conversationVersion.current;
    fetch("/api/assistant").then(response=>response.ok?response.json():null).then(data=>{
      if(!active||initialVersion!==conversationVersion.current)return;
      if(data?.greeting)setMessages(current=>current.length===1&&current[0].role==="assistant"
        ?[{role:"assistant",content:String(data.greeting)}]:current);
      if(data?.enabled===false)setSuggestions(["Contact the team","View services"]);
    }).catch(()=>undefined);
    return()=>{active=false};
  },[]);
  function resetConversation(){
    conversationVersion.current+=1;
    setMessages([{role:"assistant",content:"Let’s start a new conversation. What would you like help planning?"}]);
    setSuggestions(starters);setInput("");setBusy(false);
  }
  useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=old}},[open]);

  async function sendMessage(event?:FormEvent<HTMLFormElement>,prompt?:string) {
    event?.preventDefault();
    const content=(prompt??input).trim();
    if(!content||busy)return;
    const requestVersion=conversationVersion.current;
    const history=[...messages,{role:"user" as const,content}].slice(-12);
    setMessages(history);setInput("");setBusy(true);
    try {
      const response=await fetch("/api/assistant",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history})});
      const data=await response.json() as AssistantReply & {message?:string};
      if(!response.ok)throw new Error(data.message||"Please try again.");
      if(requestVersion!==conversationVersion.current)return;
      const assistantMessage:Message={role:"assistant",content:data.reply};
      setMessages(current=>[...current,assistantMessage].slice(-14));
      setSuggestions(data.suggestions?.length?data.suggestions:["Tell me more about the price.","What would you need from me?","How do I request a quotation?"]);
    } catch(error) {
      if(requestVersion!==conversationVersion.current)return;
      setMessages(current=>[...current,{role:"assistant",content:error instanceof Error?error.message:"Your message could not be sent."}]);
      setSuggestions(["Try again","View services","Contact the team"]);
    } finally {
      if(requestVersion===conversationVersion.current)setBusy(false);
    }
  }

  function choose(prompt:string) {
    if(prompt==="View services"){window.location.href="/services";return}
    if(prompt==="Contact the team"){window.location.href="/contact";return}
    void sendMessage(undefined,prompt);
  }

  return <>
    <button className={`help-fab ${open?"help-fab-open":""}`} type="button" aria-label={open?"Close Pentimo help":"Chat with Pentimo"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}>
      {open?<X size={20}/>:<MessageCircle size={21}/>}<span>{open?"Close":"Need help?"}</span>
    </button>
    {open && <div className="assistant-popover" role="dialog" aria-label="Pentimo service assistant">
      <div className="assistant-widget-head"><span className="assistant-bot-icon"><Bot size={19}/></span><span><strong>How can we help?</strong><small>Services · project planning · quotations</small></span><div className="assistant-head-actions"><button type="button" aria-label="Start a new conversation" title="New conversation" onClick={resetConversation}><RotateCcw size={16}/></button><button type="button" aria-label="Close help" onClick={()=>setOpen(false)}><ChevronDown size={19}/></button></div></div>
      <div className="assistant-messages" ref={scrollRef} aria-live="polite">
        {messages.map((message,index)=><div className={`assistant-message ${message.role}`} key={index}><span>{message.role==="assistant"?"P":"YOU"}</span><p>{message.content}</p></div>)}
        {busy&&<div className="assistant-thinking"><span className="assistant-typing-dots"><i/><i/><i/></span>Typing…</div>}
      </div>
      <div className="assistant-suggestions">{suggestions.map((item,index)=><button key={index} type="button" onClick={()=>choose(item)} disabled={busy}>{item}</button>)}</div>
      <form className="assistant-input-row" onSubmit={sendMessage}>
        <label className="sr-only" htmlFor="assistant-input">Type your message</label>
        <input id="assistant-input" value={input} onChange={event=>setInput(event.target.value)} placeholder="Write a message…" maxLength={1000} disabled={busy}/>
        <button type="submit" aria-label="Send message" disabled={busy||!input.trim()}><Send size={17}/></button>
      </form>
      <div className="assistant-disclaimer">For a formal estimate, send a project enquiry.</div>
    </div>}
  </>;
}

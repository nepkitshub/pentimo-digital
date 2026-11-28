"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Bot, ChevronDown, MessageCircle, RotateCcw, Send, X } from "lucide-react";

type Message={role:"user"|"assistant";content:string};
type AssistantReply={reply:string;suggestions?:string[];mode?:"ai"|"guide"};

function createAssistantMessage(content:string):Message{return {role:"assistant",content};}

const starters=["What services do you offer?","How is a website priced?","I need help choosing a service."];

export function ServiceAssistant() {
  const [open,setOpen]=useState(false);
  const [messages,setMessages]=useState<Message[]>([{role:"assistant",content:"Hi! Tell me what you’re working on. I can help you compare services, understand project costs, or figure out the best next step."}]);
  const [input,setInput]=useState("");
  const [busy,setBusy]=useState(false);
  const [suggestions,setSuggestions]=useState(starters);
  const [assistantMode,setAssistantMode]=useState<"ai"|"guide"|"unknown">("unknown");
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
    setSuggestions(starters);setAssistantMode("unknown");setInput("");setBusy(false);
  }
  useEffect(()=>{if(!open)return;const old=document.body.style.overflow;document.body.style.overflow="hidden";return()=>{document.body.style.overflow=old}},[open]);

  async function sendMessage(event?:FormEvent<HTMLFormElement>,prompt?:string) {
    event?.preventDefault();
    const content=(prompt??input).trim();
    if(!content||busy)return;
    const requestVersion=conversationVersion.current;
    const history:Message[]=[...messages,{role:"user" as const,content}].slice(-12);
    setMessages(history);setInput("");setBusy(true);
    try {
      const response=await fetch("/api/assistant",{
        method:"POST",
        headers:{"Content-Type":"application/json","Accept":"text/event-stream, application/json"},
        body:JSON.stringify({messages:history,stream:true})
      });
      if(!response.ok){
        const failure=await response.json().catch(()=>null) as {message?:string}|null;
        throw new Error(failure?.message||"Please try again.");
      }

      const contentType=response.headers.get("content-type")||"";
      if(contentType.includes("text/event-stream")){
        const mode=response.headers.get("X-Assistant-Mode");
        if(mode==="ai"||mode==="guide")setAssistantMode(mode);
        setMessages([...history,createAssistantMessage("")].slice(-14));
        const reader=response.body?.getReader();
        if(!reader)throw new Error("The live response could not be read.");
        const decoder=new TextDecoder();
        let buffer="";
        let streamedText="";
        let finished=false;

        const applyEvent=(eventText:string)=>{
          const dataLine=eventText.split(/\r?\n/).find(line=>line.startsWith("data:"));
          if(!dataLine)return;
          const raw=dataLine.slice(5).trim();
          if(!raw)return;
          if(raw==="[DONE]"){finished=true;return;}
          try{
            const payload=JSON.parse(raw) as {choices?:{delta?:{content?:string}}[]};
            const delta=payload.choices?.[0]?.delta?.content;
            if(typeof delta!=="string"||!delta)return;
            streamedText+=delta;
            if(requestVersion===conversationVersion.current){
              setMessages(current=>{
                const last=current[current.length-1];
                if(last?.role==="assistant")return [...current.slice(0,-1),{...last,content:last.content+delta}];
                return [...current,createAssistantMessage(delta)].slice(-14);
              });
            }
          }catch{/* Ignore non-JSON keep-alive frames. */}
        };

        while(!finished){
          const {value,done}=await reader.read();
          if(done)break;
          buffer+=decoder.decode(value,{stream:true});
          const frames=buffer.split(/\r?\n\r?\n/);
          buffer=frames.pop()||"";
          for(const frame of frames){applyEvent(frame);if(finished)break;}
        }
        if(buffer.trim()&&!finished)applyEvent(buffer);
        if(requestVersion!==conversationVersion.current)return;
        if(!streamedText.trim())throw new Error("The assistant did not return a response. Please try again.");
        const header=response.headers.get("X-Assistant-Suggestions");
        if(header){
          try{const values=JSON.parse(decodeURIComponent(header)) as string[];if(values.length)setSuggestions(values)}catch{/* Keep the existing suggestions. */}
        }
      }else{
        const data=await response.json() as AssistantReply & {message?:string};
        if(data.mode==="ai"||data.mode==="guide")setAssistantMode(data.mode);
        if(requestVersion!==conversationVersion.current)return;
        setMessages(current=>[...current,createAssistantMessage(data.reply)].slice(-14));
        setSuggestions(data.suggestions?.length?data.suggestions:["Tell me more about the price.","What would you need from me?","How do I request a quotation?"]);
      }
    } catch(error) {
      if(requestVersion!==conversationVersion.current)return;
      const message=error instanceof Error?error.message:"Your message could not be sent.";
      setMessages(current=>{
        const last=current[current.length-1];
        if(last?.role==="assistant"&&!last.content)return [...current.slice(0,-1),createAssistantMessage(message)];
        return [...current,{role:"assistant" as const,content:message}].slice(-14);
      });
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
      <div className="assistant-widget-head"><span className="assistant-bot-icon"><Bot size={19}/></span><span><strong>How can we help?</strong><small>{assistantMode==="ai"?"Live AI · conversation-aware support":assistantMode==="guide"?"Guided support · connect the AI key for generated replies":"Services · project planning · quotations"}</small></span><div className="assistant-head-actions"><button type="button" aria-label="Start a new conversation" title="New conversation" onClick={resetConversation}><RotateCcw size={16}/></button><button type="button" aria-label="Close help" onClick={()=>setOpen(false)}><ChevronDown size={19}/></button></div></div>
      <div className="assistant-messages" ref={scrollRef} aria-live="polite">
        {messages.map((message,index)=><div className={`assistant-message ${message.role}`} key={index}><span>{message.role==="assistant"?"P":"YOU"}</span><p>{message.content}</p></div>)}
        {busy&&<div className="assistant-thinking"><span className="assistant-typing-dots"><i/><i/><i/></span>Replying…</div>}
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

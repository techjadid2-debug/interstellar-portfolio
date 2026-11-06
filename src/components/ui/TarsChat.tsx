"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useJourney } from "@/store/useJourney";

type Msg={role:"user"|"assistant";content:string};
type Phase="idle"|"thinking"|"permission"|"recording"|"transcribing";
export default function TarsChat({section}:{section:number}){
 const t=useTranslations("hud"),e=useTranslations("chatExtra");const locale=useLocale();
 const [open,setOpen]=useState(false),[messages,setMessages]=useState<Msg[]>([]),[input,setInput]=useState(""),[phase,setPhase]=useState<Phase>("idle"),[voiceOn,setVoiceOn]=useState(false),[error,setError]=useState("");
 const dialog=useRef<HTMLDialogElement>(null),launcher=useRef<HTMLButtonElement>(null),inputRef=useRef<HTMLInputElement>(null),list=useRef<HTMLDivElement>(null);
 const controller=useRef<AbortController|null>(null),voiceController=useRef<AbortController|null>(null),recorder=useRef<MediaRecorder|null>(null),stream=useRef<MediaStream|null>(null),audio=useRef<HTMLAudioElement|null>(null),audioUrl=useRef<string|null>(null);
 const generation=useRef(0),busy=useRef(false),voice=useRef(false),retryHistory=useRef<Msg[]|null>(null),active=useRef(false);
 useEffect(()=>{voice.current=voiceOn;},[voiceOn]);
 useEffect(()=>{
  const node=dialog.current;
  if(open&&!node?.open){node?.showModal();inputRef.current?.focus();}
  if(!open&&node?.open)node.close();
 },[open]);
 useEffect(()=>{list.current?.scrollTo({top:list.current.scrollHeight,behavior:"auto"});},[messages,phase,open,error]);
 const stopAudio=()=>{
  voiceController.current?.abort();audio.current?.pause();audio.current=null;
  if(audioUrl.current){URL.revokeObjectURL(audioUrl.current);audioUrl.current=null;}
  if(typeof speechSynthesis!=="undefined")speechSynthesis.cancel();
 };
 const cancelWork=()=>{
  generation.current++;active.current=false;controller.current?.abort();stopAudio();
  if(recorder.current){recorder.current.onstop=null;if(recorder.current.state!=="inactive")recorder.current.stop();recorder.current=null;}
  stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;busy.current=false;
  useJourney.setState({chatStatus:"idle"});
 };
 useEffect(()=>()=>{
  generation.current++;controller.current?.abort();voiceController.current?.abort();
  if(recorder.current){recorder.current.onstop=null;if(recorder.current.state!=="inactive")recorder.current.stop();}
  stream.current?.getTracks().forEach(track=>track.stop());audio.current?.pause();
  if(audioUrl.current)URL.revokeObjectURL(audioUrl.current);
  if(typeof speechSynthesis!=="undefined")speechSynthesis.cancel();
  useJourney.setState({chatStatus:"idle"});
 },[]);
 const close=()=>{cancelWork();setPhase("idle");setOpen(false);launcher.current?.focus();};
 const speak=async(text:string,id:number)=>{
  if(!voice.current||!active.current)return;
  stopAudio();const ac=new AbortController();voiceController.current=ac;
  try{
   const res=await fetch("/api/tts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text}),signal:ac.signal});
   if(!res.ok)throw new Error("voice");
   const blob=await res.blob();if(id!==generation.current||!voice.current||!active.current)return;
   const url=URL.createObjectURL(blob);audioUrl.current=url;const player=new Audio(url);audio.current=player;
   const release=()=>{URL.revokeObjectURL(url);if(audioUrl.current===url)audioUrl.current=null;useJourney.setState({chatStatus:"idle"});};
   player.onended=release;player.onerror=release;
   await player.play();useJourney.setState({chatStatus:"speaking"});
  }catch{
   if(ac.signal.aborted||id!==generation.current||!active.current)return;
   if(typeof speechSynthesis!=="undefined"){
    const utterance=new SpeechSynthesisUtterance(text);utterance.lang=locale==="uz"?"uz-UZ":"en-US";
    utterance.onend=()=>useJourney.setState({chatStatus:"idle"});utterance.onerror=()=>{setError(e("voiceFailed"));useJourney.setState({chatStatus:"idle"});};
    useJourney.setState({chatStatus:"speaking"});speechSynthesis.speak(utterance);
   }else setError(e("voiceFailed"));
  }
 };
 const send=async(text:string,retry=false)=>{
  const content=text.trim();if(busy.current||(!content&&!retry))return;
  stopAudio();busy.current=true;const id=++generation.current;const ac=new AbortController();controller.current=ac;
  const next:Msg[]=retry&&retryHistory.current?retryHistory.current:[...messages,{role:"user",content:content.slice(0,500)}];
  retryHistory.current=next;setMessages(next);setInput("");setError("");setPhase("thinking");useJourney.setState({chatStatus:"thinking"});
  try{
   const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:next.slice(-8)}),signal:ac.signal});
   if(!res.ok)throw new Error(res.status===429?"rateLimit":"unavailable");
   const data=await res.json();if(typeof data.reply!=="string"||!data.reply.trim())throw new Error("unavailable");
   if(id!==generation.current)return;
   setMessages([...next,{role:"assistant",content:data.reply}]);retryHistory.current=null;void speak(data.reply,id);
  }catch(err){if(!ac.signal.aborted&&id===generation.current)setError(e(err instanceof Error&&err.message==="rateLimit"?"rateLimit":"unavailable"));}
  finally{if(id===generation.current){busy.current=false;setPhase("idle");if(useJourney.getState().chatStatus==="thinking")useJourney.setState({chatStatus:"idle"});}}
 };
 const startRecording=async()=>{
  if(busy.current)return;
  if(!navigator.mediaDevices?.getUserMedia||typeof MediaRecorder==="undefined"){setError(e("micUnsupported"));return;}
  stopAudio();busy.current=true;const id=++generation.current;setError("");setPhase("permission");
  try{
   const media=await navigator.mediaDevices.getUserMedia({audio:true});
   if(id!==generation.current||!active.current){media.getTracks().forEach(track=>track.stop());return;}
   stream.current=media;
   const mime=["audio/webm;codecs=opus","audio/mp4","audio/webm"].find(type=>MediaRecorder.isTypeSupported(type));
   const rec=new MediaRecorder(media,mime?{mimeType:mime}:undefined);recorder.current=rec;const chunks:Blob[]=[];
   rec.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
   rec.onstop=async()=>{
    media.getTracks().forEach(track=>track.stop());stream.current=null;
    if(id!==generation.current)return;
    const blob=new Blob(chunks,{type:rec.mimeType});
    if(blob.size<100){busy.current=false;setPhase("idle");useJourney.setState({chatStatus:"idle"});return;}
    setPhase("transcribing");useJourney.setState({chatStatus:"thinking"});const ac=new AbortController();controller.current=ac;
    try{
     const form=new FormData();form.append("audio",blob,rec.mimeType.includes("mp4")?"voice.mp4":"voice.webm");form.append("language",locale);
     const res=await fetch("/api/stt",{method:"POST",body:form,signal:ac.signal});if(!res.ok)throw new Error("stt");
     const data=await res.json();if(id!==generation.current)return;
     busy.current=false;setPhase("idle");useJourney.setState({chatStatus:"idle"});
     if(typeof data.text==="string"&&data.text.trim())await send(data.text);
    }catch{if(id===generation.current&&!ac.signal.aborted){setError(e("unavailable"));busy.current=false;setPhase("idle");useJourney.setState({chatStatus:"idle"});}}
   };
   rec.start();setPhase("recording");useJourney.setState({chatStatus:"recording"});
  }catch{if(id===generation.current){stream.current?.getTracks().forEach(track=>track.stop());stream.current=null;busy.current=false;setPhase("idle");setError(e("micDenied"));}}
 };
 const toggleRecording=()=>{if(recorder.current?.state==="recording")recorder.current.stop();else void startRecording();};
 const toggleVoice=()=>{if(voiceOn){stopAudio();useJourney.setState({chatStatus:"idle"});}voice.current=!voiceOn;setVoiceOn(!voiceOn);};
 return <>
  <button ref={launcher} className="tars-launcher hud-panel" aria-haspopup="dialog" aria-expanded={open} aria-controls="tars-dialog" onClick={()=>{active.current=true;setOpen(true);}}><span className="tars-icon" aria-hidden="true">▥</span><span><strong>TARS</strong><small>{t("chatHint")}</small></span><span className="tars-online" aria-hidden="true"/></button>
  <dialog id="tars-dialog" ref={dialog} className="tars-dialog" aria-labelledby="tars-title" onCancel={close} onClose={()=>{if(open)close();}} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)close();}}}>
   <div className="chat-header"><div><h2 id="tars-title">{e("title")}</h2><span>{t("tarsHumor")}</span></div><div className="chat-header-actions"><button className="icon-button" onClick={toggleVoice} aria-pressed={voiceOn} aria-label={voiceOn?t("chatVoiceOn"):t("chatVoiceOff")}><span aria-hidden="true">{voiceOn?"♫":"♩"}</span></button><button className="icon-button" onClick={close} aria-label={t("chatClose")}>×</button></div></div>
   <div ref={list} className="chat-messages" role="log" aria-live="polite" aria-relevant="additions text"><p className="chat-bubble">{t("chatGreeting")}</p>{messages.length===0&&<><p className="chat-context">{t(`tars.s${section}`)}</p><div className="chat-prompts">{["prompt1","prompt2","prompt3"].map(key=><button key={key} onClick={()=>void send(e(key))} disabled={phase!=="idle"}>{e(key)} ↗</button>)}</div></>}{messages.map((m,i)=><p key={i} className={`chat-bubble ${m.role==="user"?"chat-user":""}`}>{m.content}</p>)}
    {phase!=="idle"&&<p className="chat-status" role="status">{phase==="recording"?e("recording"):phase==="transcribing"?e("transcribing"):t("chatThinking")}</p>}
   </div>
   {error&&<div className="chat-error" role="alert"><p>{error}</p>{messages[messages.length-1]?.role==="user"&&<button disabled={phase!=="idle"} onClick={()=>void send("",true)}>{e("retry")} ↻</button>}</div>}
   <form className="chat-form" onSubmit={event=>{event.preventDefault();void send(input);}}>
    <button className={`icon-button ${phase==="recording"?"is-recording":""}`} type="button" onClick={toggleRecording} disabled={phase!=="idle"&&phase!=="recording"} aria-pressed={phase==="recording"} aria-label={phase==="recording"?e("stopRecording"):e("startRecording")}><span aria-hidden="true">{phase==="recording"?"■":"◉"}</span></button>
    <label className="sr-only" htmlFor="tars-input">{e("inputLabel")}</label><input ref={inputRef} id="tars-input" value={input} onChange={event=>setInput(event.target.value)} placeholder={t("chatPlaceholder")} maxLength={500} autoComplete="off" disabled={phase!=="idle"}/><button className="chat-send" disabled={phase!=="idle"||!input.trim()} aria-label={t("chatSend")}>↑</button>
   </form>
  </dialog>
 </>;
}

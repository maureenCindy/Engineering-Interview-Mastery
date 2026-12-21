import { useEffect, useState, useCallback } from "react";
import { Alert, Button, Checkbox, Chip, FormControlLabel, LinearProgress, MenuItem, TextField } from "@mui/material";
import BookmarkBorderRounded from "@mui/icons-material/BookmarkBorderRounded";
import BookmarkRounded from "@mui/icons-material/BookmarkRounded";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import { mutate, request, type Bookmark, type Module, type QueueOverview, type StudyPlan, type StudyQueue } from "./api";

const bookmarkPath = (kind:string,id:string) => `/api/v1/study/bookmarks/${kind}/${encodeURIComponent(id)}`;
const message = (e:unknown) => e instanceof Error ? e.message : "Could not complete this request.";

export function BookmarkButton({kind,id,releaseId}:{kind:"note"|"card";id:string;releaseId:string}) {
  const [saved,setSaved]=useState<boolean|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  useEffect(()=>{
    const c=new AbortController();
    request<Bookmark[]>("/api/v1/study/bookmarks",{signal:c.signal})
      .then(v=>{if(!c.signal.aborted) setSaved(v.some(b=>b.kind===kind&&b.id===id));})
      .catch(e=>{if(!c.signal.aborted) setError(message(e));});
    return ()=>c.abort();
  },[kind,id,releaseId]);
  async function toggle(){
    setBusy(true);setError("");
    try {
      if(saved) await mutate(bookmarkPath(kind,id),"DELETE");
      else await mutate(bookmarkPath(kind,id),"PUT",undefined,releaseId);
      setSaved(!saved);
    }catch(e){setError(message(e));}finally{setBusy(false);}
  }
  return <div className="bookmark-control"><Button aria-pressed={saved===true} disabled={saved===null||busy} onClick={toggle}
    startIcon={saved?<BookmarkRounded/>:<BookmarkBorderRounded/>}>{saved?"Bookmarked":"Bookmark"}</Button>{error&&<Alert severity="warning">{error}</Alert>}</div>;
}

export function StudyPage({modules,releaseId,openCard,openNote}:{modules:Module[];releaseId?:string;
  openCard:(id:string,module:string,queueId?:string)=>void;openNote:(id:string,module:string)=>void}) {
  const [plan,setPlan]=useState<StudyPlan|null>(null);
  const [draft,setDraft]=useState<StudyPlan|null>(null);
  const [overview,setOverview]=useState<QueueOverview|null>(null);
  const [bookmarks,setBookmarks]=useState<Bookmark[]>([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [loading,setLoading]=useState(true);
  const [pending,setPending]=useState<{mode:"due"|"mixed";key:string;planVersion:number;releaseId:string}|null>(null);
  const load=useCallback(async(signal?:AbortSignal)=>{
    setLoading(true);setError("");
    try {
      const [p,q,b]=await Promise.all([request<StudyPlan>("/api/v1/me/plan",{signal}),request<QueueOverview>("/api/v1/study/queue",{signal}),request<Bookmark[]>("/api/v1/study/bookmarks",{signal})]);
      if(signal?.aborted)return;
      setPlan(p);setDraft(p);setOverview(q);setBookmarks(b);
    }catch(e){if(!signal?.aborted)setError(message(e));}finally{if(!signal?.aborted)setLoading(false);}
  },[]);
  useEffect(()=>{const c=new AbortController();void load(c.signal);return()=>c.abort();},[load,releaseId]);
  const dirty=JSON.stringify(plan)!==JSON.stringify(draft);
  const queue=overview?.queue;
  const active=queue?.status==="ACTIVE";
  const available=modules.filter(m=>m.cards>0);
  const unavailable=draft?.moduleIds.filter(id=>!available.some(m=>m.id===id))??[];
  async function save(){
    if(!draft||!releaseId)return;
    setBusy(true);setError("");
    try{const p=await mutate<StudyPlan>("/api/v1/me/plan","PUT",draft,releaseId);setPlan(p);setDraft(p);
      setOverview(await request<QueueOverview>("/api/v1/study/queue"));}
    catch(e){setError(message(e));}finally{setBusy(false);}
  }
  async function start(mode:"due"|"mixed"){
    if(!plan||!releaseId)return;
    setBusy(true);setError("");
    const command=pending?.mode===mode&&pending.planVersion===plan.version&&pending.releaseId===releaseId?pending:
      {mode,key:crypto.randomUUID(),planVersion:plan.version,releaseId};
    setPending(command);
    try{
      const q=await mutate<StudyQueue>("/api/v1/study/queue","POST",{mode,planVersion:command.planVersion,requestKey:command.key},releaseId);
      setPending(null);
      if(q.status==="ACTIVE"&&q.current)openCard(q.current.cardId,q.current.moduleId,q.id);
      else await load();
    }catch(e){setError(message(e));}finally{setBusy(false);}
  }
  async function abandon(){
    if(!queue)return;
    setBusy(true);setError("");
    try{await mutate(`/api/v1/study/queue/${queue.id}/abandon`,"POST",{version:queue.version});await load();}
    catch(e){setError(message(e));}finally{setBusy(false);}
  }
  async function remove(b:Bookmark){
    setBusy(true);setError("");
    try{await mutate(bookmarkPath(b.kind,b.id),"DELETE");setBookmarks(previous=>previous.filter(v=>v.kind!==b.kind||v.id!==b.id));}
    catch(e){setError(message(e));}finally{setBusy(false);}
  }
  return <>
    <div className="page-title"><h1>My study</h1><p>Make steady progress, one focused session at a time.</p></div>
    {error&&<Alert severity="warning" action={<Button onClick={()=>{setPending(null);void load();}}>Refresh</Button>}>{error}</Alert>}
    {loading?<LinearProgress aria-label="Loading study workspace"/>:<>
      <section className="panel study-focus">
        <div className="section-heading"><div><p className="eyebrow">Practice</p><h2>{active?"Continue your session":"Your next session"}</h2></div>{active&&<Chip label={queue.targetRole} variant="outlined"/>}</div>
        {!releaseId?<p>No active content release. Your plan, bookmarks and history are retained.</p>:active&&queue.current&&queue.releaseId===releaseId?<>
          <p><strong>{queue.cursor} of {queue.size}</strong> cards reviewed. Your place is saved.</p>
          <LinearProgress variant="determinate" value={100*queue.cursor/queue.size} aria-label="Session progress"/>
          <div className="study-actions"><Button variant="contained" endIcon={<ArrowForwardRounded/>} disabled={busy} onClick={()=>openCard(queue.current!.cardId,queue.current!.moduleId,queue.id)}>Resume session</Button><Button disabled={busy} onClick={abandon}>End session</Button></div>
        </>:<>
          {queue?.status==="COMPLETE"&&<Alert severity="success">Session complete: {queue.size} cards reviewed.</Alert>}
          {queue?.status==="INVALIDATED"&&<Alert severity="info">The content release changed. Finished reviews are saved; start a new session for current material.</Alert>}
          <div className="study-metrics">{[["Due",overview?.due??0],["Relearn",overview?.relearn??0],["New",overview?.newCards??0]].map(([label,n])=><div key={label}><strong>{n}</strong><span>{label}</span></div>)}</div>
          <p className="muted">Due reviews first, then changed content, then new cards. Your plan limits each session.</p>
          <div className="study-actions"><Button variant="contained" disabled={busy||dirty||!overview||overview.due+overview.relearn+overview.newCards===0||!!pending&&pending.mode!=="mixed"} onClick={()=>start("mixed")}>Start study session</Button><Button variant="outlined" disabled={busy||dirty||!overview||overview.due+overview.relearn===0||!!pending&&pending.mode!=="due"} onClick={()=>start("due")}>Review only</Button></div>
          {!!overview&&overview.due+overview.relearn+overview.newCards===0&&<p>No cards ready in your current plan.</p>}
        </>}
      </section>
      <div className="study-columns">
      <section className="panel"><h2>My learning plan</h2><p className="muted">Change your pace and the modules you want to practise. Changes apply to the next session.</p>
        {draft&&<div className="study-form">
          <TextField select label="Cards per session" value={draft.pace} disabled={busy||!releaseId} onChange={e=>setDraft({...draft,pace:Number(e.target.value)})}>
            {Array.from({length:30},(_,i)=><MenuItem key={i+1} value={i+1}>{i+1}</MenuItem>)}
          </TextField>
          <TextField select label="Module focus" value={draft.scope} disabled={busy||!releaseId} onChange={e=>setDraft({...draft,scope:e.target.value as StudyPlan["scope"],moduleIds:[]})}><MenuItem value="all">All available modules</MenuItem><MenuItem value="selected">Choose modules</MenuItem></TextField>
          {draft.scope==="selected"&&<div className="study-modules">{available.map(m=><FormControlLabel key={m.id} control={<Checkbox checked={draft.moduleIds.includes(m.id)} disabled={busy||!releaseId} onChange={(_,checked)=>setDraft({...draft,moduleIds:checked?[...draft.moduleIds,m.id].sort():draft.moduleIds.filter(id=>id!==m.id)})}/>} label={m.title}/>)}
          {unavailable.map(id=><FormControlLabel key={id} control={<Checkbox checked disabled={busy||!releaseId} onChange={()=>setDraft({...draft,moduleIds:draft.moduleIds.filter(v=>v!==id)})}/>} label={id+" (not currently available)"}/>)}</div>}
          <Button variant="outlined" disabled={busy||!releaseId||!dirty||draft.scope==="selected"&&draft.moduleIds.length===0} onClick={save}>Save plan</Button>
        </div>}
      </section>
      <section className="panel"><h2>Bookmarks</h2><p className="muted">Keep useful notes and questions close at hand.</p>
        {!bookmarks.length?<p>No bookmarks yet. Save a note or flashcard as you study.</p>:<div className="bookmark-list">{bookmarks.map(b=><article key={b.kind+b.id}>
          <div><Chip size="small" variant="outlined" label={b.kind==="card"?"Flashcard":"Note"}/><p>{b.label??b.id}</p><small>{b.currentRevision===null?"Not in the current release":b.currentRevision!==b.savedRevision?`Updated from revision ${b.savedRevision} to ${b.currentRevision}`:`Revision ${b.currentRevision}`}</small></div>
          <div className="study-actions">{b.currentRevision!==null&&releaseId&&<Button onClick={()=>b.kind==="card"?openCard(b.id,b.moduleId):openNote(b.id,b.moduleId)}>Open</Button>}<Button disabled={busy} onClick={()=>remove(b)} aria-label={`Remove bookmark ${b.id}`}>Remove</Button></div>
        </article>)}</div>}
      </section></div>
    </>}
  </>;
}

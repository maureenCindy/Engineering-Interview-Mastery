import {useEffect,useState} from "react";
import {Alert,Button,Chip,LinearProgress,MenuItem,TextField} from "@mui/material";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import ScienceOutlined from "@mui/icons-material/ScienceOutlined";
import RecordVoiceOverOutlined from "@mui/icons-material/RecordVoiceOverOutlined";
import TimerOutlined from "@mui/icons-material/TimerOutlined";
import {mutate,request,type LabPath,type LearnerProfile,type Observation,type RehearsalDetail,type RehearsalLibrary,type RehearsalMaterial,type RehearsalMode,type RehearsalSummary} from "./api";

const api="/api/v1/practice/rehearsals";
const errorText=(e:unknown)=>e instanceof Error?e.message:"Unable to load rehearsal.";
const modeLabel=(mode:RehearsalMode)=>mode==="lab"?"Practical lab":"Guided mock";
const stateLabel={ACTIVE:"In progress",COMPLETE:"Complete",ABANDONED:"Ended",INVALIDATED:"Release changed"};
const materialTitles:Record<string,string>={"candidate":"Candidate instructions","starter":"CounterStarter.java","reference-guide":"Reference lab and verification limits","reference-code":"LostUpdate.java","interviewer":"Interviewer and self-review guide","star":"Authentic STAR companion"};
function duration(ms:number) {
  const seconds=Math.floor(Math.max(0,ms)/1000);
  return `${String(Math.floor(seconds/60)).padStart(2,"0")}:${String(seconds%60).padStart(2,"0")}`;
}
function safeDownload(m:RehearsalMaterial) {
  const url=URL.createObjectURL(new Blob([m.text],{type:"text/plain;charset=utf-8"}));
  const a=document.createElement("a");a.href=url;a.download=m.path.split("/").at(-1)??"practice.txt";
  document.body.appendChild(a);a.click();a.remove();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
// Immutable authored Markdown is displayed as escaped, readable text; no HTML,
// link execution, markdown HTML injection or arbitrary code execution.
function DocumentText({text}:{text:string}) {
  const parts=text.split(/(^```[^\n]*\n[\s\S]*?^```[ \t]*$)/gm);
  return <div className="companion-text">{parts.map((part,i)=>part.startsWith("```")?
    <pre key={i}><code>{part.replace(/^```[^\n]*\n/,"").replace(/\n?```[ \t]*$/,"")}</code></pre>:
    <div key={i}>{part.split(/\n\s*\n/).filter(x=>x.trim()).map((block,j)=>{
      const heading=block.match(/^#{1,4}\s+([^\n]+)\s*$/);
      return heading?<h4 key={j}>{heading[1]}</h4>:<p key={j}>{block}</p>;
    })}</div>)}</div>;
}
function Material({material}:{material:RehearsalMaterial}) {
  const code=material.path.endsWith(".java");
  return <details className="companion"><summary>{materialTitles[material.id]??material.id}</summary>
    <div className="companion-inner">
      <p className="muted source-path">{material.path}</p>
      <Button variant="outlined" size="small" onClick={()=>safeDownload(material)}>Download {code?"Java source":"document"}</Button>
      {code?<pre className="source-code"><code>{material.text}</code></pre>:<DocumentText text={material.text}/>}
    </div>
  </details>;
}
function Timer({elapsed,running,planned}:{elapsed:number;running:boolean;planned:number}) {
  const [shown,setShown]=useState(elapsed);
  useEffect(()=>{
    setShown(elapsed);
    if(!running)return;
    const start=performance.now();
    const update=()=>setShown(elapsed+performance.now()-start);
    const t=window.setInterval(update,250);return()=>window.clearInterval(t);
  },[elapsed,running]);
  return <div className="rehearsal-timer">
    <TimerOutlined aria-hidden="true"/><div><span className="timer-value" aria-label="Elapsed practice time">{duration(shown)}</span><small>{running?"Running":"Stopped"} · Suggested {planned} min</small></div>
  </div>;
}

export function RehearsalPage({role,openCard,initialLabPath,premium=true}:{role:LearnerProfile["targetRole"];openCard:(id:string,module:string)=>void;initialLabPath?:LabPath;premium?:boolean}) {
  const [library,setLibrary]=useState<RehearsalLibrary|null>(null);
  const [detail,setDetail]=useState<RehearsalDetail|null>(null);
  const [labPath,setLabPath]=useState<LabPath>(initialLabPath??"lost-update");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [observations,setObservations]=useState<Record<string,Observation>>({});
  const [pending,setPending]=useState<{requestKey:string;mode:RehearsalMode;labPath:LabPath|null;releaseId:string}|null>(null);
  useEffect(()=>{
    const c=new AbortController();
    request<RehearsalLibrary>(api,{signal:c.signal}).then(v=>{if(!c.signal.aborted)setLibrary(v);})
      .catch(e=>{if(!c.signal.aborted)setError(errorText(e));});
    return()=>c.abort();
  },[]);
  async function refreshLibrary(){
    setLibrary(await request<RehearsalLibrary>(api));
  }
  function accept(next:RehearsalDetail) {
    setDetail(next);
    setObservations(Object.fromEntries((next.current?.reference?.expectedIndicators??[]).map(i=>[i.id,"not-observed"])));
  }
  async function open(id:string) {
    setBusy(true);setError("");
    try{accept(await request<RehearsalDetail>(api+"/"+id));}
    catch(e){setError(errorText(e));}finally{setBusy(false);}
  }
  async function start(mode:RehearsalMode) {
    if(!library?.available||!library.releaseId)return;
    setBusy(true);setError("");
    const path=mode==="lab"?labPath:null;
    const b=pending?.mode===mode&&pending.labPath===path&&pending.releaseId===library.releaseId?pending:
      {requestKey:crypto.randomUUID(),mode,labPath:path,releaseId:library.releaseId};
    setPending(b);
    try{accept(await mutate<RehearsalDetail>(api,"POST",b));setPending(null);await refreshLibrary();}
    catch(e){setError(errorText(e));}finally{setBusy(false);}
  }
  async function command(action:string) {
    if(!detail)return;
    if(action==="abandon"&&!window.confirm("End this rehearsal? Completed self-review will remain saved."))return;
    setBusy(true);setError("");
    try{
      const s=detail.session;
      accept(await mutate<RehearsalDetail>(api+"/"+s.id+"/command","POST",
        {version:s.version,releaseId:s.releaseId,action,...(action==="finish"?{observations}:{})}));
      await refreshLibrary();
    }catch(e){setError(errorText(e));}finally{setBusy(false);}
  }
  async function back(){
    setDetail(null);setError("");setBusy(true);
    try{await refreshLibrary();}catch(e){setError(errorText(e));}finally{setBusy(false);}
  }
  async function refresh(){
    if(detail)await open(detail.session.id);
    else {setBusy(true);setError("");setPending(null);try{await refreshLibrary();}catch(e){setError(errorText(e));}finally{setBusy(false);}}
  }
  const active=library?.sessions.find(s=>s.status==="ACTIVE");
  const step=detail?.current;
  const session=detail?.session;
  const sessionRow=(s:RehearsalSummary)=><button key={s.id} className="story-row rehearsal-row" disabled={busy} onClick={()=>open(s.id)}>
    <div><strong>{modeLabel(s.mode)} · {s.targetRole}</strong><span>{new Date(s.createdAt).toLocaleString()} · {s.cursor}/{s.size} steps</span></div>
    <Chip size="small" label={stateLabel[s.status]} variant="outlined"/>
  </button>;
  return <>
    <div className="page-title"><h1>Labs &amp; mock interviews</h1><p>Practise answering, implementing and explaining your decisions before reviewing the reference.</p></div>
    <Alert severity="info">Draft Module 1.01 rehearsal only. Use synthetic, non-confidential examples. This is self-guided preparation, not an evaluated interview or competency score.</Alert>
    {error&&<Alert severity="warning" action={<Button disabled={busy} onClick={refresh}>Refresh</Button>}>{error}</Alert>}
    {!detail?<>
      {!library&&!error?<LinearProgress aria-label="Loading practice library"/>:null}
      {library&&<>
        {!premium?<Alert severity="info">Saved rehearsal history remains available. Restore premium access to resume or start practice.</Alert>:!library.available&&<Alert severity="warning">The active release does not contain practice companions. Publish a trusted development release with the practice pack to start.</Alert>}
        {active&&<section className="panel rehearsal-resume"><div><h2>{premium?"Continue your rehearsal":"Saved active rehearsal"}</h2><p>{modeLabel(active.mode)} · {active.targetRole} · {active.cursor} of {active.size} steps reviewed or skipped</p></div><Button variant="contained" disabled={busy} onClick={()=>open(active.id)}>{premium?"Resume rehearsal":"View saved session"}</Button></section>}
        {premium&&<div className="rehearsal-options">
          <section className="panel rehearsal-option"><div className="rehearsal-icon"><ScienceOutlined/></div><h2>Practical exercise</h2><p>Reproduce a concurrency defect, repair the invariant and verify it with a controlled counterexample and stress runs.</p><div className="tile-meta"><Chip size="small" label="Java 21 / 25" variant="outlined"/><Chip size="small" label="45–60 min suggested" variant="outlined"/></div>
            <TextField select label="Exercise path" value={labPath} onChange={e=>setLabPath(e.target.value as LabPath)} disabled={busy||!!active||!!pending}>
              <MenuItem value="lost-update">Lost update</MenuItem><MenuItem value="unsafe-publication">Unsafe publication alternative</MenuItem>
            </TextField>
            <Button variant="contained" disabled={busy||!library.available||!!active||!!pending&&pending.mode!=="lab"} onClick={()=>start("lab")}>Start practical</Button>
          </section>
          <section className="panel rehearsal-option"><div className="rehearsal-icon"><RecordVoiceOverOutlined/></div><h2>Guided mock interview</h2><p>Four prompts: concept, repair, system design and authentic STAR. Follow-up questions reflect your target role.</p><div className="tile-meta"><Chip size="small" label={role} variant="outlined"/><Chip size="small" label="28 min suggested" variant="outlined"/></div>
            <p className="muted">Answer aloud or work privately. Pause whenever you need. Review the authored criteria after your attempt.</p>
            <Button variant="contained" disabled={busy||!library.available||!!active||!!pending&&pending.mode!=="mock"} onClick={()=>start("mock")}>Start guided mock</Button>
          </section>
        </div>}
        <section className="panel"><h2>Recent rehearsals</h2>{library.sessions.length?library.sessions.map(sessionRow):<p className="muted">Your saved sessions will appear here.</p>}</section>
      </>}
    </>:session&&<>
      <Button startIcon={<ArrowBackRounded/>} onClick={back} disabled={busy}>Back to practice library</Button>
      <section className="panel rehearsal-header">
        <div><div className="tile-meta"><Chip label={session.targetRole} size="small" variant="outlined"/><Chip label={stateLabel[session.status]} size="small" variant="outlined"/></div><h2>{modeLabel(session.mode)} · Module 1.01</h2><p className="muted">{session.cursor} of {session.size} steps reviewed or skipped{session.labPath? " · "+session.labPath.replace("-"," "):""}</p></div>
        {step&&<Timer elapsed={step.elapsedMillis} running={step.running} planned={step.plannedMinutes}/>}
        <LinearProgress aria-label="Rehearsal steps completed" variant="determinate" value={session.cursor/session.size*100}/>
        {step&&<p className="muted timer-note">When running, the timer continues if you leave or refresh. Pause it when taking a break. Suggested times are not limits.</p>}
      </section>
      {step?<section className="panel rehearsal-question">
        <div className="tile-meta"><span className="eyebrow">Step {step.ordinal+1} of {session.size}</span><Chip size="small" label={step.kind==="star"?"STAR":`${step.cardId} · r${step.revision}`} variant="outlined"/></div>
        <h2>{step.phase==="PROMPT"?"Your prompt":"Review your attempt"}</h2>
        {step.kind==="star"?<DocumentText text={step.prompt}/>:<p className="rehearsal-prompt">{step.prompt}</p>}
        {step.followUps.length>0&&<details className="companion"><summary>Follow-up questions</summary><ul>{step.followUps.map(x=><li key={x}>{x}</li>)}</ul></details>}
        {session.mode==="lab"&&step.phase==="PROMPT"&&<Alert severity="info">Run Java in your own isolated local environment. The portal never executes or collects your code, logs or credentials. Use the starter for the lost-update path; the unsafe-publication alternative requires your own example.</Alert>}
        {session.labPath==="unsafe-publication"&&step.phase==="DEBRIEF"&&<Alert severity="info">The reference Java code demonstrates the lost-update path, not an unsafe-publication solution. Review your chosen handoff and invariant against its applicable criteria.</Alert>}
        {step.materials.map(m=><Material key={m.id} material={m}/>)}
        {step.phase==="PROMPT"?<div className="study-actions">
          <Button variant="contained" disabled={busy} onClick={()=>command("attempt")}>Record attempt &amp; review</Button>
          <Button variant="outlined" disabled={busy} onClick={()=>command(step.running?"pause":"resume")}>{step.running?"Pause timer":"Resume timer"}</Button>
          <Button disabled={busy} onClick={()=>command("skip")}>Skip without reviewing</Button>
        </div>:<>
          <Alert severity="info">Record only what you actually demonstrated. For tests, distinguish executed evidence from proposed checks. Self-observations do not update your review schedule or competency level.</Alert>
          {step.reference?<div className="rehearsal-reference">
            <h3>Reference answer</h3><p>{step.reference.recallAnswer}</p>
            <h3>Reasoning framework</h3><ul>{step.reference.answerFramework.map(t=><li key={t}>{t}</li>)}</ul>
            <h3>Self-review criteria</h3>
            {step.reference.expectedIndicators.map(i=><div key={i.id} className="criterion"><p><strong>{i.id}</strong> {i.criterion}</p><label htmlFor={`criterion-${i.id}`}>Your observation</label><select id={`criterion-${i.id}`} value={observations[i.id]??"not-observed"} disabled={busy} onChange={e=>setObservations(old=>({...old,[i.id]:e.target.value as Observation}))}><option value="not-observed">Not observed</option><option value="needs-practice">Needs practice</option><option value="self-observed">Self-observed</option></select></div>)}
            <h3>Common pitfalls</h3><ul>{step.reference.redFlags.map(t=><li key={t}>{t}</li>)}</ul><h3>Verification</h3><p>{step.reference.verification}</p>
          </div>:<p>Reflect on your personal contribution, evidence and uncertainty. If you had no relevant actual experience, leave the behavioral evidence unobserved. Save an authentic story in Interview practice if useful.</p>}
          <Button variant="contained" disabled={busy} onClick={()=>command("finish")}>{step.ordinal+1===session.size?"Finish rehearsal":"Save review & next step"}</Button>
        </>}
        <div className="study-actions"><Button color="error" disabled={busy} onClick={()=>command("abandon")}>End rehearsal</Button></div>
      </section>:<section className="panel rehearsal-results">
        <h2>{session.status==="COMPLETE"?"Rehearsal summary":session.status==="INVALIDATED"?"Rehearsal interrupted by content change":"Saved rehearsal"}</h2>
        <p>Elapsed time and self-observations only — not an independently assessed score. Skipped or unreviewed criteria are not evidence of mastery.</p>
        {detail.items.map(i=><article key={i.ordinal} className="rehearsal-result"><div><strong>{i.cardId??"Authentic STAR"}{i.revision?" · r"+i.revision:""}</strong><span className="muted">{i.phase==="REVIEWED"?"Reviewed":i.phase==="SKIPPED"?"Skipped":i.phase==="DEBRIEF"?"Attempted, review unfinished":"Not reviewed"} · {duration(i.elapsedMillis)}</span></div>
          {Object.entries(i.observations).length>0&&<ul>{Object.entries(i.observations).map(([key,val])=><li key={key}>{key}: {val==="self-observed"?"Self-observed":val==="needs-practice"?"Needs practice":"Not observed"}</li>)}</ul>}
          {i.cardId&&library?.releaseId===session.releaseId&&(i.phase!=="REVIEWED"||Object.values(i.observations).some(v=>v!=="self-observed"))&&<Button size="small" onClick={()=>openCard(i.cardId!,"1.01")}>Revisit flashcard</Button>}
        </article>)}
        {detail.debrief.map(m=><Material key={m.id} material={m}/>)}
        <Button variant="outlined" disabled={busy} onClick={back}>Return to practice library</Button>
      </section>}
    </>}
  </>;
}

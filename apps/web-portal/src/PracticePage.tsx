import {useEffect,useState} from "react";
import {Alert,Button,Chip,LinearProgress,MenuItem,TextField} from "@mui/material";
import AddRounded from "@mui/icons-material/AddRounded";
import DownloadRounded from "@mui/icons-material/DownloadRounded";
import {mutate,request,type LearnerProfile,type Story,type StoryDraft,type StorySummary} from "./api";

const path="/api/v1/practice/stories";
const empty=(targetRole:LearnerProfile["targetRole"]):StoryDraft=>({title:"",targetRole,situation:"",task:"",action:"",result:"",evidence:"",reflection:""});
const fields=[
  ["situation","Situation","What was happening? Describe the system, risk, context and constraints."],
  ["task","Task","What were you personally accountable for? What did success require?"],
  ["action","Action","What did you do, why, and what alternatives and trade-offs did you consider?"],
  ["result","Result","What actually changed? Distinguish observed results from intended outcomes."],
  ["evidence","Evidence","What non-confidential observations, tests or metrics support your account? Acknowledge missing evidence."],
  ["reflection","Reflection","What did you learn? What would you do differently?"]
] as const;
const roleGuidance={
  Senior:"Focus on a service or technical problem you owned. Explain diagnosis, your decisions, verification and impact.",
  Staff:"Focus on influence across teams. Explain competing needs, adoption, technical direction and sustained outcomes.",
  Principal:"Focus on an organizational or portfolio-level challenge. Explain strategic choices, alignment, governance and lasting impact."
};
const err=(e:unknown)=>e instanceof Error?e.message:"Unable to complete the request.";
type Editor={id:string;version:number;draft:StoryDraft;original:StoryDraft};
export function PracticePage({role,onDirty,premium=true}:{role:LearnerProfile["targetRole"];onDirty:(dirty:boolean)=>void;premium?:boolean}) {
  const [items,setItems]=useState<StorySummary[]>([]);
  const [editor,setEditor]=useState<Editor|null>(null);
  const [busy,setBusy]=useState(false);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [status,setStatus]=useState("");
  const dirty=!!editor&&JSON.stringify(editor.draft)!==JSON.stringify(editor.original);
  useEffect(()=>{onDirty(dirty);return()=>onDirty(false);},[dirty,onDirty]);
  useEffect(()=>{
    if(!dirty)return;
    const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue="";};
    window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn);
  },[dirty]);
  useEffect(()=>{
    const c=new AbortController();
    request<StorySummary[]>(path,{signal:c.signal}).then(v=>{if(!c.signal.aborted)setItems(v);})
      .catch(e=>{if(!c.signal.aborted)setError(err(e));}).finally(()=>{if(!c.signal.aborted)setLoading(false);});
    return ()=>c.abort();
  },[]);
  const canLeave=()=>!dirty||window.confirm("Discard your unsaved story changes?");
  const choose=(s:Story)=>setEditor({id:s.id,version:s.version,draft:s.draft,original:s.draft});
  async function open(id:string){
    if(!canLeave())return;
    setBusy(true);setError("");setStatus("");
    try{choose(await request<Story>(path+"/"+id));}catch(e){setError(err(e));}finally{setBusy(false);}
  }
  function create(){
    if(!premium||!canLeave())return;
    const draft=empty(role);setEditor({id:crypto.randomUUID(),version:0,draft,original:draft});setError("");setStatus("");
  }
  function change<K extends keyof StoryDraft>(key:K,value:StoryDraft[K]){
    setEditor(e=>e?{...e,draft:{...e.draft,[key]:value}}:e);setStatus("");
  }
  async function save(){
    if(!editor)return;
    setBusy(true);setError("");setStatus("");
    try{
      const next=editor.version===0?await mutate<Story>(path,"POST",{requestKey:editor.id,draft:editor.draft}):
        await mutate<Story>(path+"/"+editor.id,"PUT",{version:editor.version,draft:editor.draft});
      choose(next);setStatus("Story saved privately.");
      setItems(await request<StorySummary[]>(path));
    }catch(e){setError(err(e));}finally{setBusy(false);}
  }
  async function remove(){
    if(!editor||!window.confirm(editor.version===0?"Discard this draft?":"Permanently delete this saved story?"))return;
    setBusy(true);setError("");setStatus("");
    try{
      if(editor.version>0)await mutate(path+"/"+editor.id+"?version="+editor.version,"DELETE");
      setEditor(null);setItems(v=>v.filter(i=>i.id!==editor.id));setStatus(editor.version===0?"Draft discarded.":"Story deleted.");
    }catch(e){setError(err(e));}finally{setBusy(false);}
  }
  async function refresh(){
    if(!canLeave())return;
    setBusy(true);setError("");setStatus("");
    try{setItems(await request<StorySummary[]>(path));setEditor(null);}catch(e){setError(err(e));}finally{setBusy(false);}
  }
  async function download(){
    setBusy(true);setError("");setStatus("");
    try{
      const data=await request<{formatVersion:number;stories:Story[]}>(path+"/export");
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));
      const a=document.createElement("a");a.href=url;a.download="my-star-stories.json";document.body.appendChild(a);a.click();a.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),1000);
      setStatus("Saved stories exported. Keep the file private.");
    }catch(e){setError(err(e));}finally{setBusy(false);}
  }
  return <>
    <div className="page-title"><h1>Interview practice</h1><p>Build a private collection of authentic STAR stories to draw on in interviews.</p></div>
    <Alert severity="info">Use synthetic examples for this local test only. For real interview preparation, never include confidential employer/customer information or invent accomplishments or metrics.</Alert>
    {!premium&&<Alert severity="info">Existing drafts can be edited, exported or deleted. Restore premium access to create new stories.</Alert>}
    {error&&<Alert severity="warning" action={<Button disabled={busy} onClick={refresh}>Refresh</Button>}>{error}</Alert>}
    {status&&<Alert severity="success" role="status">{status}</Alert>}
    {loading?<LinearProgress aria-label="Loading stories"/>:<div className="practice-layout">
      <section className="panel story-list">
        <div className="section-heading"><h2>My stories</h2><Button size="small" disabled={busy||!premium||items.length>=50} startIcon={<AddRounded/>} onClick={create}>New story</Button></div>
        {items.length===0?<p className="muted">No saved stories yet.</p>:items.map(i=><button type="button" key={i.id} className={"story-row"+(editor?.id===i.id?" selected":"")} disabled={busy} onClick={()=>open(i.id)}><strong>{i.title}</strong><span>{i.targetRole}</span></button>)}
        <Button disabled={busy||items.length===0} startIcon={<DownloadRounded/>} onClick={download}>Export saved stories</Button>
      </section>
      {editor?<section className="panel story-editor">
        <div className="section-heading"><h2>{editor.version===0?"New STAR story":"Edit STAR story"}</h2><Chip size="small" label={dirty?"Unsaved changes":editor.version===0?"New draft":"Saved privately"} variant="outlined"/></div>
        <div className="story-form">
          <TextField fullWidth label="Story title" value={editor.draft.title} disabled={busy} onChange={e=>change("title",e.target.value)} slotProps={{htmlInput:{maxLength:120}}} required/>
          <TextField select label="Interview target" value={editor.draft.targetRole} disabled={busy} onChange={e=>change("targetRole",e.target.value as StoryDraft["targetRole"])}>{(["Senior","Staff","Principal"] as const).map(r=><MenuItem key={r} value={r}>{r} Engineer</MenuItem>)}</TextField>
          <p className="muted">{roleGuidance[editor.draft.targetRole]}</p>
          {fields.map(([key,label,guide])=><TextField key={key} fullWidth multiline minRows={3} maxRows={9} label={label} value={editor.draft[key]} helperText={guide} slotProps={{htmlInput:{maxLength:4000}}} disabled={busy} onChange={e=>change(key,e.target.value)}/>)}
          <div className="study-actions"><Button variant="contained" disabled={busy||(!premium&&editor.version===0)||!editor.draft.title.trim()||editor.version>0&&!dirty} onClick={save}>Save story</Button><Button color="error" disabled={busy} onClick={remove}>{editor.version===0?"Discard draft":"Delete story"}</Button></div>
        </div>
      </section>:<section className="panel story-empty"><h2>Prepare your story</h2><p>Choose a genuine experience. Explain your responsibility, reasoning, results and lessons learned. Leave fields incomplete if you need time to gather evidence.</p><Button variant="contained" startIcon={<AddRounded/>} onClick={create} disabled={busy||!premium||items.length>=50}>Create a story</Button></section>}
    </div>}
  </>;
}

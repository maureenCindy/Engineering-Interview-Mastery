import {useState} from "react";
import {Alert,Button,Chip,LinearProgress} from "@mui/material";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import MenuBookOutlined from "@mui/icons-material/MenuBookOutlined";
import ScienceOutlined from "@mui/icons-material/ScienceOutlined";
import StyleOutlined from "@mui/icons-material/StyleOutlined";
import type {CriterionStatus,InsightReason,LabPath,Module,ProgressInsights,RehearsalInsight} from "./api";

const reasonLabels:Record<InsightReason,string>={
  due:"Review due", "rehearsal-gap":"Needs practice", revised:"Revision changed",
  "recall-difficulty":"Difficult recall", assisted:"Try unaided recall",
  "rehearsal-unobserved":"Unobserved criteria", new:"Start new material"
};
const reasonGuidance:Record<InsightReason,string>={
  due:"Revisit this card now that its review is scheduled.",
  "rehearsal-gap":"Your latest saved self-review identified a gap.",
  revised:"You rated an earlier revision, but not this one.",
  "recall-difficulty":"Your latest recall rating was Again or Hard.",
  assisted:"Your last rating followed a note consultation. Try without it.",
  "rehearsal-unobserved":"Rehearse to collect an observation; absence is not failure.",
  new:"Read a linked note or attempt the current flashcard."
};
const statuses:CriterionStatus[]=["needs-practice","not-observed","not-practised","self-observed"];
const statusLabels:Record<CriterionStatus,string>={"needs-practice":"Needs practice","not-observed":"Not observed",
  "not-practised":"Not practised","self-observed":"Self-observed"};
const statusColors:Record<CriterionStatus,string>={"needs-practice":"gap-weak","not-observed":"gap-unobserved",
  "not-practised":"gap-new","self-observed":"gap-observed"};
const pathLabel=(path:LabPath|null)=>path==="unsafe-publication"?"Unsafe publication":"Lost update";
function groupLabel(g:Pick<RehearsalInsight,"mode"|"labPath"|"cardId">) {
  if(g.mode==="lab")return "Practical · "+pathLabel(g.labPath);
  const label=g.cardId.includes("-CONCEPT-")?"Concept explanation":g.cardId.includes("-IMPLEMENT-")?"Implementation repair":"System design";
  return "Mock · "+label;
}
export function InsightsPanel({report,modules,openCard,openNote,openModule,openRehearsal,openStudy}:{
  report:ProgressInsights;modules:Module[];openCard:(id:string,module:string)=>void;
  openNote:(id:string,module:string)=>void;openModule:(id:string,cards?:boolean)=>void;
  openRehearsal:(path?:LabPath)=>void;openStudy:()=>void
}) {
  const [showAll,setShowAll]=useState(false);
  const [filter,setFilter]=useState<"all"|"unreviewed"|"revisit">("all");
  const title=(id:string)=>modules.find(m=>m.id===id)?.title??id;
  if(!report.releaseId)return <Alert severity="info">No active release. Your saved history is retained; current material and criteria are unavailable.</Alert>;
  const reviewed=report.modules.reduce((n,m)=>n+m.reviewed,0);
  const total=report.modules.reduce((n,m)=>n+m.available,0);
  const gaps=report.rehearsals.flatMap(g=>g.criteria);
  const counts=statuses.map(status=>({status,count:gaps.filter(c=>c.status===status).length}));
  const visibleModules=report.modules.filter(m=>filter==="all"||(filter==="unreviewed"?m.newCards+m.revised>0:m.due+m.difficult+m.assisted>0));
  return <div className="insights-stack">
    <section className="panel insight-actions-panel">
      <div className="section-heading"><div><h2>What to work on next</h2><p className="muted">Suggestions from your reviews and {report.role} self-rehearsals, within your {report.studyPlan.scope==="all"?"full curriculum":"selected module"} study plan.</p></div><Button onClick={openStudy} endIcon={<ArrowForwardRounded/>}>My study plan</Button></div>
      {report.actions.length===0?<p className="muted">No current suggestions in your plan. You can revisit a module or change your study scope.</p>:<div className="insight-action-grid">
        {report.actions.slice(0,showAll?report.actions.length:3).map(a=><article key={a.cardId+":"+a.mode+":"+a.labPath} className="insight-action">
          <div className="insight-action-top"><span className="insight-action-icon">{a.mode?<ScienceOutlined fontSize="small"/>:<StyleOutlined fontSize="small"/>}</span><Chip label={reasonLabels[a.reason]} size="small" color={a.reason==="rehearsal-gap"||a.reason==="recall-difficulty"?"warning":"default"}/></div>
          <h3>{a.mode?groupLabel({mode:a.mode,cardId:a.cardId,labPath:a.labPath}):a.notes[0]?.title??title(a.moduleId)}</h3>
          <p>{reasonGuidance[a.reason]}</p>
          <details className="insight-question"><summary>Question & linked notes</summary><p>{a.prompt}</p>
            {a.notes.length>0&&<div className="insight-notes">{a.notes.map(n=><Button key={n.id} startIcon={<MenuBookOutlined/>} onClick={()=>openNote(n.id,a.moduleId)}>{n.title}</Button>)}</div>}
          </details>
          <div className="insight-action-buttons">{a.notes[0]&&<Button size="small" onClick={()=>openNote(a.notes[0].id,a.moduleId)}>Read related note</Button>}
          <Button size="small" variant="outlined" endIcon={<ArrowForwardRounded/>} onClick={()=>a.mode?openRehearsal(a.labPath??undefined):openCard(a.cardId,a.moduleId)}>{a.mode?"Open labs & mocks":"Practise card"}</Button></div>
        </article>)}
      </div>}
      {report.actions.length>3&&<Button className="insight-more" onClick={()=>setShowAll(v=>!v)} aria-expanded={showAll}>{showAll?"Show fewer suggestions":`Show all ${report.actions.length} suggestions`}</Button>}
    </section>
    <section className="panel"><div className="section-heading insight-heading"><div><h2>Module progress</h2><p className="muted">{reviewed} of {total} current flashcards rated across available modules. Note reading is not tracked as completion.</p></div><label className="insight-filter">Show modules<select value={filter} onChange={e=>setFilter(e.target.value as typeof filter)}><option value="all">All available</option><option value="unreviewed">Unreviewed cards</option><option value="revisit">Need revisiting</option></select></label></div>
      {visibleModules.length===0&&<p className="muted">No modules match this filter.</p>}
      {visibleModules.map(m=><div className="module-progress-row insight-module" key={m.moduleId}>
        <div><strong>{title(m.moduleId)}</strong><span>{m.reviewed} / {m.available} rated</span></div>
        <LinearProgress variant="determinate" value={100*m.reviewed/m.available} aria-label={title(m.moduleId)+" rated cards"}/>
        <div className="insight-module-counts"><span>{m.newCards} new</span><span>{m.revised} revised</span><span>{m.due} due</span><span>{m.difficult} difficult</span><span>{m.assisted} last assisted</span></div>
        <Button onClick={()=>openModule(m.moduleId,true)}>Practise module</Button>
      </div>)}
      <p className="muted">{report.unavailableModules} curriculum modules are not yet available. Partial modules contain only their available cards; content coverage is separate in Curriculum.</p>
    </section>
    <section className="panel"><div className="section-heading"><div><h2>{report.role} rehearsal observations</h2><p className="muted">Latest saved self-review per technical prompt and practical path, in this release and target role. No competency or readiness score.</p></div><Button onClick={()=>openRehearsal()} endIcon={<ArrowForwardRounded/>}>Labs & mocks</Button></div>
      {!report.practiceAvailable?<Alert severity="info">Guided rehearsal criteria are unavailable in this release.</Alert>:<>
        <div className="insight-criteria-stats">{counts.map(({status,count})=><div key={status} className={statusColors[status]}><strong>{count}</strong><span>{statusLabels[status]}</span></div>)}</div>
        <p className="muted">Not practised = no saved review; Not observed = a saved review without evidence. Self-observed is your own judgement, not a verified result. The two lab paths are counted separately; private STAR drafts are not evaluated.</p>
        {report.rehearsals.map(g=><details key={g.cardId+":"+g.labPath} className="insight-criterion-group">
          <summary><strong>{groupLabel(g)}</strong><span>{g.criteria.filter(c=>c.status!=="not-practised").length}/{g.criteria.length} recorded</span></summary>
          <div className="insight-criterion-list">{g.criteria.map(c=><div key={c.id}><span className={"criterion-status "+statusColors[c.status]}>{statusLabels[c.status]}</span><p>{c.criterion??("Indicator "+c.id+" · available after rehearsal review")}</p></div>)}</div>
          <Button onClick={()=>openRehearsal(g.labPath??undefined)}>Practise again</Button>
        </details>)}
      </>}
    </section>
  </div>;
}

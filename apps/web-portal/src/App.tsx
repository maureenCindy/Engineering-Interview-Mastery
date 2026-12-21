import { useCallback, useEffect, useState, useRef } from "react";
import { Alert, Button, Chip, Drawer, IconButton, LinearProgress, Skeleton } from "@mui/material";
import MenuRounded from "@mui/icons-material/MenuRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import SpaceDashboardOutlined from "@mui/icons-material/SpaceDashboardOutlined";
import MenuBookOutlined from "@mui/icons-material/MenuBookOutlined";
import StyleOutlined from "@mui/icons-material/StyleOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import RefreshRounded from "@mui/icons-material/RefreshRounded";
import InsightsOutlined from "@mui/icons-material/InsightsOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import BoltOutlined from "@mui/icons-material/BoltOutlined";
import RecordVoiceOverOutlined from "@mui/icons-material/RecordVoiceOverOutlined";
import ScienceOutlined from "@mui/icons-material/ScienceOutlined";
import CreditCardOutlined from "@mui/icons-material/CreditCardOutlined";
import { BillingPage, BillingLocked } from "./BillingPage";
import { InsightsPanel } from "./ProgressInsights";
import { RehearsalPage } from "./RehearsalPage";
import { PracticePage } from "./PracticePage";
import PublishOutlined from "@mui/icons-material/PublishOutlined";
import { StudyPage, BookmarkButton } from "./StudyPage";
import { PublishingPage } from "./PublishingPage";
import TerminalRounded from "@mui/icons-material/TerminalRounded";
import { request, mutate, ApiError, type LearnerProfile, type BillingStatus, type LabPath, type ProgressInsights, type Progress, type StudyState, type Rating, type ReviewResult, type SystemStatus, type Catalogue, type Module, type ModuleContent, type Note, type Card, type Answer } from "./api";

type View = "overview" | "study" | "practice" | "rehearsal" | "curriculum" | "review" | "progress" | "publishing" | "billing" | "status";
type Detail = { kind: "module"; id: string } | { kind: "note"; id: string; module: string } | { kind: "card"; id: string; module: string; queueId?:string } | null;
const pillars = [
  "Concurrency & multithreading", "Distributed systems & networking", "JVM, SQL & performance",
  "Security engineering", "Java, Kotlin & Spring", "Correctness & verification",
  "Software architecture", "Production engineering"
];
const menu = [
  { key: "overview", name: "Overview", icon: SpaceDashboardOutlined },
  { key: "study", name: "My study", icon: BoltOutlined },
  { key: "curriculum", name: "Curriculum", icon: MenuBookOutlined },
  { key: "review", name: "Flashcards", icon: StyleOutlined },
  { key: "practice", name: "Interview practice", icon: RecordVoiceOverOutlined },
  { key: "rehearsal", name: "Labs & mocks", icon: ScienceOutlined },
  { key: "progress", name: "My progress", icon: InsightsOutlined },
  { key: "billing", name: "Account & billing", icon: CreditCardOutlined },
  { key: "publishing", name: "Publishing", icon: PublishOutlined },
  { key: "status", name: "System status", icon: SettingsOutlined }
] as const;
const sectionTitles: Record<string, string> = {
  backend_relevance: "Why it matters", where_encountered: "Where you'll encounter it",
  concept_and_motivation: "Concept and motivation", decision_guidance: "When to use it",
  backend_scenario: "Backend scenario", example_and_verification: "Example and verification",
  production_implications: "Production implications", role_consideration: "Role-specific considerations",
  key_takeaways: "Key takeaways"
};

type Load<T> = { state: "loading" } | { state: "ready"; data: T } | { state: "error"; error: string; status?: number };
function useResource<T>(path: string | null, releaseId?:string, queueId?:string) {
  const [data, setData] = useState<Load<T>>({ state: "loading" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    setData({ state: "loading" });
    request<T>(path, { signal: controller.signal, headers: {...(releaseId?{"X-Content-Release":releaseId}:{}),...(queueId?{"X-Study-Queue":queueId}:{})} })
      .then(value => { if (!controller.signal.aborted) setData({ state: "ready", data: value }); })
      .catch(error => { if (!controller.signal.aborted) setData({ state: "error", error: error instanceof Error ? error.message : "Unable to connect.", status: error instanceof ApiError ? error.status : undefined }); });
    return () => controller.abort();
  }, [path, reload, releaseId, queueId]);
  const refresh = useCallback(() => setReload(x => x + 1), []);
  return { data, refresh };
}
function Loading() { return <div aria-label="Loading" role="status"><Skeleton height={72} /><Skeleton height={130} /></div>; }
function Warning({ text, retry }: { text: string; retry?: () => void }) {
  return <Alert severity="warning" action={retry && <Button size="small" color="inherit" onClick={retry}>Retry</Button>}>{text}</Alert>;
}
function Badge({ module }: { module: Module }) {
  return <Chip size="small" variant="outlined" color={module.availability === "unavailable" ? "default" : "primary"}
    label={module.availability === "released" ? "Released" : module.availability === "preview" ? "Draft preview" : module.availability === "partial-preview" ? "Partial draft" : "Not available"} />;
}
function ModuleTile({ module, open, cardsOnly = false }: { module: Module; open: () => void; cardsOnly?: boolean }) {
  return <article className="module-card">
    <div className="tile-meta"><span className="module-id">{module.id}</span><Badge module={module} /></div>
    <h3>{module.title}</h3>
    <p className="muted">{module.availability === "unavailable" ? "Content not authored for this preview." : `${module.notes} learning notes · ${module.cards} flashcards`}</p>
    {module.availability !== "unavailable" && <>
      <div className="progress-label"><span>{module.availability==="released" ? "Approved objectives assessed" : "Provisional objectives assessed"}</span><strong>{module.assessed}/{module.objectives}</strong></div>
      <LinearProgress aria-label="Provisional assessed objectives" variant="determinate" value={module.objectives ? module.assessed / module.objectives * 100 : 0} />
      <Button className="module-action" variant="text" endIcon={<ArrowForwardRounded />} onClick={open}>{cardsOnly ? "View flashcards" : "Explore module"}</Button>
    </>}
  </article>;
}

export function App() {
  const [view, setView] = useState<View>("overview");
  const [detail, setDetail] = useState<Detail>(null);
  const [nextLabPath,setNextLabPath] = useState<LabPath|undefined>();
  const [storyDirty,setStoryDirty] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [cardsOnly, setCardsOnly] = useState(false);
  const system = useResource<SystemStatus>("/api/v1/system");
  const staging=system.data.state==="ready" && system.data.data.environment==="staging";
  const learnerMode = system.data.state === "ready" && system.data.data.authentication === "oidc";
  const profile = useResource<LearnerProfile>(learnerMode ? "/api/v1/me" : null);
  const signedIn = learnerMode && profile.data.state === "ready";
  const simulation=system.data.state==="ready" && system.data.data.payments==="simulator";
  const [billing,setBilling]=useState<BillingStatus|null>(null);
  const billingEpoch=useRef(0);
  const receiveBilling=useCallback((s:BillingStatus)=>{billingEpoch.current++;setBilling(s);},[]);
  const premium=!simulation||billing?.premium===true;
  useEffect(()=>{
    if(!signedIn||!simulation){setBilling(null);return;}
    let stopped=false;
    async function check(){const epoch=++billingEpoch.current;try{const s=await request<BillingStatus>("/api/v1/billing/status");if(!stopped&&epoch===billingEpoch.current)setBilling(s);}catch{if(!stopped&&epoch===billingEpoch.current)setBilling(null);}}
    void check();const t=window.setInterval(check,15000);window.addEventListener("focus",check);
    return()=>{stopped=true;window.clearInterval(t);window.removeEventListener("focus",check);};
  },[signedIn,simulation,view]);
  useEffect(()=>{if(!premium)setDetail(null);},[premium]);
  // A terminated session or a closure in another tab must hide cached private
  // views promptly; every sensitive API independently enforces lifecycle.
  useEffect(()=>{
    if(!signedIn)return;
    let stopped=false;
    async function check(){
      try{await request<LearnerProfile>("/api/v1/me");}
      catch(e){if(!stopped&&e instanceof ApiError&&[401,403,410].includes(e.status))window.location.replace("/");}
    }
    const timer=window.setInterval(check,15000);window.addEventListener("focus",check);
    return()=>{stopped=true;window.clearInterval(timer);window.removeEventListener("focus",check);};
  },[signedIn]);
  const contentLoaded=system.data.state==="ready" && system.data.data.curriculum!=="not-loaded";
  const approvedRelease=system.data.state==="ready" && system.data.data.curriculum==="approved-release";
  const publisher=signedIn && profile.data.state==="ready" && profile.data.data.publisher===true;
  const progress = useResource<Progress>(signedIn && contentLoaded ? "/api/v1/progress" : null);
  useEffect(() => { if (signedIn && (view === "overview" || view === "progress")) progress.refresh(); }, [view, signedIn, progress.refresh]);
  const catalogue = useResource<Catalogue>(contentLoaded && premium && (!learnerMode || signedIn) ? "/api/v1/preview/catalogue" : null);
  const catalog = contentLoaded && premium && catalogue.data.state === "ready" ? catalogue.data.data : null;
  const navigate = useCallback((next: View) => {
    if(storyDirty&&next!==view&&!window.confirm("Discard your unsaved story changes?"))return;
    setNextLabPath(undefined); setView(next); setDetail(null); setCardsOnly(next === "review"); setDrawer(false);
  }, [storyDirty,view]);
  const openModule = (id: string, flashcards = false) => { setView(flashcards ? "review" : "curriculum"); setCardsOnly(flashcards); setDetail({ kind: "module", id }); };
  const openNote = (id: string, module: string) => { setView("curriculum"); setDetail({ kind: "note", id, module }); };
  const openCard = (id: string, module: string, queueId?:string) => { setView("review"); setCardsOnly(true); setDetail({ kind: "card", id, module, queueId }); };
  const [logoutError, setLogoutError] = useState("");
  async function signOut() {
    if(storyDirty&&!window.confirm("Discard your unsaved story changes and sign out?"))return;
    try { await mutate<void>("/logout", "POST"); window.location.reload(); }
    catch (err) { setLogoutError(err instanceof Error ? err.message : "Could not sign out."); }
  }
  const nav = <nav aria-label="Main navigation" className="navigation">
    {menu.filter(item => ((item.key !== "billing" && item.key !== "progress" && item.key !== "study" && item.key !== "practice" && item.key !== "rehearsal") || signedIn) && (item.key!=="publishing" || publisher)).map(({ key, name, icon: Icon }) => <button type="button" key={key} onClick={() => navigate(key)} aria-current={view === key ? "page" : undefined} className={view === key ? "nav-item active" : "nav-item"}><Icon fontSize="small" /><span>{name}</span></button>)}
  </nav>;
  const brand = <div className="brand"><span className="brand-mark"><TerminalRounded /></span><span>Engineering <strong>Interview Mastery</strong></span></div>;
  const previewModules = catalog?.modules.filter(m => m.availability !== "unavailable") ?? [];
  const page = detail ? "Module library" : menu.find(x => x.key === view)?.name;
  const refresh = () => { system.refresh(); catalogue.refresh(); progress.refresh(); };
  // Publication version is a lightweight coherence check, not a substitute for server authorization.
  useEffect(() => {
    if (!signedIn || view==="practice" || system.data.state!=="ready") return;
    const version=system.data.data.publicationVersion;
    let stopped=false;
    async function check(){try {const latest=await request<SystemStatus>("/api/v1/system");if(!stopped && latest.publicationVersion!==version){setDetail(null);if(view!=="billing")setView("overview");system.refresh();catalogue.refresh();progress.refresh();}}catch{/* next explicit action still rechecks server */}}
    const timer=window.setInterval(check,15000);window.addEventListener("focus",check);
    return ()=>{stopped=true;window.clearInterval(timer);window.removeEventListener("focus",check);};
  },[signedIn,view,system.data,system.refresh,catalogue.refresh,progress.refresh]);

  if (learnerMode && !signedIn) return <div className="signin-shell">
    <div className="signin-brand">{brand}</div>
    <div className="signin-panel">
      <div className="signin-copy"><span className="eyebrow">Your engineering journey</span><h1>Learn with focus.<br />Interview with confidence.</h1><p>Build a habit of explaining complex systems clearly, one concept at a time.</p>
      <div className="signin-features"><span><MenuBookOutlined /> Contextual learning notes</span><span><StyleOutlined /> Active recall & spaced review</span><span><InsightsOutlined /> Personal study progress</span></div></div>
      <div className="signin-action"><span className="brand-mark"><TerminalRounded /></span><h2>Welcome to your workspace</h2><p>{staging?"Sign in with your invited evaluation identity to keep your practice history and pick up where you left off.":"Sign in with your local test identity to keep your practice history and pick up where you left off."}</p>
      {new URLSearchParams(window.location.search).get("account")==="closed"&&<Alert severity="success">Your local portal account is closed. Test renewals have stopped.</Alert>}
      {profile.data.state === "loading" ? <Loading /> : profile.data.state === "error" && profile.data.status !== 401 && profile.data.status !== 410 && profile.data.status !== 403 ? <Warning text={profile.data.error} retry={profile.refresh} /> : <>{profile.data.state==="error"&&profile.data.status===403&&<Alert severity="warning">This identity is not invited to this workspace. Sign in with an invited test account.</Alert>}{profile.data.state==="error"&&profile.data.status===410&&<Alert severity="info">This portal account is closed. You may sign in with a different test identity.</Alert>}<Button component="a" href="/oauth2/authorization/learning" variant="contained" size="large" endIcon={<ArrowForwardRounded />}>Sign in to continue</Button></>}
      <small>{staging?"Private invitation-only evaluation. Use synthetic information; no live payments.":"Private development only. Use synthetic test credentials; no live payments."}</small></div>
    </div>
  </div>;
  return <div className="app-shell">
    <a className="skip" href="#main-content">Skip to content</a>
    <aside className="sidebar">{brand}{nav}<div className="sidebar-end"><span className="status-dot" /> Development preview<br /><small>{signedIn ? (simulation?"Private learner test · simulated billing":"Private learner test · payments disabled") : "No accounts or live payments"}</small></div></aside>
    <Drawer open={drawer} onClose={() => setDrawer(false)} slotProps={{ paper: { sx: { width: "min(84vw, 304px)" } } }}>
      <div className="drawer-heading">{brand}<IconButton aria-label="Close navigation" onClick={() => setDrawer(false)}><CloseRounded /></IconButton></div>{nav}
    </Drawer>
    <div className="workspace">
      <header className="topbar"><div className="header-left"><IconButton className="mobile-menu" aria-label="Open navigation" onClick={() => setDrawer(true)}><MenuRounded /></IconButton><span className="breadcrumb">{page}</span></div><div className="topbar-account">{signedIn && profile.data.state === "ready" ? <><span className="account-name">{profile.data.data.displayName}</span><IconButton aria-label="Sign out" onClick={signOut}><LogoutOutlined /></IconButton></> : <span className="topbar-preview">Development preview</span>}</div></header>
      <main id="main-content" tabIndex={-1}>
        <div className="notice"><span className="status-dot" /><span>{signedIn ? `${staging?"Private staging evaluation":"Local learner test"} · ${approvedRelease ? "Approved release (local test)" : contentLoaded ? "Draft curriculum" : "No active release"} · ${catalog?.releaseVersion ? "Release "+catalog.releaseVersion+" · " : ""}Progress is private and saved. No live payments.` : "Local development · Draft content only. No live payments or saved learner progress."}</span></div>
        {logoutError && <Warning text={logoutError} />}
        {view==="billing" && signedIn ? <BillingPage status={billing} onStatus={receiveBilling} learn={()=>navigate("overview")}/> : !premium && ["study","curriculum","review"].includes(view) ? <BillingLocked open={()=>navigate("billing")}/> : view==="publishing" && publisher ? <PublishingPage onChanged={refresh}/> : view==="study" && signedIn ? <StudyPage modules={previewModules} releaseId={catalog?.releaseId} openNote={openNote} openCard={openCard}/> : view==="rehearsal" && signedIn && profile.data.state==="ready" ? <RehearsalPage key={premium?"rehearsal-access":"rehearsal-history"} role={profile.data.data.targetRole} openCard={openCard} initialLabPath={nextLabPath} premium={premium}/> : view==="practice" && signedIn && profile.data.state==="ready" ? <PracticePage role={profile.data.data.targetRole} onDirty={setStoryDirty} premium={premium}/> : view === "progress" && signedIn && profile.data.state === "ready" ? <ProgressPage profile={profile.data.data} progress={contentLoaded ? progress.data : {state:"error",error:"No active content release. Your saved history is retained."}} refresh={() => {profile.refresh(); progress.refresh();}} openCard={openCard} openNote={openNote} openModule={openModule} modules={previewModules} premium={premium} releaseId={catalog?.releaseId} openStudy={()=>navigate("study")} openRehearsal={path=>{navigate("rehearsal");setNextLabPath(path);}} /> : view === "status" ? <>
          <PageTitle title="System status" description="Inspect the actual connection and enabled capabilities." />
          <section className="panel"><div className="section-heading"><h2>Application services</h2><Button startIcon={<RefreshRounded />} onClick={refresh}>Refresh connection</Button></div>
            {system.data.state === "loading" ? <Loading /> : system.data.state === "error" ? <Warning text={system.data.error} retry={refresh} /> :
              <dl className="status-grid"><dt>Backend API</dt><dd>Connected</dd><dt>Content</dt><dd>{approvedRelease ? "Approved release (local test)" : contentLoaded ? "Isolated draft preview" : "Not loaded"}</dd><dt>Authentication</dt><dd>{learnerMode ? "OIDC (invited test accounts)" : "Not configured"}</dd><dt>Learner state</dt><dd>{learnerMode ? "PostgreSQL" : "Not persisted"}</dd><dt>Payments</dt><dd>{simulation?"Local simulator · no real charges":"Disabled"}</dd></dl>}
          </section>
        </> : detail && contentLoaded ? <DetailPane key={detail.kind + detail.id + (detail.kind==="card"?detail.queueId??"":"")} detail={detail} cardsOnly={cardsOnly} openModule={openModule} openNote={openNote} openCard={openCard} close={() => setDetail(null)} persistent={signedIn} approved={approvedRelease} onReviewed={progress.refresh} onStudy={()=>navigate("study")} /> :
          view === "overview" ? <>
            {signedIn && profile.data.state === "ready" && <div className="learner-welcome"><div><p className="eyebrow">Your study workspace</p><h1>Welcome, {profile.data.data.displayName.split(" ")[0]}.</h1><p>Preparing for <strong>{profile.data.data.targetRole} Engineer</strong></p></div><Button variant="outlined" onClick={() => navigate("study")} endIcon={<ArrowForwardRounded />}>My study</Button></div>}
            {signedIn && premium && contentLoaded && progress.data.state === "ready" && <StudySummary progress={progress.data.data} openCard={openCard} explore={() => navigate("curriculum")} />}
            {!signedIn && <div className="hero"><div><p className="eyebrow">Senior · Staff · Principal</p><h1>Build deeper engineering judgement.</h1><p>Study a concept, practise explaining it, and revisit the reasoning when you need it.</p><Button variant="contained" endIcon={<ArrowForwardRounded />} onClick={() => navigate("curriculum")}>Explore curriculum</Button></div><div className="hero-art" aria-hidden="true"><TerminalRounded /><div className="hero-line" /><div className="hero-line short" /><div className="hero-line medium" /></div></div>}
            {system.data.state === "error" && <Warning text={system.data.error} retry={refresh} />}
            {!premium?<BillingLocked open={()=>navigate("billing")}/>:system.data.state === "loading" ? <Loading /> : catalog ? <>
              {!signedIn && <div className="stats"><Metric label="Learning notes" value={catalog.noteCount} /><Metric label="Flashcards" value={catalog.cardCount} /><Metric label="Provisional objectives (2 modules)" value={`${catalog.provisionalAssessed}/${catalog.objectiveCount}`} /><Metric label="Modules available" value={previewModules.length} /></div>}
              <div className="section-heading"><h2>Start learning</h2><Button endIcon={<ArrowForwardRounded />} onClick={() => navigate("curriculum")}>All modules</Button></div>
              <div className="module-grid">{previewModules.map(module => <ModuleTile key={module.id} module={module} open={() => openModule(module.id)} />)}</div>
            </> : <section className="panel"><h2>Curriculum preview</h2><p>No active content release is available. Your saved history remains private.</p><Button onClick={() => navigate("status")}>View system status</Button>{catalogue.data.state === "error" && <Warning text={catalogue.data.error} retry={refresh} />}</section>}
          </> : <CataloguePage modules={catalog?.modules ?? []} linked={!!catalog} loading={system.data.state === "loading" || (contentLoaded && catalogue.data.state === "loading")} cardsOnly={view === "review"} persistent={signedIn} open={openModule} status={() => navigate("status")} />}
      </main>
      <footer>Engineering Interview Mastery <span>·</span> {staging?"Private staging workspace":"Local development workspace"}</footer>
    </div>
  </div>;
}

function PageTitle({ title, description }: { title: string; description: string }) { return <div className="page-title"><h1>{title}</h1><p>{description}</p></div>; }
function Metric({ label, value }: { label: string; value: string | number }) { return <div className="metric"><span>{label}</span><strong>{value}</strong></div>; }
function CataloguePage({ modules, linked, loading, cardsOnly, persistent, open, status }: { modules: Module[]; linked: boolean; loading: boolean; cardsOnly: boolean; persistent: boolean; open: (id: string, flashcards?: boolean) => void; status: () => void }) {
  const [query, setQuery] = useState("");
  const [available, setAvailable] = useState(true);
  const filtered = modules.filter(m => (!available && !cardsOnly || m.availability !== "unavailable") && `${m.id} ${m.title}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <PageTitle title={cardsOnly ? "Flashcards" : "Curriculum"} description={cardsOnly ? (persistent ? "Choose a module to practise. Your completed reviews are saved." : "Choose a module to practise with its draft question bank. Reviews are not saved in this preview.") : "Browse the syllabus by pillar. Available modules reflect the current publication."} />
    {loading ? <Loading /> : !linked ? <section className="panel"><h2>No content loaded</h2><p>No content is currently published in this local service.</p><Button onClick={status}>Check connection</Button></section> : <>
      <div className="filter-bar"><label className="search"><SearchOutlined /><input aria-label="Search modules" placeholder="Search modules" value={query} onChange={e => setQuery(e.target.value)} /></label>{!cardsOnly && <label className="check"><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} /> Available preview only</label>}</div>
      <p className="muted result-count" role="status">{filtered.length} {filtered.length === 1 ? "module" : "modules"}</p>
      {pillars.map((name, i) => {const group = filtered.filter(m => m.pillar === i + 1); return group.length ? <section key={name} className="pillar-section"><div className="section-heading"><h2>{name}</h2></div><div className="module-grid">{group.map(module => <ModuleTile key={module.id} module={module} cardsOnly={cardsOnly} open={() => open(module.id, cardsOnly)} />)}</div></section> : null;})}
      {!filtered.length && <section className="panel"><h2>No matching modules</h2><Button onClick={() => setQuery("")}>Clear search</Button></section>}
    </>}
  </>;
}

function DetailPane({ detail, cardsOnly, openModule, openNote, openCard, close, persistent, approved, onReviewed, onStudy }: { detail: NonNullable<Detail>; cardsOnly: boolean; openModule: (id: string, flashcards?: boolean) => void; openNote: (id: string, module: string) => void; openCard: (id: string, module: string) => void; close: () => void; persistent: boolean; approved:boolean; onReviewed: () => void; onStudy:()=>void }) {
  if (detail.kind === "module") return <ModulePage id={detail.id} cardsOnly={cardsOnly} openNote={openNote} openCard={openCard} back={close} />;
  if (detail.kind === "note") return <NotePage persistent={persistent} id={detail.id} openCard={id => openCard(id, detail.module)} back={() => openModule(detail.module)} />;
  if (persistent) return <PersistentCardPage id={detail.id} queueId={detail.queueId} approved={approved} back={detail.queueId?onStudy:()=>openModule(detail.module,true)} onReviewed={onReviewed} />;
  return <CardPage id={detail.id} openNote={id => openNote(id, detail.module)} back={() => openModule(detail.module, true)} />;
}

function Back({ onClick, label = "Back to modules" }: { onClick: () => void; label?: string }) {
  return <Button className="back-link" startIcon={<ArrowBackRounded />} onClick={onClick}>{label}</Button>;
}
function ModulePage({ id, cardsOnly, openNote, openCard, back }: { id: string; cardsOnly: boolean; openNote: (id: string, module: string) => void; openCard: (id: string, module: string) => void; back: () => void }) {
  const module = useResource<ModuleContent>(`/api/v1/preview/modules/${encodeURIComponent(id)}`);
  const [tab, setTab] = useState(cardsOnly ? "cards" : "notes");
  return <><Back onClick={back} />{module.data.state === "loading" ? <Loading /> : module.data.state === "error" ? <Warning text={module.data.error} retry={module.refresh} /> : <>
    <PageTitle title={module.data.data.module.title} description={`Module ${id} · ${module.data.data.module.assessed}/${module.data.data.module.objectives} provisionally assessed objectives`} />
    <div className="segmented" aria-label="Module content"><button className={tab === "notes" ? "selected" : ""} aria-pressed={tab === "notes"} onClick={() => setTab("notes")}>Learning notes ({module.data.data.notes.length})</button><button className={tab === "cards" ? "selected" : ""} aria-pressed={tab === "cards"} onClick={() => setTab("cards")}>Flashcards ({module.data.data.cards.length})</button></div>
    <div className="lesson-list">{tab === "notes" ? module.data.data.notes.map(n => <button key={n.id} onClick={() => openNote(n.id, id)}><span className="lesson-icon"><MenuBookOutlined /></span><span><strong>{n.title}</strong><small>{n.readingMinutes} min · Rev {n.revision}</small></span><ArrowForwardRounded className="lesson-arrow" /></button>) :
      module.data.data.cards.map(c => <button key={c.id} onClick={() => openCard(c.id, id)}><span className="lesson-icon"><StyleOutlined /></span><span><strong>{c.prompt}</strong><small>{c.type} · {c.targetLevels.join(", ")} · Rev {c.revision}</small></span><ArrowForwardRounded className="lesson-arrow" /></button>)}</div>
  </>}</>;
}
function NotePage({ id, openCard, back, persistent }: { persistent:boolean; id: string; openCard: (id: string) => void; back: () => void }) {
  const note = useResource<Note>(`/api/v1/preview/notes/${encodeURIComponent(id)}`);
  return <><Back onClick={back} label="Back to module" />{note.data.state === "loading" ? <Loading /> : note.data.state === "error" ? <Warning text={note.data.error} retry={note.refresh} /> : <>
    <PageTitle title={note.data.data.title} description={`${note.data.data.readingMinutes} min read · Revision ${note.data.data.revision} · Development preview`} />
    {persistent&&note.data.data.releaseId&&<BookmarkButton kind="note" id={id} releaseId={note.data.data.releaseId}/>}
    <div className="reader-layout"><article className="panel note-reader"><section><h2>How this applies to your work</h2>{Object.entries(note.data.data.relevance).map(([key, text]) => <p key={key}><strong>{key[0].toUpperCase() + key.slice(1)}:</strong> {text}</p>)}</section>{Object.entries(note.data.data.sections).map(([key, text]) => <section key={key} id={key}><h2>{sectionTitles[key] ?? key.replaceAll("_", " ")}</h2><p>{text}</p></section>)}<section><h2>References</h2><ul>{note.data.data.references.map((r, i) => <li key={i}>{safeReference(r.url) ? <a href={r.url} target="_blank" rel="noreferrer">{r.title} {r.version}</a> : r.title}</li>)}</ul></section></article>
    <aside className="panel related"><h2>Related practice</h2>{note.data.data.relatedCards.map(c => <Button key={c.id} endIcon={<ArrowForwardRounded />} onClick={() => openCard(c.id)}>{c.type} · {c.id.split("-").at(-1)}</Button>)}</aside></div>
  </>}</>;
}
function safeReference(url: string) { try { return new URL(url).protocol === "https:"; } catch { return false; } }

function CardPage({ id, openNote, back }: { id: string; openNote: (id: string) => void; back: () => void }) {
  const card = useResource<Card>(`/api/v1/preview/cards/${encodeURIComponent(id)}`);
  const [attempt, setAttempt] = useState<string | null>(null);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [consultId, setConsultId] = useState<string | null>(null);
  const [assisted, setAssisted] = useState(false);
  const consult = useResource<Note>(consultId ? `/api/v1/preview/notes/${encodeURIComponent(consultId)}` : null);
  async function perform(action: "attempt" | "reveal") {
    setError(""); setBusy(true);
    try {
      if (action === "attempt") {
        const result = await request<{ attemptId: string }>(`/api/v1/preview/cards/${encodeURIComponent(id)}/attempt`, { method: "POST" });
        setAttempt(result.attemptId);
      } else if (attempt) {
        setAnswer(await request<Answer>(`/api/v1/preview/cards/${encodeURIComponent(id)}/reveal`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ attemptId: attempt }) }));
      }
    } catch (err) { setError(err instanceof Error ? err.message : "Request failed."); }
    finally { setBusy(false); }
  }
  return <><Back onClick={back} label="Back to cards" />{card.data.state === "loading" ? <Loading /> : card.data.state === "error" ? <Warning text={card.data.error} retry={card.refresh} /> : <>
    <PageTitle title="Active recall" description={`${card.data.data.id} · Revision ${card.data.data.revision} · Development preview`} />
    <div className="reader-layout"><article className="panel flashcard"><div className="tile-meta"><Chip label={card.data.data.type} color="primary" size="small" variant="outlined" /><span className="muted">{card.data.data.targetLevels.join(" · ")}</span></div><h2>{card.data.data.prompt}</h2><p className="muted">Think through your answer before revealing the reference. No personal response needs to be entered.</p>
      <div className="card-actions">{!attempt ? <Button variant="contained" disabled={busy} onClick={() => perform("attempt")}>I've attempted this</Button> : !answer ? <Button variant="contained" disabled={busy} onClick={() => perform("reveal")}>Reveal answer</Button> : <Button variant="outlined" onClick={() => { setAnswer(null); setAttempt(null); setAssisted(false); setConsultId(null); }}>Practise again</Button>}</div>
      {error && <Warning text={error} />}
      {answer && <div className="answer" aria-live="polite"><h3>Reference answer</h3><p>{answer.recallAnswer}</p><h3>Reasoning framework</h3><ul>{answer.answerFramework.map((x,i) => <li key={i}>{x}</li>)}</ul><h3>Expected indicators</h3><ul>{answer.expectedIndicators.map(x => <li key={x.id}>{x.criterion}</li>)}</ul><h3>Red flags</h3><ul>{answer.redFlags.map((x,i) => <li key={i}>{x}</li>)}</ul><h3>Verification</h3><p>{answer.verification}</p><h3>Follow-up questions</h3><ul>{answer.followUps.map((x,i) => <li key={i}>{x.prompt}</li>)}</ul></div>}
    </article><aside className="panel related"><h2>Consult notes</h2><p className="muted">Read without losing your place. Consultation is assisted study, not independent recall.</p>{card.data.data.relatedNotes.map(n => <Button key={n.id} onClick={() => { setConsultId(n.id); setAssisted(true); }} endIcon={<MenuBookOutlined />}>{n.title}</Button>)}{assisted && <Chip color="primary" variant="outlined" label="Assisted rehearsal" size="small" />}
      {consultId && <div className="consult-box"><Button onClick={() => setConsultId(null)} startIcon={<CloseRounded />}>Return to question</Button>{consult.data.state === "loading" ? <Loading /> : consult.data.state === "error" ? <Warning text={consult.data.error} /> : <><h3>{consult.data.data.title}</h3>{Object.entries(consult.data.data.sections).map(([key,text]) => <section key={key}><h4>{sectionTitles[key] ?? key}</h4><p>{text}</p></section>)}<Button onClick={() => openNote(consultId)}>Open full note (leave question)</Button></>}</div>}
    </aside></div>
  </>}</>;
}

function formatDue(value: string) {
  return new Intl.DateTimeFormat(undefined, {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}).format(new Date(value));
}
function StudySummary({progress,openCard,explore}:{progress:Progress; openCard:(id:string,module:string)=>void; explore:()=>void}) {
  const next = progress.resume ?? progress.dueCards[0];
  return <section className="study-summary">
    <div className="today-focus"><span className="focus-icon"><BoltOutlined /></span><div><span className="eyebrow">Your next step</span><h2>{progress.resume ? "Continue your practice" : progress.due > 0 ? `${progress.due} reviews due` : progress.reviewed > 0 ? "Keep your momentum" : "Ready to learn?"}</h2><p>{progress.resume ? "Pick up at your last unfinished card." : progress.due > 0 ? "Revisit a concept before moving on." : progress.reviewed > 0 ? "Explore another concept or revisit a card." : "Choose a module and try your first flashcard."}</p></div><Button variant="contained" onClick={() => next ? openCard(next.cardId,next.moduleId) : explore()}>{progress.resume ? "Resume" : progress.due > 0 ? "Review now" : progress.reviewed > 0 ? "Keep learning" : "Start learning"}</Button></div>
    <div className="summary-stats"><Metric label="Cards reviewed" value={`${progress.reviewed}/${progress.available}`} /><Metric label="Reviews due" value={progress.due} /><Metric label="Unaided reviews" value={progress.unaidedReviews} /></div>
  </section>;
}
function ProgressPage({profile,progress,refresh,openCard,openNote,openModule,modules,premium,releaseId,openStudy,openRehearsal}:{ profile:LearnerProfile;progress:Load<Progress>;refresh:()=>void;openCard:(id:string,module:string)=>void;openNote:(id:string,module:string)=>void;openModule:(id:string,cards?:boolean)=>void;modules:Module[];premium:boolean;releaseId?:string;openStudy:()=>void;openRehearsal:(path?:LabPath)=>void}) {
  const insights=useResource<ProgressInsights>(premium?"/api/v1/progress/insights":null,releaseId);
  const [role,setRole] = useState(profile.targetRole);
  const [saving,setSaving] = useState(false);
  const [message,setMessage] = useState("");
  async function saveRole() {
    setSaving(true); setMessage("");
    try { await mutate<LearnerProfile>("/api/v1/me/profile","PATCH",{targetRole:role,version:profile.version}); refresh(); }
    catch (e) { setMessage(e instanceof Error ? e.message : "Unable to save."); }
    finally {setSaving(false);}
  }
  return <><PageTitle title="My progress" description="Small, consistent steps add up. Your ratings are your own study reflections, not a competency score." />
    <section className="panel role-panel"><div><h2>Interview target</h2><p className="muted">Your selected level is pinned to new practice attempts.</p></div><div className="role-controls"><label htmlFor="target-role">Target role</label><select id="target-role" value={role} onChange={e=>setRole(e.target.value as LearnerProfile["targetRole"])}><option>Senior</option><option>Staff</option><option>Principal</option></select><Button variant="contained" disabled={saving || role===profile.targetRole} onClick={saveRole}>Save target</Button></div>{message && <Warning text={message}/>}</section>
    {progress.state==="loading" ? <Loading/> : progress.state==="error" ? <Warning text={progress.error} retry={refresh}/> : <>
      <div className="summary-stats progress-overview-stats"><Metric label="Cards reviewed" value={`${progress.data.reviewed}/${progress.data.available}`}/><Metric label="Reviews due" value={progress.data.due}/><Metric label="Unaided reviews (all-time)" value={progress.data.unaidedReviews}/></div>
      {!premium?<Alert severity="info">Your review counts and private stories remain available. Restore access to see linked premium recommendations.</Alert>:insights.data.state==="loading"?<Loading/>:insights.data.state==="error"?<Warning text={insights.data.error} retry={insights.refresh}/>:insights.data.data.releaseId===releaseId&&insights.data.data.role===profile.targetRole?<InsightsPanel report={insights.data.data} modules={modules} openCard={openCard} openNote={openNote} openModule={openModule} openStudy={openStudy} openRehearsal={openRehearsal}/>:<Warning text="Your release or target has changed. Refresh to see the current report." retry={()=>{refresh();insights.refresh();}}/>}
      <section className="panel"><h2>All-time practice history</h2><dl className="status-grid"><dt>Total reviews</dt><dd>{progress.data.totalReviews}</dd><dt>Unaided</dt><dd>{progress.data.unaidedReviews}</dd><dt>Assisted</dt><dd>{progress.data.assistedReviews}</dd></dl><p className="muted">Consulting a note is valuable study. It is recorded separately from unaided recall.</p><h3>Due next</h3>{!premium?<p className="muted">Restore access to revisit scheduled cards.</p>:progress.data.dueCards.length ? progress.data.dueCards.map(c=><Button key={c.cardId} onClick={()=>openCard(c.cardId,c.moduleId)}>{c.cardId} · {formatDue(c.dueAt)}</Button>) : <p className="muted">No scheduled reviews due right now.</p>}</section>
    </>}
  </>;
}

function AnswerContent({answer}:{answer:Answer}) {
  return <div className="answer" aria-live="polite"><h3>Reference answer</h3><p>{answer.recallAnswer}</p><h3>Reasoning framework</h3><ul>{answer.answerFramework.map((x,i)=><li key={i}>{x}</li>)}</ul><h3>Expected indicators</h3><ul>{answer.expectedIndicators.map(x=><li key={x.id}>{x.criterion}</li>)}</ul><h3>Red flags</h3><ul>{answer.redFlags.map((x,i)=><li key={i}>{x}</li>)}</ul><h3>Verification</h3><p>{answer.verification}</p><h3>Follow-up questions</h3><ul>{answer.followUps.map((x,i)=><li key={i}>{x.prompt}</li>)}</ul></div>;
}
function PersistentCardPage({id,approved,back,onReviewed,queueId}:{id:string;queueId?:string;approved:boolean;back:()=>void;onReviewed:()=>void}) {
  const card = useResource<Card>(`/api/v1/preview/cards/${encodeURIComponent(id)}`);
  const path = `/api/v1/preview/learner/cards/${encodeURIComponent(id)}`;
  const releaseId=card.data.state==="ready" ? card.data.data.releaseId : undefined;
  const initial = useResource<{item:StudyState|null}>(releaseId ? path+"/state" : null,releaseId,queueId);
  const [item,setItem] = useState<StudyState|null>(null);
  const [answer,setAnswer] = useState<Answer|null>(null);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [consultId,setConsultId] = useState<string|null>(null);
  const [review,setReview] = useState<ReviewResult|null>(null);
  const [pending,setPending] = useState<{rating:Rating;key:string}|null>(null);
  const consult = useResource<Note>(consultId ? `/api/v1/preview/notes/${encodeURIComponent(consultId)}` : null,releaseId);
  useEffect(()=>{if(initial.data.state==="ready") setItem(initial.data.data.item)},[initial.data]);
  async function action(operation:"attempt"|"consult"|"reveal"|"review", value?:string) {
    setBusy(true);setError("");
    try {
      if(operation==="attempt") {setItem(await mutate<StudyState>(path+"/attempt","POST",undefined,releaseId,queueId));onReviewed();}
      if(operation==="consult") {setItem(await mutate<StudyState>(path+"/consult","POST",{noteId:value},releaseId,queueId));setConsultId(value!);onReviewed();}
      if(operation==="reveal" && item) {const next=await mutate<{item:StudyState;answer:Answer}>(path+"/reveal","POST",{itemId:item.itemId},releaseId,queueId);setItem(next.item);setAnswer(next.answer);onReviewed();}
      if(operation==="review" && item && answer) {
        const rating=value as Rating;
        const key= pending?.rating===rating ? pending.key : crypto.randomUUID();
        setPending({rating,key});
        const result=await mutate<ReviewResult>(path+"/review","POST",{itemId:item.itemId,version:item.version,requestKey:key,rating},releaseId,queueId);
        setReview(result);setPending(null);onReviewed();
      }
    } catch(e) {if(e instanceof ApiError && (e.status===404 || e.status===409)){setAnswer(null);setConsultId(null);setPending(null);setReview(null);} setError(e instanceof Error ? e.message : "Unable to save your activity.");}
    finally {setBusy(false);}
  }
  const reset=()=>{setItem(null);setAnswer(null);setConsultId(null);setReview(null);setPending(null);setError("");initial.refresh();};
  return <><Back onClick={back} label={queueId?"Back to my study":"Back to cards"}/>{card.data.state==="error" ? <Warning text={card.data.error} retry={card.refresh}/> : card.data.state==="loading" || initial.data.state==="loading" ? <Loading/> : initial.data.state==="error" ? <Warning text={initial.data.error} retry={initial.refresh}/> : <>
    <PageTitle title="Active recall" description={`${card.data.data.id} · Revision ${card.data.data.revision} · ${approved ? "Approved release (local test)" : "Development preview"}`}/>
    <BookmarkButton kind="card" id={id} releaseId={card.data.data.releaseId}/>
    <div className="reader-layout"><article className="panel flashcard"><div className="tile-meta"><Chip label={card.data.data.type} color="primary" size="small" variant="outlined"/><span className="muted">{card.data.data.targetLevels.join(" · ")}</span></div><h2>{card.data.data.prompt}</h2><p className="muted">Think through your answer first. Your attempt and rating are saved, not your spoken or personal answer.</p>
      <div className="card-actions">{!item?.attempted ? <Button variant="contained" disabled={busy} onClick={()=>action("attempt")}>I've attempted this</Button> : !answer ? <Button variant="contained" disabled={busy} onClick={()=>action("reveal")}>{item.revealed ? "Continue to answer" : "Reveal answer"}</Button> : null}</div>
      {error && <Warning text={error}/>}
      {answer && <AnswerContent answer={answer}/>}
      {answer && !review && <section className="rating-section"><h3>How did it go?</h3><p>Choose an honest self-rating to schedule your next review.</p><div className="rating-grid">{(["Again","Hard","Good","Easy"] as Rating[]).map((rating,i)=><Button key={rating} variant="outlined" className={`rating rating-${i}`} disabled={busy || !!pending && pending.rating!==rating} onClick={()=>action("review",rating)}><strong>{rating}</strong><small>{["Need another try","Some gaps","Mostly recalled","Confident recall"][i]}</small></Button>)}</div>{pending && error && <p className="muted">Retry the same rating to avoid duplicate reviews. If your state changed, return to the card and refresh.</p>}</section>}
      {review && <section className="review-saved" role="status"><h3>Review saved</h3><p>Next review: {formatDue(review.dueAt)} · {review.assisted ? "Assisted" : "Unaided"}</p><Button variant="contained" onClick={back}>{queueId?"Continue session":"Back to cards"}</Button>{!queueId&&<Button onClick={reset}>Practise again</Button>}</section>}
    </article><aside className="panel related"><h2>Consult notes</h2><p className="muted">Your assisted practice is saved separately from unaided review.</p>{card.data.data.relatedNotes.map(n=><Button key={n.id} disabled={busy || !!review} onClick={()=>action("consult",n.id)} endIcon={<MenuBookOutlined/>}>{n.title}</Button>)}{item?.assisted && <Chip color="primary" variant="outlined" label="Assisted rehearsal" size="small"/>}
    {consultId && <div className="consult-box"><Button onClick={()=>setConsultId(null)} startIcon={<CloseRounded/>}>Return to question</Button>{consult.data.state==="loading"?<Loading/>:consult.data.state==="error"?<Warning text={consult.data.error}/>:<><h3>{consult.data.data.title}</h3>{Object.entries(consult.data.data.sections).map(([key,text])=><section key={key}><h4>{sectionTitles[key]??key}</h4><p>{text}</p></section>)}</>}</div>}</aside></div>
  </>}</>;
}

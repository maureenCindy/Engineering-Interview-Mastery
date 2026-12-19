import { useCallback, useEffect, useState } from "react";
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
import TerminalRounded from "@mui/icons-material/TerminalRounded";
import { request, type SystemStatus, type Catalogue, type Module, type ModuleContent, type Note, type Card, type Answer } from "./api";

type View = "overview" | "curriculum" | "review" | "status";
type Detail = { kind: "module"; id: string } | { kind: "note"; id: string; module: string } | { kind: "card"; id: string; module: string } | null;
const pillars = [
  "Concurrency & multithreading", "Distributed systems & networking", "JVM, SQL & performance",
  "Security engineering", "Java, Kotlin & Spring", "Correctness & verification",
  "Software architecture", "Production engineering"
];
const menu = [
  { key: "overview", name: "Overview", icon: SpaceDashboardOutlined },
  { key: "curriculum", name: "Curriculum", icon: MenuBookOutlined },
  { key: "review", name: "Flashcards", icon: StyleOutlined },
  { key: "status", name: "System status", icon: SettingsOutlined }
] as const;
const sectionTitles: Record<string, string> = {
  backend_relevance: "Why it matters", where_encountered: "Where you'll encounter it",
  concept_and_motivation: "Concept and motivation", decision_guidance: "When to use it",
  backend_scenario: "Backend scenario", example_and_verification: "Example and verification",
  production_implications: "Production implications", role_consideration: "Role-specific considerations",
  key_takeaways: "Key takeaways"
};

type Load<T> = { state: "loading" } | { state: "ready"; data: T } | { state: "error"; error: string };
function useResource<T>(path: string | null) {
  const [data, setData] = useState<Load<T>>({ state: "loading" });
  const [reload, setReload] = useState(0);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    setData({ state: "loading" });
    request<T>(path, { signal: controller.signal })
      .then(value => { if (!controller.signal.aborted) setData({ state: "ready", data: value }); })
      .catch(error => { if (!controller.signal.aborted) setData({ state: "error", error: error instanceof Error ? error.message : "Unable to connect." }); });
    return () => controller.abort();
  }, [path, reload]);
  return { data, refresh: () => setReload(x => x + 1) };
}
function Loading() { return <div aria-label="Loading" role="status"><Skeleton height={72} /><Skeleton height={130} /></div>; }
function Warning({ text, retry }: { text: string; retry?: () => void }) {
  return <Alert severity="warning" action={retry && <Button size="small" color="inherit" onClick={retry}>Retry</Button>}>{text}</Alert>;
}
function Badge({ module }: { module: Module }) {
  return <Chip size="small" variant="outlined" color={module.availability === "unavailable" ? "default" : "primary"}
    label={module.availability === "preview" ? "Draft preview" : module.availability === "partial-preview" ? "Partial draft" : "Not available"} />;
}
function ModuleTile({ module, open, cardsOnly = false }: { module: Module; open: () => void; cardsOnly?: boolean }) {
  return <article className="module-card">
    <div className="tile-meta"><span className="module-id">{module.id}</span><Badge module={module} /></div>
    <h3>{module.title}</h3>
    <p className="muted">{module.availability === "unavailable" ? "Content not authored for this preview." : `${module.notes} learning notes · ${module.cards} flashcards`}</p>
    {module.availability !== "unavailable" && <>
      <div className="progress-label"><span>Provisional objectives assessed</span><strong>{module.assessed}/{module.objectives}</strong></div>
      <LinearProgress aria-label="Provisional assessed objectives" variant="determinate" value={module.objectives ? module.assessed / module.objectives * 100 : 0} />
      <Button className="module-action" variant="text" endIcon={<ArrowForwardRounded />} onClick={open}>{cardsOnly ? "View flashcards" : "Explore module"}</Button>
    </>}
  </article>;
}

export function App() {
  const [view, setView] = useState<View>("overview");
  const [detail, setDetail] = useState<Detail>(null);
  const [drawer, setDrawer] = useState(false);
  const [cardsOnly, setCardsOnly] = useState(false);
  const system = useResource<SystemStatus>("/api/v1/system");
  const catalogue = useResource<Catalogue>(system.data.state === "ready" && system.data.data.curriculum === "development-preview" ? "/api/v1/preview/catalogue" : null);
  const catalog = system.data.state === "ready" && system.data.data.curriculum === "development-preview" && catalogue.data.state === "ready" ? catalogue.data.data : null;
  const navigate = useCallback((next: View) => {
    setView(next); setDetail(null); setCardsOnly(next === "review"); setDrawer(false);
  }, []);
  const openModule = (id: string, flashcards = false) => { setView(flashcards ? "review" : "curriculum"); setCardsOnly(flashcards); setDetail({ kind: "module", id }); };
  const openNote = (id: string, module: string) => { setDetail({ kind: "note", id, module }); };
  const openCard = (id: string, module: string) => { setDetail({ kind: "card", id, module }); };
  const nav = <nav aria-label="Main navigation" className="navigation">
    {menu.map(({ key, name, icon: Icon }) => <button type="button" key={key} onClick={() => navigate(key)} aria-current={view === key ? "page" : undefined} className={view === key ? "nav-item active" : "nav-item"}><Icon fontSize="small" /><span>{name}</span></button>)}
  </nav>;
  const brand = <div className="brand"><span className="brand-mark"><TerminalRounded /></span><span>Engineering <strong>Interview Mastery</strong></span></div>;
  const previewModules = catalog?.modules.filter(m => m.availability !== "unavailable") ?? [];
  const page = detail ? "Module library" : menu.find(x => x.key === view)?.name;
  const refresh = () => { system.refresh(); catalogue.refresh(); };

  return <div className="app-shell">
    <a className="skip" href="#main-content">Skip to content</a>
    <aside className="sidebar">{brand}{nav}<div className="sidebar-end"><span className="status-dot" /> Development preview<br /><small>No accounts or live payments</small></div></aside>
    <Drawer open={drawer} onClose={() => setDrawer(false)} slotProps={{ paper: { sx: { width: "min(84vw, 304px)" } } }}>
      <div className="drawer-heading">{brand}<IconButton aria-label="Close navigation" onClick={() => setDrawer(false)}><CloseRounded /></IconButton></div>{nav}
    </Drawer>
    <div className="workspace">
      <header className="topbar"><div className="header-left"><IconButton className="mobile-menu" aria-label="Open navigation" onClick={() => setDrawer(true)}><MenuRounded /></IconButton><span className="breadcrumb">{page}</span></div><span className="topbar-preview">Development preview</span></header>
      <main id="main-content" tabIndex={-1}>
        <div className="notice"><span className="status-dot" /><span>Local development · Draft content only. No live payments or saved learner progress.</span></div>
        {view === "status" ? <>
          <PageTitle title="System status" description="Inspect the actual connection and enabled capabilities." />
          <section className="panel"><div className="section-heading"><h2>Application services</h2><Button startIcon={<RefreshRounded />} onClick={refresh}>Refresh connection</Button></div>
            {system.data.state === "loading" ? <Loading /> : system.data.state === "error" ? <Warning text={system.data.error} retry={refresh} /> :
              <dl className="status-grid"><dt>Backend API</dt><dd>Connected</dd><dt>Content</dt><dd>{system.data.data.curriculum === "development-preview" ? "Isolated draft preview" : "Not loaded"}</dd><dt>Authentication</dt><dd>Not configured</dd><dt>Payments</dt><dd>Disabled</dd></dl>}
          </section>
        </> : detail ? <DetailPane key={detail.kind + detail.id} detail={detail} cardsOnly={cardsOnly} openModule={openModule} openNote={openNote} openCard={openCard} close={() => setDetail(null)} /> :
          view === "overview" ? <>
            <div className="hero"><div><p className="eyebrow">Senior · Staff · Principal</p><h1>Build deeper engineering judgement.</h1><p>Study a concept, practise explaining it, and revisit the reasoning when you need it.</p><Button variant="contained" endIcon={<ArrowForwardRounded />} onClick={() => navigate("curriculum")}>Explore curriculum</Button></div><div className="hero-art" aria-hidden="true"><TerminalRounded /><div className="hero-line" /><div className="hero-line short" /><div className="hero-line medium" /></div></div>
            {system.data.state === "error" && <Warning text={system.data.error} retry={refresh} />}
            {system.data.state === "loading" ? <Loading /> : catalog ? <>
              <div className="stats"><Metric label="Learning notes" value={catalog.noteCount} /><Metric label="Flashcards" value={catalog.cardCount} /><Metric label="Provisional objectives (2 modules)" value={`${catalog.provisionalAssessed}/${catalog.objectiveCount}`} /><Metric label="Modules available" value={previewModules.length} /></div>
              <div className="section-heading"><h2>Start learning</h2><Button endIcon={<ArrowForwardRounded />} onClick={() => navigate("curriculum")}>All modules</Button></div>
              <div className="module-grid">{previewModules.map(module => <ModuleTile key={module.id} module={module} open={() => openModule(module.id)} />)}</div>
            </> : <section className="panel"><h2>Curriculum preview</h2><p>The content has not been loaded into this local service. Check the system connection and fixture setup.</p><Button onClick={() => navigate("status")}>View system status</Button>{catalogue.data.state === "error" && <Warning text={catalogue.data.error} retry={refresh} />}</section>}
          </> : <CataloguePage modules={catalog?.modules ?? []} linked={!!catalog} loading={system.data.state === "loading" || (system.data.state === "ready" && system.data.data.curriculum === "development-preview" && catalogue.data.state === "loading")} cardsOnly={view === "review"} open={openModule} status={() => navigate("status")} />}
      </main>
      <footer>Engineering Interview Mastery <span>·</span> Local development workspace</footer>
    </div>
  </div>;
}

function PageTitle({ title, description }: { title: string; description: string }) { return <div className="page-title"><h1>{title}</h1><p>{description}</p></div>; }
function Metric({ label, value }: { label: string; value: string | number }) { return <div className="metric"><span>{label}</span><strong>{value}</strong></div>; }
function CataloguePage({ modules, linked, loading, cardsOnly, open, status }: { modules: Module[]; linked: boolean; loading: boolean; cardsOnly: boolean; open: (id: string, flashcards?: boolean) => void; status: () => void }) {
  const [query, setQuery] = useState("");
  const [available, setAvailable] = useState(true);
  const filtered = modules.filter(m => (!available && !cardsOnly || m.availability !== "unavailable") && `${m.id} ${m.title}`.toLowerCase().includes(query.trim().toLowerCase()));
  return <>
    <PageTitle title={cardsOnly ? "Flashcards" : "Curriculum"} description={cardsOnly ? "Choose a module to practise with its draft question bank. Reviews are not saved in this preview." : "Browse the syllabus by pillar. Only the owner-reviewed development snapshot is available for practice."} />
    {loading ? <Loading /> : !linked ? <section className="panel"><h2>No content loaded</h2><p>Start the backend with the local development fixture.</p><Button onClick={status}>Check connection</Button></section> : <>
      <div className="filter-bar"><label className="search"><SearchOutlined /><input aria-label="Search modules" placeholder="Search modules" value={query} onChange={e => setQuery(e.target.value)} /></label>{!cardsOnly && <label className="check"><input type="checkbox" checked={available} onChange={e => setAvailable(e.target.checked)} /> Available preview only</label>}</div>
      <p className="muted result-count" role="status">{filtered.length} {filtered.length === 1 ? "module" : "modules"}</p>
      {pillars.map((name, i) => {const group = filtered.filter(m => m.pillar === i + 1); return group.length ? <section key={name} className="pillar-section"><div className="section-heading"><h2>{name}</h2></div><div className="module-grid">{group.map(module => <ModuleTile key={module.id} module={module} cardsOnly={cardsOnly} open={() => open(module.id, cardsOnly)} />)}</div></section> : null;})}
      {!filtered.length && <section className="panel"><h2>No matching modules</h2><Button onClick={() => setQuery("")}>Clear search</Button></section>}
    </>}
  </>;
}

function DetailPane({ detail, cardsOnly, openModule, openNote, openCard, close }: { detail: NonNullable<Detail>; cardsOnly: boolean; openModule: (id: string, flashcards?: boolean) => void; openNote: (id: string, module: string) => void; openCard: (id: string, module: string) => void; close: () => void }) {
  if (detail.kind === "module") return <ModulePage id={detail.id} cardsOnly={cardsOnly} openNote={openNote} openCard={openCard} back={close} />;
  if (detail.kind === "note") return <NotePage id={detail.id} openCard={id => openCard(id, detail.module)} back={() => openModule(detail.module)} />;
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
function NotePage({ id, openCard, back }: { id: string; openCard: (id: string) => void; back: () => void }) {
  const note = useResource<Note>(`/api/v1/preview/notes/${encodeURIComponent(id)}`);
  return <><Back onClick={back} label="Back to module" />{note.data.state === "loading" ? <Loading /> : note.data.state === "error" ? <Warning text={note.data.error} retry={note.refresh} /> : <>
    <PageTitle title={note.data.data.title} description={`${note.data.data.readingMinutes} min read · Revision ${note.data.data.revision} · Development preview`} />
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

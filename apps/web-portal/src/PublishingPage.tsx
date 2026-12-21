import {useEffect,useState} from "react";
import {Alert,Button,Chip} from "@mui/material";
import {request,mutate, type Catalogue} from "./api";

type Pointer={releaseId:string|null;version:number};
type Release={releaseId:string;snapshotSha:string;profile:"DEV_FIXTURE"|"APPROVED_RELEASE";versionLabel:string;scope:string[];sourceCommit:string;revoked:boolean;previouslyPublished:boolean};
type Listing={publication:Pointer;releases:Release[]};
type Preview={release:Release;catalogue:Catalogue;practiceCompanionCount?:number};
type Operation="publish"|"rollback"|"revoke";

export function PublishingPage({onChanged}:{onChanged:()=>void}) {
  const [listing,setListing]=useState<Listing|null>(null);
  const [preview,setPreview]=useState<Preview|null>(null);
  const [selected,setSelected]=useState<Release|null>(null);
  const [operation,setOperation]=useState<Operation>("publish");
  const [reason,setReason]=useState("");
  const [error,setError]=useState("");
  const [success,setSuccess]=useState("");
  const [busy,setBusy]=useState(false);
  const [pending,setPending]=useState<{key:string;expectedVersion:number;reason:string}|null>(null);
  async function load(){try{setListing(await request<Listing>("/api/v1/ops/releases"));}catch(e){setListing(null);setError(e instanceof Error?e.message:"Could not load releases.");}}
  useEffect(()=>{void load()},[]);
  async function inspect(release:Release){setPreview(null);setError("");try{setPreview(await request<Preview>(`/api/v1/ops/releases/${release.releaseId}/preview`));}catch(e){setError(e instanceof Error?e.message:"Could not retrieve preview.");}}
  function choose(release:Release,action:Operation){setSelected(release);setOperation(action);setReason("");setSuccess("");setError("");setPending(null);}
  async function submit(){
    if(!selected || !listing || !reason.trim()) return;
    const cmd=pending??{key:crypto.randomUUID(),expectedVersion:listing.publication.version,reason:reason.trim()};
    setPending(cmd);setBusy(true);setError("");
    try{
      await mutate<Pointer>(`/api/v1/ops/releases/${selected.releaseId}/${operation}`,"POST",
        {requestKey:cmd.key,expectedVersion:cmd.expectedVersion,reason:cmd.reason});
      setSuccess("Publication updated.");setSelected(null);setPreview(null);setPending(null);await load();onChanged();
    }catch(e){setError(e instanceof Error?e.message:"Publication request failed. Retry the same command.");}
    finally{setBusy(false);}
  }
  return <><div className="page-title"><h1>Publishing</h1><p>Inspect independently staged content and control the active learning release. This workspace cannot approve content or upload a bundle.</p></div>
    {error&&<Alert severity="warning">{error}</Alert>}{success&&<Alert severity="success">{success}</Alert>}
    <section className="panel"><div className="section-heading"><div><h2>Active publication</h2><p className="muted">{listing?.releases.find(r=>r.releaseId===listing.publication.releaseId)?.versionLabel??"No active release"} {listing ? `· Pointer version ${listing.publication.version}` : ""}</p></div><Button disabled={busy} onClick={()=>{setSelected(null);setPending(null);setPreview(null);void load()}}>Refresh</Button></div>
    <p>Draft releases are for isolated testing only. An approved release requires a separate trusted approval and deployment decision.</p></section>
    {listing?.releases.map(r=><section className="panel release-row" key={r.releaseId}><div><div className="tile-meta"><Chip size="small" label={r.revoked?"Revoked":r.releaseId===listing.publication.releaseId?"Active":r.previouslyPublished?"Previously published":"Staged"} /><Chip size="small" variant="outlined" label={r.profile==="DEV_FIXTURE"?"Draft test":"Approved release"} /></div><h2>{r.versionLabel}</h2><p className="muted">Modules {r.scope.join(", ")} · Source {r.sourceCommit.slice(0,12)}</p><p className="release-digest">Manifest: {r.releaseId}</p></div><div className="release-actions">{!r.revoked&&<><Button disabled={busy} onClick={()=>inspect(r)}>Preview</Button>{r.releaseId!==listing.publication.releaseId&&<Button disabled={busy} variant="contained" onClick={()=>choose(r,r.previouslyPublished?"rollback":"publish")}>{r.previouslyPublished?"Roll back":"Publish"}</Button>}<Button disabled={busy} color="error" onClick={()=>choose(r,"revoke")}>Revoke</Button></>}</div></section>)}
    {listing?.releases.length===0&&<section className="panel"><h2>No staged releases</h2><p>Ask the release maintainer to stage a trusted manifest through deployment configuration.</p></section>}
    {preview&&<section className="panel"><div className="section-heading"><h2>Preview: {preview.release.versionLabel}</h2><Button onClick={()=>setPreview(null)}>Close</Button></div><p>{preview.catalogue.noteCount} learning notes · {preview.catalogue.cardCount} flashcards</p><p>{preview.practiceCompanionCount??0} non-counting practice companions</p><ul>{preview.catalogue.modules.filter(m=>m.availability!=="unavailable").map(m=><li key={m.id}>{m.title} — {m.notes} notes, {m.cards} cards ({m.availability})</li>)}</ul></section>}
    {selected&&<section className="panel" aria-label="Confirm publication change"><h2>{operation==="rollback"?"Roll back":operation==="revoke"?"Revoke":"Publish"} {selected.versionLabel}?</h2><p>{operation==="revoke"?"Revocation is permanent for this release. If active, learning content becomes unavailable until another eligible release is published.":"This changes the active learning release. Existing learner history is retained."}</p><label htmlFor="publication-reason">Reason for change</label><textarea id="publication-reason" className="publication-reason" maxLength={500} value={reason} disabled={busy||!!pending} onChange={e=>setReason(e.target.value)}/><div className="release-actions"><Button disabled={busy} onClick={()=>{setSelected(null);setPending(null);void load()}}>Cancel and refresh</Button><Button disabled={busy||!reason.trim()} variant="contained" color={operation==="revoke"?"error":"primary"} onClick={submit}>{pending?"Retry same command":"Confirm "+operation}</Button></div></section>}
  </>;
}

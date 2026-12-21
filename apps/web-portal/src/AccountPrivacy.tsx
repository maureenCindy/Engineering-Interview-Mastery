import {useEffect,useState} from "react";
import {Alert,Button,Dialog,DialogTitle,DialogContent,DialogContentText,DialogActions,TextField} from "@mui/material";
import DownloadOutlined from "@mui/icons-material/DownloadOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import {request,mutate,ApiError} from "./api";

const confirmation="CLOSE MY ACCOUNT";
export function AccountPrivacy(){
  const [recent,setRecent]=useState(false);
  const [loaded,setLoaded]=useState(false);
  const [busy,setBusy]=useState(false);
  const [open,setOpen]=useState(false);
  const [typed,setTyped]=useState("");
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  useEffect(()=>{
    let stopped=false;
    async function check(){
      try{
        const data=await request<{recentAuthentication:boolean}>("/api/v1/me/rights");
        if(!stopped){setRecent(data.recentAuthentication);setLoaded(true);}
      }catch{if(!stopped){setRecent(false);setLoaded(true);}}
    }
    void check();const timer=window.setInterval(check,30000);window.addEventListener("focus",check);
    return()=>{stopped=true;window.clearInterval(timer);window.removeEventListener("focus",check);};
  },[]);
  async function download(){
    setBusy(true);setError("");setNotice("");
    try{
      const response=await fetch("/api/v1/me/export",{cache:"no-store",credentials:"same-origin"});
      if(!response.ok)throw new ApiError(response.status,"Unable to export your records.");
      if(!(response.headers.get("content-type")??"").includes("application/json"))throw new Error("The export did not return JSON.");
      // Parse before saving so a prematurely interrupted JSON stream is not
      // presented as a successful complete export.
      const text=await response.text();JSON.parse(text);
      const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
      const link=document.createElement("a");link.href=url;link.download="eim-account-export.json";
      document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
      setNotice("Your private account export is ready.");
    }catch(e){if(e instanceof ApiError&&e.status===403)setRecent(false);setError("Export could not be completed. Confirm your identity and try again.");}
    finally{setBusy(false);}
  }
  async function close(){
    setBusy(true);setError("");
    try{
      await mutate<{status:string}>("/api/v1/me","DELETE",{confirmation:typed});
      // Start a fresh document, clearing all in-memory private learning state.
      window.location.replace("/?account=closed");
    }catch(e){if(e instanceof ApiError&&e.status===403)setRecent(false);setError("Account closure could not be confirmed. Refresh your account or sign in again.");setBusy(false);setOpen(false);}
  }
  return <section className="panel privacy-panel" aria-labelledby="privacy-title">
    <div className="privacy-heading"><span className="billing-icon"><ShieldOutlined/></span><div><h2 id="privacy-title">Privacy & account data</h2><p className="muted">Your learning records belong to you, whether or not you subscribe.</p></div></div>
    <p>Export your learning plan, reviews, private STAR drafts, self-observations and test subscription summaries. Your export does not include the curriculum answer bank.</p>
    {loaded&&!recent&&<Alert severity="info">For your protection, confirm your identity before downloading or closing your account. Return to Account & billing after signing in.</Alert>}
    {error&&<Alert severity="warning" role="alert">{error}</Alert>}
    {notice&&<Alert severity="success" role="status">{notice}</Alert>}
    <div className="study-actions">
      <Button variant="outlined" component="a" href="/oauth2/authorization/learning">Confirm identity</Button>
      <Button variant="contained" startIcon={<DownloadOutlined/>} disabled={!loaded||!recent||busy} onClick={download}>Download my data</Button>
    </div>
    <div className="privacy-danger"><h3>Close account</h3><p>Permanently remove your local learning history and private stories, and stop simulated renewals. This closes your portal account, not your separate test identity. Save your data first if you need it.</p>
      <Button variant="outlined" color="error" disabled={!loaded||!recent||busy} onClick={()=>{setOpen(true);setTyped("");}}>Close my account</Button></div>
    <Dialog open={open} onClose={()=>{if(!busy)setOpen(false);}} fullWidth maxWidth="xs" aria-labelledby="close-account-title">
      <DialogTitle id="close-account-title">Permanently close your account?</DialogTitle>
      <DialogContent><DialogContentText>All personal learning records will be removed from this local portal. This cannot be undone. Type CLOSE MY ACCOUNT to confirm.</DialogContentText>
        <TextField autoFocus margin="normal" fullWidth label="Confirmation" value={typed} onChange={e=>setTyped(e.target.value)} disabled={busy} autoComplete="off"/>
      </DialogContent><DialogActions><Button disabled={busy} onClick={()=>setOpen(false)}>Keep account</Button><Button color="error" variant="contained" disabled={busy||typed!==confirmation} onClick={close}>Permanently close</Button></DialogActions>
    </Dialog>
  </section>;
}

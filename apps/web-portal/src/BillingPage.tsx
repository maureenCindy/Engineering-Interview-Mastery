import {useEffect,useRef,useState} from "react";
import {Alert,Button,Chip,LinearProgress} from "@mui/material";
import CreditCardOutlined from "@mui/icons-material/CreditCardOutlined";
import CheckCircleOutline from "@mui/icons-material/CheckCircleOutlineOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import {mutate,request,type BillingStatus} from "./api";
import {AccountPrivacy} from "./AccountPrivacy";
const path="/api/v1/billing";
const names:Record<BillingStatus["state"],string>={PREVIEW:"Free development preview",NOT_SUBSCRIBED:"Not subscribed",PENDING:"Awaiting verified payment",
  FAILED:"Payment failed",ACTIVE:"Active",PAST_DUE:"Payment issue",CANCELLED:"Cancelled · paid access continues",EXPIRED:"Expired",REVOKED:"Access revoked",RECONCILING:"Verification required"};
export function BillingLocked({open}:{open:()=>void}) {
  return <section className="panel billing-locked"><div className="billing-icon"><LockOutlined/></div><h2>Continue learning with a subscription</h2>
    <p>Your saved progress and private stories are still yours. An active verified test subscription is needed to open premium lessons and start new practice.</p>
    <Button variant="contained" onClick={open}>Account & billing</Button></section>;
}
export function BillingPage({status,onStatus,learn}:{status:BillingStatus|null;onStatus:(s:BillingStatus)=>void;learn:()=>void}) {
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const [hint,setHint]=useState("");
  const [pendingAction,setPendingAction]=useState(false);
  const key=useRef<string|null>(null);
  useEffect(()=>{
    const c=new AbortController();
    request<BillingStatus>(path+"/status",{signal:c.signal}).then(s=>{if(!c.signal.aborted)onStatus(s);})
      .catch(e=>{if(!c.signal.aborted)setError(e.message);});
    return()=>c.abort();
  },[onStatus]);
  async function execute(fn:()=>Promise<void>){
    setBusy(true);setError("");setHint("");
    try{await fn();}catch(e){setError(e instanceof Error?e.message:"Unable to complete test operation.");}
    finally{setBusy(false);}
  }
  async function checkout(){
    if(!status?.offer)return;
    key.current??=crypto.randomUUID();
    await execute(async()=>{const s=await mutate<BillingStatus>(path+"/checkout","POST",{offerVersion:status.offer!.version,requestKey:key.current});
      onStatus(s);key.current=null;setPendingAction(false);});
  }
  async function verify(){
    if(!status?.checkoutRef)return;
    await execute(async()=>{onStatus(await mutate<BillingStatus>(path+"/reconcile","POST",{reference:status.checkoutRef}));setPendingAction(false);});
  }
  async function simulate(action:string){
    if(!status?.checkoutRef)return;
    await execute(async()=>{await mutate(path+"/simulate","POST",{reference:status.checkoutRef,action});
      setPendingAction(true);setHint("Test provider ledger updated. Access is unchanged until the server verifies it.");});
  }
  async function cancel(){
    if(!status?.checkoutRef||!window.confirm("Cancel future test renewals? Confirmed paid access remains until its end."))return;
    await execute(async()=>{onStatus(await mutate<BillingStatus>(path+"/cancel","POST",{reference:status.checkoutRef}));setPendingAction(false);});
  }
  const offer=status?.offer;
  const price=offer?new Intl.NumberFormat("en-ZA",{style:"currency",currency:offer.currency}).format(offer.amountMinor/100):"";
  const paidTo=status?.paidThrough?new Date(status.paidThrough).toLocaleString(undefined,{dateStyle:"medium",timeStyle:"short"}):null;
  return <div className="billing-page"><div className="page-title"><h1>Account & billing</h1><p>Manage your subscription and access to the learning workspace.</p></div>
    <Alert severity="info">Isolated subscription testing. No payment card details, real money or live Paystack checkout.</Alert>
    {error&&<Alert severity="warning" action={<Button onClick={()=>execute(async()=>onStatus(await request<BillingStatus>(path+"/status")))}>Refresh</Button>}>{error}</Alert>}
    {hint&&<Alert severity="info" role="status">{hint}</Alert>}
    {!status?<LinearProgress aria-label="Loading billing"/>:status.mode==="disabled"?<section className="panel"><h2>Development preview</h2><p>Billing is disabled in this environment. Preview learning access is free; no commercial subscription is available.</p></section>:<>
      <div className="billing-grid">
        <section className="panel billing-offer"><div className="billing-icon"><CreditCardOutlined/></div>
          <div><Chip size="small" label="Test offer" variant="outlined"/><h2>Learning membership</h2><p className="muted">All available learning modules, guided practice and personal study tools.</p></div>
          <div className="billing-price"><strong>{price}</strong><span>/ test month</span></div>
          <p className="muted">Synthetic price for lifecycle testing only. Commercial pricing is not approved.</p>
          <ul className="billing-features">{["Contextual notes and flashcards","Spaced review and learning plans","Labs, mocks and STAR workspace","Personal progress and knowledge gaps"].map(t=><li key={t}><CheckCircleOutline fontSize="small"/>{t}</li>)}</ul>
          {status.canCheckout&&<Button variant="contained" disabled={busy||pendingAction} onClick={checkout}>Start test checkout</Button>}
          {status.premium&&<Button variant="contained" onClick={learn}>Continue learning</Button>}
        </section>
        <section className="panel billing-status"><h2>Your subscription</h2>
          <Chip label={names[status.state]} color={status.premium?"success":status.state==="REVOKED"?"error":"default"}/>
          <dl className="status-grid"><dt>Premium access</dt><dd>{status.premium?"Available":"Locked"}</dd><dt>Paid through</dt><dd>{paidTo??"Not confirmed"}</dd><dt>Renewal</dt><dd>{status.cancelPending?"Cancellation pending":status.state==="CANCELLED"?"Off":status.state==="ACTIVE"?"Test renewal":status.state==="PAST_DUE"?"Payment issue":"Not confirmed"}</dd></dl>
          {status.reconciliationPending&&<Alert severity="warning">Provider verification is pending. No unverified payment will unlock access.</Alert>}
          {status.checkoutRef&&<Button variant="outlined" disabled={busy} onClick={verify}>Verify payment status</Button>}
          {status.canCancel&&status.state!=="CANCELLED"&&<Button color="error" disabled={busy||pendingAction} onClick={cancel}>Cancel future renewals</Button>}
          <p className="muted">Your personal records remain saved even if premium access lapses.</p>
        </section>
      </div>
      {status.checkoutRef&&<section className="panel billing-sim"><h2>{status.state==="PENDING"?"Simulated checkout":"Test provider controls"}</h2>
        <p>These controls represent the independent test provider. A simulated result does not grant access until verification, and no card is collected.</p>
        <div className="study-actions">
          {status.state==="PENDING"&&<><Button variant="contained" disabled={busy||pendingAction} onClick={()=>simulate("success")}>Simulate successful payment</Button><Button variant="outlined" disabled={busy||pendingAction} onClick={()=>simulate("failure")}>Simulate failed payment</Button></>}
          {status.canRenew&&<><Button variant="outlined" disabled={busy||pendingAction} onClick={()=>simulate("renewal")}>Simulate renewal</Button><Button variant="outlined" disabled={busy||pendingAction} onClick={()=>simulate("renewal-failed")}>Simulate renewal failure</Button></>}
          {status.canEnd&&<Button variant="outlined" disabled={busy||pendingAction} onClick={()=>simulate("end")}>Simulate subscription ended</Button>}
          {status.premium&&<Button color="error" disabled={busy||pendingAction} onClick={()=>simulate("refund")}>Simulate refund</Button>}
          {pendingAction&&<Button variant="contained" disabled={busy} onClick={verify}>Verify simulated result</Button>}
        </div>
      </section>}
    </>}
    <AccountPrivacy/>
  </div>;
}

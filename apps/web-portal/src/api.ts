export interface SystemStatus {
  status: "available";
  environment: "development" | "staging";
  curriculum: "not-loaded" | "development-preview" | "approved-release";
  publicationVersion?: number | null;
  payments: "disabled"|"simulator";
  authentication: "not-configured" | "oidc";
}
export interface Module {
  id: string;
  title: string;
  pillar: number;
  availability: "preview" | "partial-preview" | "unavailable" | "released";
  notes: number;
  cards: number;
  taught: number;
  assessed: number;
  objectives: number;
}
export interface Catalogue {
  releaseId?: string;
  releaseVersion?: string;
  releaseProfile?: "DEV_FIXTURE"|"APPROVED_RELEASE";
  baseline: string;
  sourceCommit: string;
  modules: Module[];
  noteCount: number;
  cardCount: number;
  provisionalTaught: number;
  provisionalAssessed: number;
  objectiveCount: number;
}
export interface NoteListItem {
  id: string;
  title: string;
  revision: number;
  readingMinutes: number;
  technologyScope: string[];
}
export interface Note extends NoteListItem {
  releaseId?: string;
  sections: Record<string, string>;
  relevance: Record<string, string>;
  references: { title: string; url: string; version?: string; locator?: string }[];
  relatedCards: CardListItem[];
}
export interface CardListItem {
  id: string;
  revision: number;
  type: string;
  targetLevels: string[];
  prompt: string;
}
export interface Card extends CardListItem {
  releaseId: string;
  technologyScope: string[];
  relatedNotes: NoteListItem[];
}
export interface Answer {
  recallAnswer: string;
  answerFramework: string[];
  expectedIndicators: { id: string; criterion: string }[];
  redFlags: string[];
  followUps: { prompt: string }[];
  verification: string;
}
export interface ModuleContent {
  module: Module;
  notes: NoteListItem[];
  cards: CardListItem[];
}

export interface LearnerProfile { displayName: string; targetRole: "Senior" | "Staff" | "Principal"; version: number; publisher?: boolean }
export interface StudyState { itemId: string; attempted: boolean; revealed: boolean; assisted: boolean; version: number }
export type Rating = "Again" | "Hard" | "Good" | "Easy";
export interface ReviewResult { rating: Rating; assisted: boolean; dueAt: string; intervalMinutes: number }
export interface Progress {
  reviewed: number; available: number; due: number; totalReviews: number; assistedReviews: number; unaidedReviews: number;
  modules: { moduleId: string; reviewed: number; available: number; due: number }[];
  dueCards: { cardId: string; moduleId: string; dueAt: string }[];
  resume: { cardId: string; moduleId: string; attempted: boolean; revealed: boolean; assisted: boolean } | null;
}
export class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options, cache: "no-store",
    headers: { Accept: "application/json", ...options?.headers },
  });
  if (!response.ok) {
    throw new ApiError(response.status, response.status === 401 ? "Your session has ended. Sign in again." : response.status === 404 ? "This material is not available in the preview." : response.status === 409 ? "Your study state has changed. Refresh before retrying." : "The service could not complete the request.");
  }
  if (response.status === 204) return undefined as T;
  if (!(response.headers.get("content-type") ?? "").includes("application/json")) {
    throw new Error("The service did not return JSON.");
  }
  return response.json() as Promise<T>;
}


export async function mutate<T>(path: string, method: "POST" | "PATCH" | "PUT" | "DELETE", body?: unknown, releaseId?: string, queueId?: string): Promise<T> {
  const csrf = await request<{ token: string; headerName: string }>("/api/v1/csrf");
  return request<T>(path, { method, headers: { [csrf.headerName]: csrf.token, ...(releaseId ? {"X-Content-Release": releaseId} : {}), ...(queueId ? {"X-Study-Queue": queueId} : {}), ...(body !== undefined ? {"Content-Type":"application/json"} : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}) });
}

export interface StudyPlan { pace: number; scope: "all"|"selected"; moduleIds: string[]; version: number }
export interface Bookmark { kind: "card"|"note"; id: string; moduleId: string; savedRevision: number; currentRevision: number|null; label: string|null }
export interface QueueCard { cardId: string; moduleId: string; revision: number; reason: "due"|"relearn"|"new" }
export interface StudyQueue { id: string; releaseId: string; targetRole: string; mode: "due"|"mixed"; planVersion: number; status: "ACTIVE"|"COMPLETE"|"ABANDONED"|"INVALIDATED"; cursor: number; size: number; version: number; current: QueueCard|null }
export interface QueueOverview { due: number; relearn: number; newCards: number; queue: StudyQueue|null }

export interface StoryDraft { title:string; targetRole:LearnerProfile["targetRole"]; situation:string; task:string; action:string; result:string; evidence:string; reflection:string }
export interface StorySummary { id:string; title:string; targetRole:LearnerProfile["targetRole"]; version:number; updatedAt:string }
export interface Story { id:string; version:number; updatedAt:string; draft:StoryDraft }

export type RehearsalMode = "mock"|"lab";
export type LabPath = "lost-update"|"unsafe-publication";
export type Observation = "not-observed"|"needs-practice"|"self-observed";
export interface RehearsalSummary {
  id:string; releaseId:string; mode:RehearsalMode; labPath:LabPath|null; targetRole:LearnerProfile["targetRole"];
  status:"ACTIVE"|"COMPLETE"|"ABANDONED"|"INVALIDATED"; cursor:number; size:number; version:number; createdAt:string;
}
export interface RehearsalLibrary { available:boolean; releaseId:string|null; sessions:RehearsalSummary[] }
export interface RehearsalMaterial { id:string;path:string;sha256:string;text:string }
export interface RehearsalResult {
  ordinal:number; cardId:string|null; revision:number|null; kind:"card"|"star";
  phase:"PROMPT"|"DEBRIEF"|"REVIEWED"|"SKIPPED"; plannedMinutes:number;elapsedMillis:number;
  observations:Record<string,Observation>;
}
export interface RehearsalStep {
  ordinal:number;kind:"card"|"star";cardId:string|null;revision:number|null;plannedMinutes:number;
  elapsedMillis:number;running:boolean;phase:"PROMPT"|"DEBRIEF";prompt:string;followUps:string[];
  reference:Omit<Answer,"followUps">|null;materials:RehearsalMaterial[];
}
export interface RehearsalDetail {
  session:RehearsalSummary;current:RehearsalStep|null;items:RehearsalResult[];debrief:RehearsalMaterial[];
}

export interface RecallProgress {
  moduleId:string;available:number;reviewed:number;newCards:number;revised:number;due:number;difficult:number;assisted:number;
}
export type InsightReason = "due"|"rehearsal-gap"|"revised"|"recall-difficulty"|"assisted"|"rehearsal-unobserved"|"new";
export interface InsightAction {
  reason:InsightReason;cardId:string;moduleId:string;prompt:string;notes:{id:string;title:string}[];
  mode:RehearsalMode|null;labPath:LabPath|null;
}
export type CriterionStatus = Observation|"not-practised";
export interface RehearsalInsight {
  cardId:string;moduleId:string;mode:RehearsalMode;labPath:LabPath|null;
  criteria:{id:string;criterion:string|null;status:CriterionStatus}[];
}
export interface ProgressInsights {
  releaseId:string|null;role:LearnerProfile["targetRole"];studyPlan:StudyPlan;
  modules:RecallProgress[];unavailableModules:number;practiceAvailable:boolean;
  rehearsals:RehearsalInsight[];actions:InsightAction[];
}

export interface BillingStatus {
  mode:"disabled"|"simulator";state:"PREVIEW"|"NOT_SUBSCRIBED"|"PENDING"|"FAILED"|"ACTIVE"|"PAST_DUE"|"CANCELLED"|"EXPIRED"|"REVOKED"|"RECONCILING";
  premium:boolean;offer:{version:string;plan:string;amountMinor:number;currency:"ZAR";interval:"monthly"}|null;
  checkoutRef:string|null;subscriptionBound:boolean;paidThrough:string|null;cancelPending:boolean;reconciliationPending:boolean;canCheckout:boolean;canCancel:boolean;canRenew:boolean;canEnd:boolean;
}

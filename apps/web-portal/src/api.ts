export interface SystemStatus {
  status: "available";
  environment: "development";
  curriculum: "not-loaded" | "development-preview";
  payments: "disabled";
  authentication: "not-configured";
}
export interface Module {
  id: string;
  title: string;
  pillar: number;
  availability: "preview" | "partial-preview" | "unavailable";
  notes: number;
  cards: number;
  taught: number;
  assessed: number;
  objectives: number;
}
export interface Catalogue {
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

export async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...options, cache: "no-store",
    headers: { Accept: "application/json", ...options?.headers },
  });
  if (!response.ok) {
    throw new Error(response.status === 404 ? "This material is not available in the preview." : "The local service could not complete the request.");
  }
  if (!(response.headers.get("content-type") ?? "").includes("application/json")) {
    throw new Error("The local service did not return JSON.");
  }
  return response.json() as Promise<T>;
}

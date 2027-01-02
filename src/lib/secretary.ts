import { answerAssistant, sanitizeAssistantReply, type ChatTurn } from "./assistant/answer";
import { draftJob, type JobDraft, type ListingDraft, type SecretaryReply } from "./assistant/drafts";

export type { ChatTurn, JobDraft, ListingDraft, SecretaryReply };
export { draftJob };

export function answerSecretary(question: string, history: ChatTurn[] = []): SecretaryReply {
  return sanitizeAssistantReply(answerAssistant(question, history));
}

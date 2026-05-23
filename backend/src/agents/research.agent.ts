import { runResearchWorkflow } from "../workflows/research.workflow.js";

export function runResearchAgent(query: string) {
  return runResearchWorkflow(query);
}
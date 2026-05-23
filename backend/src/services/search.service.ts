import { searchWithTavily } from "../tools/tavily.tool.js";
import type { ResearchSource } from "../types.js";

export async function getResearchSources(query: string): Promise<ResearchSource[]> {
  return searchWithTavily(query);
}
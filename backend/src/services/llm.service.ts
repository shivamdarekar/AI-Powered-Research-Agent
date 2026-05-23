import { ChatGroq } from "@langchain/groq";

function getEnv(name: string, fallback = ""): string {
  return process.env[name] ?? fallback;
}

export function createGroqModel(): ChatGroq | null {
  const apiKey = getEnv("GROQ_API_KEY");

  if (!apiKey) {
    return null;
  }

  return new ChatGroq({
    apiKey,
    model: getEnv("GROQ_MODEL", "llama-3.3-70b-versatile"),
    temperature: 0.2
  });
}
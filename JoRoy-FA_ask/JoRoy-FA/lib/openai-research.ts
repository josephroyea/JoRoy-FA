export type ResearchSource = { title: string; url: string };

type ResearchOptions = {
  query: string;
  allowedDomains?: string[];
  system?: string;
};

export async function runLiveResearch({ query, allowedDomains, system }: ResearchOptions) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured in Vercel.");
  const model = process.env.OPENAI_MODEL || "gpt-6.3-astra";
  const tool: Record<string, unknown> = { type: "web_search", search_context_size: "medium" };
  if (allowedDomains?.length) tool.filters = { allowed_domains: allowedDomains };

  const response = await fetch(`${process.env.OPENAI_BASE_URL || "https://api.openai.com/v1"}/responses`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(60000),
    body: JSON.stringify({
      model,
      tools: [tool],
      tool_choice: "required",
      include: ["web_search_call.action.sources"],
      input: [
        { role: "system", content: system || "You are JoRoy-FA, an Indian banking and financial research analyst. Use live web search. Be precise, distinguish verified facts from estimates, state dates and units, and never invent figures. Prefer primary sources. Explain when a figure is unavailable. This is informational analysis, not investment, legal or credit advice." },
        { role: "user", content: query }
      ]
    })
  });
  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || `OpenAI API returned HTTP ${response.status}`;
    throw new Error(message);
  }

  let answer = typeof payload.output_text === "string" ? payload.output_text : "";
  const sources: ResearchSource[] = [];
  for (const item of payload.output || []) {
    if (item.type === "message") {
      for (const part of item.content || []) {
        if (part.type === "output_text") {
          if (!answer) answer = part.text || "";
          for (const annotation of part.annotations || []) {
            if (annotation.type === "url_citation" && annotation.url) {
              sources.push({ title: annotation.title || annotation.url, url: annotation.url });
            }
          }
        }
      }
    }
    if (item.type === "web_search_call") {
      for (const source of item.action?.sources || []) {
        if (source.url) sources.push({ title: source.title || source.url, url: source.url });
      }
    }
  }
  const unique = Array.from(new Map(sources.map(s => [s.url, s])).values()).slice(0, 12);
  if (!answer.trim()) throw new Error("The research service returned no answer. Please try again.");
  return { answer, sources: unique, model, retrievedAt: new Date().toISOString() };
}

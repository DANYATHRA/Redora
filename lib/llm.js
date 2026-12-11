const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY || "";
const LLM_MODEL = process.env.LLM_MODEL || "claude-sonnet-4-5";

class LLMUnavailable extends Error {}

function available() {
  return Boolean(ANTHROPIC_API_KEY);
}

async function complete(system, messages, maxTokens = 1500) {
  if (!available()) {
    throw new LLMUnavailable("Set ANTHROPIC_API_KEY to enable AI features.");
  }
  const Anthropic = require("@anthropic-ai/sdk");
  const client = new Anthropic({ apiKey: ANTHROPIC_API_KEY });
  const r = await client.messages.create({
    model: LLM_MODEL,
    max_tokens: maxTokens,
    system,
    messages,
  });
  return r.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");
}

module.exports = { available, complete, LLMUnavailable };

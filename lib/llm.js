const { GoogleGenAI, ApiError } = require("@google/genai");

const DEFAULT_MODEL = "gemini-3.8-flash";

class LLMUnavailable extends Error {}

class LLMError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.status = status;
  }
}

let _client = null;
let _clientKey = null;

function getApiKey() {
  return String(process.env.GEMINI_API_KEY || "").trim();
}

function getModel() {
  return String(process.env.LLM_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
}

function available() {
  return Boolean(getApiKey());
}

function getClient() {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new LLMUnavailable("Set GEMINI_API_KEY to enable AI features.");
  }
  if (!_client || _clientKey !== apiKey) {
    _client = new GoogleGenAI({ apiKey });
    _clientKey = apiKey;
  }
  return _client;
}

function classifyError(err) {
  if (err instanceof LLMUnavailable || err instanceof LLMError) return err;

  const status = Number(err?.status || err?.code || 0);
  const msg = String(err?.message || "");
  const code = String(err?.code || err?.cause?.code || "");

  if (
    ["ENOTFOUND", "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "EAI_AGAIN", "UND_ERR_CONNECT_TIMEOUT"].includes(code) ||
    /fetch failed|network|socket hang up|econnrefused|enotfound|etimedout/i.test(msg)
  ) {
    return new LLMError("Unable to reach Gemini API due to a network error. Please try again.", 503);
  }

  if (
    status === 401 ||
    (status === 400 && /api[_ ]?key|invalid.*key/i.test(msg)) ||
    (status === 403 && /api[_ ]?key|permission|unauthenticated/i.test(msg)) ||
    /api[_ ]?key not valid|invalid api key/i.test(msg)
  ) {
    return new LLMError("Invalid Gemini API key. Please check your GEMINI_API_KEY configuration.", 502);
  }

  if (
    (status === 429 && /quota|exhausted|billing|resource_exhausted/i.test(msg)) ||
    /quota exceeded|resource_exhausted/i.test(msg)
  ) {
    return new LLMError("Gemini API quota exceeded. Please check your usage limits or try again later.", 429);
  }

  if (status === 429 || /rate.?limit|too many requests/i.test(msg)) {
    return new LLMError("Gemini API rate limit reached. Please wait a moment and try again.", 429);
  }

  if (err instanceof ApiError || status >= 400) {
    return new LLMError("Gemini AI service returned an error. Please try again later.", 502);
  }

  return new LLMError("Gemini AI service encountered an unexpected error. Please try again.", 502);
}

function extractResponseText(response) {
  if (!response || typeof response !== "object") {
    throw new LLMError("Received an empty or malformed response from Gemini API.", 502);
  }
  let text = "";
  if (typeof response.text === "string") {
    text = response.text;
  } else if (Array.isArray(response.candidates) && response.candidates[0]?.content?.parts) {
    text = response.candidates[0].content.parts
      .map((p) => (typeof p?.text === "string" ? p.text : ""))
      .join("");
  }
  if (!text || !text.trim()) {
    throw new LLMError("Received an empty or malformed response from Gemini API.", 502);
  }
  return text;
}

async function complete(system, messages, maxTokens = 1500, clientOverride = null) {
  const client = clientOverride || getClient();
  const contents = (Array.isArray(messages) ? messages : []).map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content || "") }],
  }));
  if (!contents.length) {
    throw new LLMError("Prompt messages cannot be empty.", 400);
  }

  let response;
  try {
    response = await client.models.generateContent({
      model: getModel(),
      contents,
      config: {
        systemInstruction: system,
        maxOutputTokens: maxTokens,
      },
    });
  } catch (err) {
    throw classifyError(err);
  }

  return extractResponseText(response);
}

module.exports = { available, complete, LLMUnavailable, LLMError, classifyError, extractResponseText, DEFAULT_MODEL };

const UPSTREAM_URL = "https://deepseek-flash4-v2.kz.ci/api/deepflash4v2";
const MAX_PROMPT_CHARS = 4000;
const MAX_MESSAGES = 24;

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

function cleanText(value, max = 12000) {
  return typeof value === "string" ? value.slice(0, max) : "";
}

function buildPrompt(messages, systemPrompt) {
  const normalized = messages
    .filter((item) => item && (item.role === "user" || item.role === "assistant"))
    .slice(-MAX_MESSAGES)
    .map((item) => ({
      role: item.role,
      content: cleanText(item.content, 12000).trim(),
    }))
    .filter((item) => item.content);

  if (!normalized.length || normalized[normalized.length - 1].role !== "user") {
    throw new Error("Pesan terakhir harus berasal dari user.");
  }

  const system = cleanText(systemPrompt, 1200).trim() ||
    "Kamu adalah NEXUS AI, asisten yang cerdas, akurat, komunikatif, dan menjawab dalam bahasa yang digunakan pengguna. Jika tidak yakin, jelaskan ketidakpastian dan jangan mengarang fakta.";

  const current = normalized[normalized.length - 1];
  if (current.content.length > MAX_PROMPT_CHARS - 300) {
    throw new Error("Pesan terlalu panjang. Maksimal sekitar 3.700 karakter.");
  }

  let history = normalized.slice(0, -1);
  let prompt = "";

  while (true) {
    const transcript = history.map((item) =>
      `${item.role === "user" ? "User" : "Assistant"}: ${item.content}`
    ).join("\n\n");

    prompt = [
      `System instruction: ${system}`,
      transcript ? `Conversation history:\n${transcript}` : "",
      `User: ${current.content}`,
      "Assistant:",
    ].filter(Boolean).join("\n\n");

    if (prompt.length <= MAX_PROMPT_CHARS) return prompt;
    if (!history.length) {
      throw new Error("System prompt terlalu panjang. Ringkas instruksi lalu coba lagi.");
    }
    history.shift();
  }
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { success: false, error: "Method not allowed. Gunakan POST." });
  }

  const apiKey = process.env.DEEPFLASH_API_KEY;
  if (!apiKey) {
    return sendJson(res, 500, {
      success: false,
      error: "DEEPFLASH_API_KEY belum diatur pada Environment Variables Vercel.",
    });
  }

  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch {
      return sendJson(res, 400, { success: false, error: "JSON request tidak valid." });
    }
  }
  body = body || {};

  let query;
  try {
    if (!Array.isArray(body.messages)) throw new Error("Format messages tidak valid.");
    query = buildPrompt(body.messages, body.systemPrompt);
  } catch (error) {
    return sendJson(res, 400, { success: false, error: error.message });
  }

  const controller = new AbortController();
  let clientDisconnected = false;
  res.on("close", () => {
    if (!res.writableEnded) {
      clientDisconnected = true;
      controller.abort();
    }
  });

  try {
    const upstream = await fetch(UPSTREAM_URL, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "Accept": "text/event-stream",
      },
      body: JSON.stringify({ query, stream: true }),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      const raw = await upstream.text();
      let detail;
      try { detail = JSON.parse(raw); } catch { detail = { error: raw || upstream.statusText }; }
      const message = detail.error || `DeepFlash mengembalikan HTTP ${upstream.status}.`;
      return sendJson(res, upstream.status, {
        success: false,
        error: message,
        request_id: detail.request_id || null,
      });
    }

    if (!upstream.body) {
      return sendJson(res, 502, { success: false, error: "Upstream tidak mengirim stream." });
    }

    res.statusCode = 200;
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    if (typeof res.flushHeaders === "function") res.flushHeaders();

    const reader = upstream.body.getReader();
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done || clientDisconnected) break;
        if (value) res.write(Buffer.from(value));
      }
      if (!clientDisconnected && !res.writableEnded) res.end();
    } finally {
      try { reader.releaseLock(); } catch {}
    }
  } catch (error) {
    if (clientDisconnected || error.name === "AbortError") return;
    if (!res.headersSent) {
      return sendJson(res, 502, { success: false, error: "Gagal menghubungi DeepFlash API. Periksa koneksi atau coba lagi." });
    }
    if (!res.writableEnded) {
      const payload = JSON.stringify({ error: "Koneksi ke upstream terputus." });
      res.write(`event: error\ndata: ${payload}\n\n`);
      res.end();
    }
  }
};

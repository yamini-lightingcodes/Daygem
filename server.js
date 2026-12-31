const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const root = __dirname;
const port = Number(process.env.PORT || 3000);
const model = process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".webp": "image/webp"
};

function loadLocalEnv() {
  const envPath = path.join(root, ".env");
  if (!fs.existsSync(envPath)) return;
  for (const rawLine of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const equals = line.indexOf("=");
    if (equals < 1) continue;
    const key = line.slice(0, equals).trim();
    let value = line.slice(equals + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    if (!process.env[key]) process.env[key] = value;
  }
}
loadLocalEnv();

function json(res, status, value) {
  const origin = res.req?.headers?.origin;
  if (origin === "http://127.0.0.1:5500" || origin === "http://localhost:5500") {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  }
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(value));
}
function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += chunk;
      if (raw.length > 24000) {
        reject(new Error("Message is too long."));
        req.destroy();
      }
    });
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); }
      catch { reject(new Error("Invalid request body.")); }
    });
    req.on("error", reject);
  });
}
function safeStaticPath(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath.split("?")[0]); }
  catch { return null; }
  if (decoded === "/") decoded = "/index.html";
  const resolved = path.resolve(root, "." + decoded);
  if (!mimeTypes[path.extname(resolved).toLowerCase()]) return null; // only new line
  return resolved.startsWith(root + path.sep) || resolved === path.join(root, "index.html") ? resolved : null;
}
async function handleCoach(req, res) {
  if (req.method !== "POST") return json(res, 405, { error: "Use the chat form to send a message." });
  if (!process.env.GEMINI_API_KEY) return json(res, 503, { error: "Add GEMINI_API_KEY to the local .env file, then restart Daygem." });
  let body;
  try { body = await readBody(req); }
  catch (error) { return json(res, 400, { error: error.message }); }
  const messages = Array.isArray(body.messages) ? body.messages.slice(-12) : [];
  if (!messages.length || messages.some((item) => !item || !["user", "assistant"].includes(item.role) || typeof item.content !== "string" || item.content.length > 2000)) {
    return json(res, 400, { error: "Please send a short message and try again." });
  }
  const instructions = [
    "You are Daygem Guide, a warm, practical daily coach for Yamini, an ECE second-year student.",
    "Help with realistic daily planning, ECE learning, projects, interview practice, and placement preparation.",
    "Break advice into small doable steps, ask one useful follow-up when needed, and celebrate effort without overdoing it.",
    "Do not promise placements or high salaries. Do not invent facts; explain uncertainty.",
    "You are not a therapist or medical professional. For serious distress, encourage reaching out to a trusted person or qualified support.",
    "Keep replies concise, kind, specific, and easy to act on. Do not assume or claim access to the user's journal, moods, tasks, or other app data."
  ].join(" ");
  const conversation = messages.map((message) => `${message.role === "assistant" ? "Daygem Guide" : "Yamini"}: ${message.content}`).join("\n\n");
  try {
    const response = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
      method: "POST",
      headers: {
        "x-goog-api-key": process.env.GEMINI_API_KEY,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        input: `${instructions}\n\nConversation so far:\n${conversation}\n\nReply to Yamini's latest message. Keep the response concise and practical.`
      }),
      signal: AbortSignal.timeout(30000)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const message = data.error?.message || "Gemini could not answer. Check the key and free-tier access in Google AI Studio.";
      return json(res, response.status === 401 ? 401 : 502, { error: message });
    }
    const reply = data.output_text || (data.steps || [])
      .flatMap((step) => step.content || [])
      .filter((item) => item.type === "text" && item.text)
      .map((item) => item.text)
      .join("\n");
    if (!reply) return json(res, 502, { error: "The guide returned an empty reply. Please try again." });
    return json(res, 200, { reply });
  } catch {
    return json(res, 502, { error: "Could not reach the AI service. Check your connection and try again." });
  }
}

const server = http.createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (origin === "http://127.0.0.1:5500" || origin === "http://localhost:5500") {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  }
  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (pathname === "/api/status") return json(res, 200, { ready: Boolean(process.env.GEMINI_API_KEY), model, provider: "Gemini" });
  if (pathname === "/api/coach") return handleCoach(req, res);
  if (req.method !== "GET" && req.method !== "HEAD") return json(res, 405, { error: "Method not allowed." });
  const filePath = safeStaticPath(req.url || "/");
  if (!filePath || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not found");
  }
  res.writeHead(200, {
    "Content-Type": mimeTypes[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    "Cache-Control": "no-store"
  });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(filePath).pipe(res);
});

server.listen(port, "127.0.0.1", () => {
  console.log("Daygem is running at http://127.0.0.1:" + port);
  console.log(process.env.GEMINI_API_KEY ? "Gemini guide is configured." : "Gemini key not configured. Add GEMINI_API_KEY to .env.");
});

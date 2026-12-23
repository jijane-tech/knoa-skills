function fail(message) {
  console.error(message);
  process.exit(1);
}

function requestFor([command, value, ...options]) {
  if (command === "list" && value === undefined) return { path: "knowledge-bases" };
  if (command === "search" && value?.trim()) {
    const body = { query: value.trim() };
    for (let i = 0; i < options.length; i += 2) {
      const flag = options[i];
      const arg = options[i + 1];
      if (flag === "--base" && arg?.trim()) body.knowledgeBaseId = arg;
      else if (flag === "--limit" && /^[1-8]$/.test(arg)) body.limit = Number(arg);
      else fail("Use --base ID and/or --limit 1..8.");
    }
    return { path: "search", body };
  }
  if (command === "get" && value && value !== "." && value !== ".." && options.length <= 1) {
    const offset = options[0] ?? "0";
    if (!/^\d+$/.test(offset) || !Number.isSafeInteger(Number(offset))) fail("Invalid offset.");
    return { path: `knowledge/${encodeURIComponent(value)}?offset=${offset}` };
  }
  fail("Usage: knoa.mjs list | search QUERY [--base ID] [--limit N] | get ID [OFFSET]");
}

const { path, body } = requestFor(process.argv.slice(2));
const key = process.env.KNOA_API_KEY?.trim();
const base = URL.parse(process.env.KNOA_BASE_URL ?? "");
if (!key || !base) fail("Configure KNOA_BASE_URL and KNOA_API_KEY.");
const local = ["localhost", "127.0.0.1", "[::1]"].includes(base.hostname);
if (base.protocol !== "https:" && !(local && base.protocol === "http:")) {
  fail("KNOA_BASE_URL must use HTTPS for remote hosts.");
}
if (base.username || base.password || base.pathname !== "/" || base.search || base.hash) {
  fail("Set KNOA_BASE_URL to the site origin only.");
}

try {
  const response = await fetch(`${base.origin}/api/v1/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Bearer ${key}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: JSON.stringify(body),
    redirect: "error",
    signal: AbortSignal.timeout(30000),
  });
  if (!response.ok) fail(`KNOA request failed (HTTP ${response.status}).`);
  console.log(JSON.stringify(await response.json()));
} catch {
  fail("Could not read KNOA response. Check the site origin and network connection.");
}

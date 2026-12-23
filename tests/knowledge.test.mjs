import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const script = "skills/knoa-knowledge/scripts/knoa.mjs";
const fixture = `
globalThis.fetch = async (url, init) => {
  const { pathname, search } = new URL(url);
  if (init.headers.Authorization !== "Bearer fixture-token" || init.redirect !== "error") throw Error();
  if (pathname.endsWith("/expired")) return new Response("fixture-token", {status: 401});
  const data = {
    "/api/v1/knowledge-bases": {knowledgeBases: [{id:"b", name:"Docs", description:"", count:1}]},
    "/api/v1/search": {results:[{id:"item", quote:"sample"}]},
    "/api/v1/knowledge/item?offset=0": {text:"sample", nextOffset:6},
    "/api/v1/knowledge/item?offset=6": {text:" text", nextOffset:null}
  }[pathname + search];
  if (!data || init.method !== (data.results ? "POST" : "GET")) throw Error();
  if (data.results && (init.headers["Content-Type"] !== "application/json" ||
      init.body !== JSON.stringify({query:"测试", knowledgeBaseId:"b", limit:2}))) throw Error();
  return Response.json(data);
};`;

function run(args, base = "https://example.org/") {
  return spawnSync(process.execPath, ["--import", "data:text/javascript," + encodeURIComponent(fixture), script, ...args], {
    env: { NODE_ENV: "test", KNOA_BASE_URL: base, KNOA_API_KEY: "fixture-token" },
    encoding: "utf8",
  });
}

test("KNOA skill uses authenticated API calls and follows explicit offsets", () => {
  function read(...args) {
    const result = run(args);
    assert.equal(result.status, 0, result.stderr);
    return JSON.parse(result.stdout);
  }
  assert.equal(read("list").knowledgeBases[0].id, "b");
  const item = read("search", "测试", "--base", "b", "--limit", "2").results[0];
  const first = read("get", item.id);
  assert.equal(first.text, item.quote);
  assert.deepEqual(read("get", item.id, String(first.nextOffset)), { text: " text", nextOffset: null });
});

test("KNOA skill refuses insecure remote hosts and suppresses private error bodies", () => {
  for (const result of [run(["list"], "http://localhost.example.org"), run(["get", "expired"])]) {
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.doesNotMatch(result.stderr, /fixture-token/);
    assert.match(result.stderr, /HTTPS|401/);
  }
});

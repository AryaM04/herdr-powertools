import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "./search.js";

// ripgrep's --json output for one match in `path`, then its summary.
const output = (path) => [
  JSON.stringify({ type: "begin", data: { path: { text: path } } }),
  JSON.stringify({ type: "match", data: { path: { text: path }, lines: { text: "hello\n" }, line_number: 3, absolute_offset: 0, submatches: [{ match: { text: "hello" }, start: 0, end: 5 }] } }),
  JSON.stringify({ type: "end", data: { path: { text: path } } }),
  JSON.stringify({ data: { elapsed_total: { secs: 0, nanos: 1 } }, type: "summary" }),
  "",
].join("\n");

test("on Windows a match's path has `/` between its parts, as everywhere else", () => {
  // --path-separator doesn't reach ripgrep's JSON: on Windows it says `./src\app\main.js`.
  const found = parse(output("./src\\app\\main.js"), null, 2000, true);
  assert.deepEqual(found.files.map((f) => f.path), ["src/app/main.js"]);
  assert.equal(found.files[0].matches[0].id, "src/app/main.js\n3:0");
});

test("elsewhere a `\\` is part of a file's name and stays", () => {
  const found = parse(output("./src/odd\\name.js"));
  assert.deepEqual(found.files.map((f) => f.path), ["src/odd\\name.js"]);
});

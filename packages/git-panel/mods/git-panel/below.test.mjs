import test from "node:test";
import assert from "node:assert/strict";
import { functionsFrom } from "../../../../docs/tests/mod-view.mjs";

const ops = new URL("./ops.js", import.meta.url);

// below() with `home` as the home folder: the folders it searched for repositories.
function searched(home) {
  const asked = [];
  const sh = async (args) => { asked.push(args[3]); return { code: 0, stdout: "", stderr: "" }; };
  const { below } = functionsFrom(ops, { home: () => home, sh, exec: assert.fail, shared() {}, setShared() {}, READ: [], parseStatus() {}, guard() {}, probe() {} }, ["below"]);
  return async (dir) => { asked.length = 0; await below(dir, null, 5); return asked.length > 0; };
}

test("a drive, a share or a home folder on Windows is never searched for repositories", async () => {
  const search = searched("C:\\Users\\me");
  for (const dir of ["C:/", "C:\\", "C:", "C:/Users/me", "c:/users/ME/", "C:\\Users\\me", "C:/Users/other", "//server/share", "\\\\server\\share\\"]) {
    assert.equal(await search(dir), false, dir);
  }
  for (const dir of ["C:/Users/me/dev", "D:/work", "//server/share/project"]) assert.equal(await search(dir), true, dir);
});

test("the top of the disk and a home folder elsewhere are never searched either", async () => {
  const search = searched("/Users/me");
  for (const dir of ["/", "/Users/me", "/Users/me/", "/Users/other", "/home/x", "/root"]) assert.equal(await search(dir), false, dir);
  for (const dir of ["/Users/me/dev", "/srv/www"]) assert.equal(await search(dir), true, dir);
});

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("repository identifies itself as TeluguWords", () => {
  const pkg = JSON.parse(read("package.json"));
  assert.equal(pkg.name, "teluguwords");
  assert.match(read("README.md"), /^# TeluguWords/m);
});

test("baseline explicitly warns that Telugu adaptation is incomplete", () => {
  const readme = read("README.md");
  assert.ok(readme.includes("not a finished Telugu application"));
  assert.ok(readme.includes("**not** be treated as Telugu-ready"));
});

test("excluded Kannada runtime vocabulary datasets are not present", () => {
  for (const path of [
    "data.js",
    "master-lexicon.json",
    "master-vocabulary.json",
    "landing-words.json",
    "newspaper-vocabulary.json",
    "textbook-words.json",
    "sanskrit-discovery-words.json"
  ]) assert.equal(existsSync(new URL(path, root)), false, path + " must remain excluded");
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanCharacters, cleanMultilineText, cleanText } from "@shared/validation/text";

test("uklanja nevidljive znakove i one koje baza i XML ne primaju", () => {
  assert.equal(cleanCharacters("a\u200Bb\uFFFEc\uFFFFd\uD800e"), "abcde");
  assert.equal(cleanText("\uFFFF \uFFFE"), "");
  assert.equal(cleanText("čćšžđ 😀"), "čćšžđ 😀");
});

test("novi redovi ostaju samo u tekstu od više redova", () => {
  assert.equal(cleanText("a\nb"), "a b");
  assert.equal(cleanMultilineText("a\uFFFE \r\nb"), "a\nb");
});

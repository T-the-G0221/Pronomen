import { test } from "node:test";
import assert from "node:assert/strict";
import { istGueltigePin, legePinFest, pruefePin, sha256, sha256Js, istPinGespeichert } from "../../js/kern/pin.js";

test("nur genau 4 Ziffern sind eine gültige PIN", () => {
  for (const p of ["0000", "1234", "9876"]) assert.ok(istGueltigePin(p), p);
  for (const p of ["", "123", "12345", "12a4", " 1234", 1234, null, undefined]) assert.ok(!istGueltigePin(p), String(p));
});

test("Festlegen speichert Salz + Hash, nie die PIN im Klartext", async () => {
  const p = await legePinFest("4711");
  assert.ok(istPinGespeichert(p));
  assert.match(p.salz, /^[0-9a-f]{32}$/);
  assert.ok(!JSON.stringify(p).includes("4711"));
});

test("jedes Festlegen bekommt ein eigenes Salz", async () => {
  const a = await legePinFest("1234");
  const b = await legePinFest("1234");
  assert.notEqual(a.salz, b.salz);
  assert.notEqual(a.hash, b.hash);
});

test("Prüfen: richtige PIN ja, falsche nein", async () => {
  const p = await legePinFest("2580");
  assert.equal(await pruefePin("2580", p), true);
  assert.equal(await pruefePin("2581", p), false);
  assert.equal(await pruefePin("0852", p), false);
  assert.equal(await pruefePin("258", p), false);
});

test("Prüfen ohne gespeicherte PIN ist immer falsch", async () => {
  for (const g of [null, undefined, {}, { salz: "x" }, { salz: "x", hash: "kaputt" }]) {
    assert.equal(await pruefePin("1234", g), false);
  }
});

test("ungültige PIN lässt sich nicht festlegen", async () => {
  await assert.rejects(() => legePinFest("12"));
});

test("SHA-256 in JS stimmt mit crypto.subtle überein", async () => {
  const enc = (s) => new TextEncoder().encode(s);
  assert.equal(sha256Js(enc("abc")), "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
  assert.equal(sha256Js(enc("")), "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
  for (const s of ["a:1234", "x".repeat(55), "y".repeat(56), "z".repeat(64), "ä".repeat(100)]) {
    assert.equal(sha256Js(enc(s)), await sha256(s), s.slice(0, 10));
  }
});

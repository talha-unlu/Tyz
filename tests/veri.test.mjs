// Veri bütünlüğü testleri: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { HARFLER, HAREKELER, BOLUMLER, yazilislar, hece, harfBul } from "../data/harfler.js";

test("28 harf, benzersiz kimlik ve karakter", () => {
  assert.equal(HARFLER.length, 28);
  assert.equal(new Set(HARFLER.map((h) => h.id)).size, 28);
  assert.equal(new Set(HARFLER.map((h) => h.h)).size, 28);
});

test("bağlanmayan harflerin 2, diğerlerinin 4 yazılışı var", () => {
  for (const h of HARFLER) assert.equal(yazilislar(h).length, h.baglanmaz ? 2 : 4, h.ad);
  assert.deepEqual(HARFLER.filter((h) => h.baglanmaz).map((h) => h.id), ["elif", "dal", "zel", "ra", "ze", "vav"]);
});

test("hece okunuşları", () => {
  const ust = HAREKELER[0], es = HAREKELER[1], ot = HAREKELER[2];
  assert.equal(hece(harfBul("be"), ust).okunus, "be");
  assert.equal(hece(harfBul("kaf"), ust).okunus, "ka");
  assert.equal(hece(harfBul("sad"), es).okunus, "sı");
  assert.equal(hece(harfBul("mim"), ot).okunus, "mu");
  assert.equal(hece(harfBul("elif"), es).metin, "إِ");
});

test("derslerdeki harf kimlikleri geçerli", () => {
  for (const b of BOLUMLER) for (const d of b.dersler) for (const id of d.harfler || []) assert.ok(harfBul(id), `${d.id}:${id}`);
});

test("sure verisi eksiksiz", () => {
  const sureler = JSON.parse(readFileSync(new URL("../data/sureler.json", import.meta.url)));
  const beklenen = { 1: 7, 105: 5, 106: 4, 107: 7, 108: 3, 109: 6, 110: 3, 111: 5, 112: 4, 113: 5, 114: 6 };
  for (const [no, n] of Object.entries(beklenen)) {
    const s = sureler.find((x) => x.no === Number(no));
    assert.ok(s, `sure ${no}`);
    assert.equal(s.ayetler.length, n);
    for (const a of s.ayetler) assert.ok(a.metin.length > 0);
  }
  const dersSureleri = BOLUMLER.find((b) => b.id === "sureler").dersler.map((d) => d.sure);
  for (const no of dersSureleri) assert.ok(sureler.some((s) => s.no === no));
});

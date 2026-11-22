// Ses kaydı alınacak tüm anahtarları listeler.
import { readFileSync } from "node:fs";
import { HARFLER, HAREKELER, ISARETLER, hece } from "../data/harfler.js";
const sureler = JSON.parse(readFileSync(new URL("../data/sureler.json", import.meta.url)));
const satir = [];
satir.push("# Ses kayıt listesi", "",
  "Her kayıt ayrı bir MP3 dosyası olmalı: `audio/<dosya adı>.mp3`.",
  "Kayıt sonrası dosya adını `audio/manifest.json` içindeki `kayitlar` listesine ekleyin; uygulama yalnız listedeki sesleri çalar.",
  "", "Öneri: sessiz ortam, 44.1 kHz mono, baş ve sondaki sessizlik kırpılmış, ses seviyesi eşit.", "");
satir.push("## 1. Harf adları (28)", "", "| Dosya adı | Okunacak |", "|---|---|");
for (const h of HARFLER) satir.push(`| harf-${h.id} | ${h.h} (${h.ad}) |`);
satir.push("", "## 2. Heceler (84)", "", "| Dosya adı | Hece | Yaklaşık okunuş |", "|---|---|---|");
for (const hk of HAREKELER) for (const h of HARFLER) { const x = hece(h, hk); satir.push(`| ${x.sesId} | ${x.metin} | ${x.okunus} |`); }
satir.push("", "## 3. İşaret örnekleri (6)", "", "| Dosya adı | Örnek | Okunuş |", "|---|---|---|");
for (const s of ISARETLER) satir.push(`| isaret-${s.id} | ${s.ornek} | ${s.okunus} |`);
satir.push("", "## 4. Sureler (ayet ayet)", "", "| Dosya adı | Sure | Ayet |", "|---|---|---|");
for (const s of sureler) for (const a of s.ayetler) satir.push(`| sure-${s.no}-${a.no} | ${s.ad} | ${a.no} |`);
const toplam = 28 + 84 + 6 + sureler.reduce((t, s) => t + s.ayetler.length, 0);
satir.push("", `Toplam: ${toplam} kayıt.`);
console.log(satir.join("\n"));

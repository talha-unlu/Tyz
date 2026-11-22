// Oyunlar. Her oyun (sahne, ayarlar, bitti) alır; bitince bitti(hataSayisi) çağrılır.
import { HARFLER, yazilislar, hece, HAREKELER, ISARETLER, harfBul } from "./data/harfler.js";
import { efekt, kayitCal, kayitVar } from "./ses.js";

// Birbirine benzeyen harfler: çeldirici olarak öncelikli seçilir.
const BENZER = [
  ["be", "te", "se", "nun", "ye"], ["cim", "ha", "hi"], ["dal", "zel"], ["ra", "ze"],
  ["sin", "sin2"], ["sad", "dad"], ["ti", "zi"], ["ayin", "gayin"], ["fe", "kaf"], ["kef", "lam"],
];

export const el = (etiket, ozellik = {}, ...cocuklar) => {
  const e = document.createElement(etiket);
  for (const [k, v] of Object.entries(ozellik)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of cocuklar.flat()) if (c != null) e.append(c);
  return e;
};

export const karistir = (d) => {
  const a = [...d];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const ar = (metin, sinif = "") => el("span", { class: `ar ${sinif}`, lang: "ar", dir: "rtl" }, metin);

function celdiriciler(dogruId, havuz, adet) {
  const benzer = (BENZER.find((g) => g.includes(dogruId)) || []).filter((x) => x !== dogruId);
  const secenek = karistir(benzer).slice(0, 1);
  const kalan = karistir(havuz.filter((x) => x !== dogruId && !secenek.includes(x)));
  return [...secenek, ...kalan].slice(0, adet);
}

function ilerleme(sahne, sira, toplam) {
  const cubuk = sahne.querySelector(".ilerleme span");
  if (cubuk) cubuk.style.width = `${(sira / toplam) * 100}%`;
}

function cerceve(sahne, baslik) {
  sahne.replaceChildren(
    el("div", { class: "ilerleme" }, el("span")),
    el("h2", { class: "oyun-baslik" }, baslik),
    el("div", { class: "oyun-alan" })
  );
  return sahne.querySelector(".oyun-alan");
}

function sesDugmesi(anahtar) {
  if (!kayitVar(anahtar)) return null;
  const d = el("button", { class: "ses-dugme", "aria-label": "Dinle", onclick: () => kayitCal(anahtar) }, "🔊");
  return d;
}

// ---------- Tanışma kartları ----------
export function harfTanis(sahne, { harfler, okunusGoster }, bitti) {
  let i = 0;
  const goster = () => {
    const h = harfBul(harfler[i]);
    const alan = cerceve(sahne, "Yeni harf");
    ilerleme(sahne, i, harfler.length);
    alan.append(
      el("div", { class: "tanis-kart" },
        ar(h.h, "dev"),
        el("div", { class: "harf-ad" }, h.ad),
        sesDugmesi(`harf-${h.id}`),
        el("div", { class: "yazilislar" },
          yazilislar(h).map((y) => el("div", { class: "yazilis" }, ar(y.metin, "orta"), el("small", {}, y.ad)))
        ),
        h.baglanmaz ? el("p", { class: "ipucu" }, "Bu harf kendinden sonraki harfle birleşmez.") : null
      ),
      el("button", { class: "buyuk-dugme", onclick: () => { efekt.tik(); i++; i < harfler.length ? goster() : bitti(0); } },
        i < harfler.length - 1 ? "Sonraki harf ▶" : "Oyuna başla ▶")
    );
    kayitCal(`harf-${h.id}`);
  };
  goster();
}

// ---------- Genel çoktan seçmeli tur motoru ----------
function turMotoru(sahne, baslik, turlar, bitti) {
  let i = 0;
  let hata = 0;
  const sonraki = () => {
    if (i >= turlar.length) return bitti(hata);
    const t = turlar[i];
    const alan = cerceve(sahne, baslik);
    ilerleme(sahne, i, turlar.length);
    const soru = el("div", { class: "soru" }, t.soru());
    const secenekler = el("div", { class: `secenekler ${t.sinif || ""}` });
    let yanlisYapti = false;
    for (const s of karistir(t.secenekler)) {
      const d = el("button", { class: "secenek" }, s.icerik);
      d.addEventListener("click", () => {
        if (d.disabled) return;
        if (s.dogru) {
          efekt.dogru();
          d.classList.add("dogru");
          secenekler.querySelectorAll("button").forEach((b) => (b.disabled = true));
          if (t.dogruSes) kayitCal(t.dogruSes);
          setTimeout(() => { i++; sonraki(); }, 750);
        } else {
          efekt.yanlis();
          d.classList.add("yanlis");
          d.disabled = true;
          if (!yanlisYapti) { hata++; yanlisYapti = true; }
        }
      });
      secenekler.append(d);
    }
    alan.append(soru, secenekler);
    if (t.otomatikSes) kayitCal(t.otomatikSes);
  };
  sonraki();
}

// ---------- Dinle-bul ----------
// Kayıt varsa ses çalınır; yoksa harfin adı yazıyla gösterilir.
export function dinleBul(sahne, { harfler, tur = 8 }, bitti) {
  const havuz = harfler.length >= 4 ? harfler : HARFLER.map((h) => h.id);
  const sorular = [];
  let onceki = null;
  for (let k = 0; k < tur; k++) {
    let id;
    do { id = harfler[Math.floor(Math.random() * harfler.length)]; } while (id === onceki && harfler.length > 1);
    onceki = id;
    sorular.push(id);
  }
  const turlar = sorular.map((id) => {
    const h = harfBul(id);
    const anahtar = `harf-${id}`;
    return {
      otomatikSes: anahtar,
      soru: () =>
        el("div", { class: "dinle" },
          kayitVar(anahtar)
            ? el("button", { class: "ses-dugme dev-ses", onclick: () => kayitCal(anahtar) }, "🔊")
            : null,
          el("p", {}, el("b", {}, h.ad), " harfini bul!")
        ),
      secenekler: [id, ...celdiriciler(id, havuz, 3)].map((x) => ({ dogru: x === id, icerik: ar(harfBul(x).h, "buyuk") })),
    };
  });
  turMotoru(sahne, "Dinle ve bul", turlar, bitti);
}

// ---------- Yazılış bul: bitişik şekli verilen harfin tek hâlini bul ----------
export function yazilisBul(sahne, { harfler, tur = 10 }, bitti) {
  const turlar = karistir(harfler).slice(0, tur).map((id) => {
    const h = harfBul(id);
    const sekiller = yazilislar(h).slice(1);
    const sekil = sekiller[Math.floor(Math.random() * sekiller.length)];
    return {
      soru: () => el("div", { class: "dinle" },
        el("div", { class: "kutu-harf" }, ar(sekil.metin, "dev")),
        el("p", {}, `Bu harf ${sekil.ad.toLowerCase()} yazılmış. Hangisi?`)),
      secenekler: [id, ...celdiriciler(id, HARFLER.map((x) => x.id), 3)].map((x) => ({ dogru: x === id, icerik: ar(harfBul(x).h, "buyuk") })),
    };
  });
  turMotoru(sahne, "Şekli tanı", turlar, bitti);
}

// ---------- Hareke tanışma ----------
export function harekeTanis(sahne, { harekeler, okunusGoster }, bitti) {
  let i = 0;
  const goster = () => {
    const hk = HAREKELER.find((x) => x.id === harekeler[i]);
    const alan = cerceve(sahne, `Yeni hareke: ${hk.ad}`);
    const ornekler = ["be", "te", "kaf", "mim"].map((id) => hece(harfBul(id), hk));
    alan.append(
      el("div", { class: "tanis-kart" },
        ar("ـ" + hk.isaret, "dev"),
        el("div", { class: "harf-ad" }, hk.ad),
        el("p", {}, hk.id === "ustun" ? "Harfin üstüne konur." : hk.id === "esre" ? "Harfin altına konur." : "Harfin üstüne, küçük bir vav gibi konur."),
        el("div", { class: "yazilislar" },
          ornekler.map((o) => el("button", { class: "yazilis", onclick: () => kayitCal(o.sesId) }, ar(o.metin, "orta"), okunusGoster ? el("small", {}, o.okunus) : null))
        ),
        okunusGoster && hk.id !== "otre" ? el("p", { class: "ipucu" }, `Kalın harflerde "${hk.kalin}", ince harflerde "${hk.ince}" gibi okunur.`) : null
      ),
      el("button", { class: "buyuk-dugme", onclick: () => { efekt.tik(); i++; i < harekeler.length ? goster() : bitti(0); } }, "Devam ▶")
    );
  };
  goster();
}

// ---------- Hece oyunu ----------
// Okunuşu (veya sesi) verilen heceyi bul. okunusGoster kapalıysa ve kayıt yoksa
// hece tanıma (harf + hareke adı) sorulur.
export function heceBul(sahne, { harfler, harekeler, tur = 10, okunusGoster }, bitti) {
  const hkler = HAREKELER.filter((x) => harekeler.includes(x.id));
  const turlar = [];
  for (let k = 0; k < tur; k++) {
    const h = harfBul(harfler[Math.floor(Math.random() * harfler.length)]);
    const hk = hkler[Math.floor(Math.random() * hkler.length)];
    const dogru = hece(h, hk);
    // Çeldiriciler: aynı harf başka hareke + benzer/rastgele harf aynı hareke
    const cel = [];
    for (const d of HAREKELER) if (d.id !== hk.id && hkler.length > 1) cel.push(hece(h, d));
    for (const id of celdiriciler(h.id, HARFLER.map((x) => x.id), 3)) cel.push(hece(harfBul(id), hk));
    const benzersiz = cel.filter((c, idx) => c.okunus !== dogru.okunus && cel.findIndex((z) => z.metin === c.metin) === idx);
    const secenekler = [dogru, ...benzersiz.slice(0, 3)];
    const sesVar = kayitVar(dogru.sesId);
    turlar.push({
      otomatikSes: dogru.sesId,
      soru: () => el("div", { class: "dinle" },
        sesVar ? el("button", { class: "ses-dugme dev-ses", onclick: () => kayitCal(dogru.sesId) }, "🔊") : null,
        okunusGoster
          ? el("p", {}, el("b", { class: "okunus" }, `"${dogru.okunus}"`), " hecesini bul!")
          : el("p", {}, el("b", {}, `${h.ad} ${hk.ad.toLowerCase()}`), " hecesini bul!")),
      secenekler: secenekler.map((s) => ({ dogru: s.metin === dogru.metin, icerik: ar(s.metin, "buyuk") })),
    });
  }
  turMotoru(sahne, "Heceyi bul", turlar, bitti);
}

// ---------- İşaretler (cezm, şedde, tenvin, med) ----------
export function isaretOyunu(sahne, { okunusGoster }, bitti) {
  let i = 0;
  const tanis = () => {
    const s = ISARETLER[i];
    const alan = cerceve(sahne, s.ad);
    ilerleme(sahne, i, ISARETLER.length * 2);
    alan.append(
      el("div", { class: "tanis-kart" },
        ar(s.ornek, "dev"),
        sesDugmesi(`isaret-${s.id}`),
        el("div", { class: "harf-ad" }, s.ad),
        el("p", {}, s.aciklama),
        okunusGoster ? el("p", { class: "okunus" }, `Okunuşu: ${s.okunus}`) : null),
      el("button", { class: "buyuk-dugme", onclick: () => { efekt.tik(); i++; i < ISARETLER.length ? tanis() : soru(); } }, "Devam ▶")
    );
    kayitCal(`isaret-${s.id}`);
  };
  const soru = () => {
    const turlar = karistir(ISARETLER).map((s) => ({
      otomatikSes: `isaret-${s.id}`,
      soru: () => el("div", { class: "dinle" }, el("div", { class: "kutu-harf" }, ar(s.ornek, "dev")), el("p", {}, "Bu hangi işaretle okunuyor?")),
      sinif: "yazi-secenek",
      secenekler: karistir(ISARETLER.filter((x) => x.id !== s.id)).slice(0, 2).concat([s])
        .map((x) => ({ dogru: x.id === s.id, icerik: okunusGoster ? `${x.ad} (${x.okunus})` : x.ad })),
    }));
    turMotoru(sahne, "İşareti tanı", turlar, bitti);
  };
  tanis();
}

// ---------- Hafıza (kart eşleştirme) ----------
// ciftler: [{id, a: DOM, b: DOM}]
export function hafiza(sahne, { ciftler, baslik = "Hafıza kartları" }, bitti) {
  const alan = cerceve(sahne, baslik);
  const kartlar = karistir(ciftler.flatMap((c) => [{ id: c.id, icerik: c.a() }, { id: c.id, icerik: c.b() }]));
  const izgara = el("div", { class: `hafiza n${kartlar.length}` });
  let acik = [];
  let bulunan = 0;
  let hata = 0;
  let kilit = false;
  kartlar.forEach((k) => {
    const kart = el("button", { class: "kart", "aria-label": "Kart" },
      el("div", { class: "yuz on" }, k.icerik), el("div", { class: "yuz arka" }, "★"));
    kart.addEventListener("click", () => {
      if (kilit || kart.classList.contains("acik")) return;
      efekt.tik();
      kart.classList.add("acik");
      acik.push({ kart, id: k.id });
      if (acik.length === 2) {
        kilit = true;
        const [x, y] = acik;
        if (x.id === y.id) {
          setTimeout(() => {
            efekt.dogru();
            x.kart.classList.add("eslesti");
            y.kart.classList.add("eslesti");
            acik = [];
            kilit = false;
            bulunan++;
            ilerleme(sahne, bulunan, ciftler.length);
            if (bulunan === ciftler.length) setTimeout(() => bitti(Math.max(0, hata - ciftler.length)), 700);
          }, 350);
        } else {
          hata++;
          setTimeout(() => {
            x.kart.classList.remove("acik");
            y.kart.classList.remove("acik");
            acik = [];
            kilit = false;
          }, 900);
        }
      }
    });
    izgara.append(kart);
  });
  alan.append(izgara);
}

export function harfIsimCiftleri(harfler) {
  return harfler.map((id) => {
    const h = harfBul(id);
    return { id, a: () => ar(h.h, "buyuk"), b: () => el("span", { class: "kart-yazi" }, h.ad) };
  });
}

export function yazilisCiftleri(harfler) {
  return harfler.map((id) => {
    const h = harfBul(id);
    const y = yazilislar(h);
    const diger = y[1 + Math.floor(Math.random() * (y.length - 1))];
    return { id, a: () => ar(h.h, "buyuk"), b: () => ar(diger.metin, "buyuk") };
  });
}

// ---------- İz sürme ----------
export function izSur(sahne, { harfler }, bitti, izSayac) {
  let i = 0;
  let hata = 0;
  const goster = () => {
    const h = harfBul(harfler[i]);
    const alan = cerceve(sahne, `${h.ad} harfini yaz`);
    ilerleme(sahne, i, harfler.length);
    const boyut = Math.min(320, window.innerWidth - 40);
    const oran = window.devicePixelRatio || 1;
    const tuval = el("canvas", { class: "iz-tuval", width: boyut * oran, height: boyut * oran });
    tuval.style.width = tuval.style.height = `${boyut}px`;
    const c = tuval.getContext("2d");
    c.scale(oran, oran);

    // Hedef maske: harf glifi
    const maske = document.createElement("canvas");
    maske.width = maske.height = boyut;
    const m = maske.getContext("2d");
    m.fillStyle = "#000";
    m.textAlign = "center";
    m.textBaseline = "middle";
    m.font = `${boyut * 0.62}px 'Amiri Quran', serif`;
    m.fillText(h.h, boyut / 2, boyut * 0.42);
    const hedef = m.getImageData(0, 0, boyut, boyut).data;

    const kalinlik = Math.max(18, boyut * 0.07);
    const iz = document.createElement("canvas");
    iz.width = iz.height = boyut;
    const z = iz.getContext("2d");
    z.lineCap = z.lineJoin = "round";
    z.lineWidth = kalinlik;
    z.strokeStyle = "#000";

    // İz katmanını ayrı tutup renklendirmek için ikinci tuval
    const gorunur = document.createElement("canvas");
    gorunur.width = gorunur.height = boyut;
    const yenile = () => {
      c.clearRect(0, 0, boyut, boyut);
      c.globalAlpha = 0.2;
      c.drawImage(maske, 0, 0);
      c.globalAlpha = 1;
      const g = gorunur.getContext("2d");
      g.clearRect(0, 0, boyut, boyut);
      g.drawImage(iz, 0, 0);
      g.globalCompositeOperation = "source-in";
      g.fillStyle = "#2f80ed";
      g.fillRect(0, 0, boyut, boyut);
      g.globalCompositeOperation = "source-over";
      c.drawImage(gorunur, 0, 0);
    };
    yenile();

    let ciziyor = false;
    const nokta = (e) => {
      const r = tuval.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    tuval.addEventListener("pointerdown", (e) => {
      ciziyor = true;
      tuval.setPointerCapture(e.pointerId);
      const [x, y] = nokta(e);
      z.beginPath();
      z.moveTo(x, y);
      z.lineTo(x + 0.1, y);
      z.stroke();
      yenile();
    });
    tuval.addEventListener("pointermove", (e) => {
      if (!ciziyor) return;
      const [x, y] = nokta(e);
      z.lineTo(x, y);
      z.stroke();
      yenile();
    });
    const birak = () => (ciziyor = false);
    tuval.addEventListener("pointerup", birak);
    tuval.addEventListener("pointercancel", birak);

    const mesaj = el("p", { class: "ipucu" }, "Parmağınla gri harfin üzerinden geç.");
    const kontrol = () => {
      const izv = z.getImageData(0, 0, boyut, boyut).data;
      let hedefTop = 0, kaplanan = 0, izTop = 0, isabet = 0;
      // Kenarda biraz tolerans için hedefi kalınlaştırılmış kabul et
      for (let p = 3; p < hedef.length; p += 4 * 2) {
        const hd = hedef[p] > 40;
        const iv = izv[p] > 40;
        if (hd) { hedefTop++; if (iv) kaplanan++; }
        if (iv) { izTop++; if (hd || yakinda(hedef, p, boyut)) isabet++; }
      }
      const kapsama = hedefTop ? kaplanan / hedefTop : 0;
      const dogruluk = izTop ? isabet / izTop : 0;
      if (kapsama > 0.55 && dogruluk > 0.6) {
        efekt.dogru();
        izSayac?.();
        mesaj.textContent = "Harika! 🌟";
        setTimeout(() => { i++; i < harfler.length ? goster() : bitti(hata); }, 700);
      } else {
        efekt.yanlis();
        hata++;
        mesaj.textContent = kapsama <= 0.55 ? "Harfin her yerinden geçmeye çalış." : "Çizginin dışına çok çıktın, tekrar dene.";
      }
    };
    alan.append(
      tuval,
      mesaj,
      el("div", { class: "dugme-sira" },
        el("button", { class: "ikincil-dugme", onclick: () => { z.clearRect(0, 0, boyut, boyut); yenile(); } }, "Sil"),
        el("button", { class: "buyuk-dugme", onclick: kontrol }, "Bitti ✓"))
    );
  };
  document.fonts.load("100px 'Amiri Quran'").finally(goster);
}

function yakinda(hedef, p, boyut) {
  const px = (p - 3) / 4;
  const x = px % boyut, y = Math.floor(px / boyut);
  const r = 10;
  for (const [dx, dy] of [[r, 0], [-r, 0], [0, r], [0, -r]]) {
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= boyut || ny >= boyut) continue;
    if (hedef[(ny * boyut + nx) * 4 + 3] > 40) return true;
  }
  return false;
}

// ---------- Sure okuma ----------
const ARAP_RAKAM = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

export function sureOku(sahne, { sure, mealGoster, besmele }, bitti) {
  const alan = cerceve(sahne, `${sure.ad} Suresi`);
  const liste = el("div", { class: "ayetler" });
  for (const a of sure.ayetler) {
    const anahtar = `sure-${sure.no}-${a.no}`;
    liste.append(
      el("div", { class: "ayet" },
        el("p", { class: "ar ayet-metin", lang: "ar", dir: "rtl" }, a.metin, " ", el("span", { class: "ayet-no" }, `۝${ARAP_RAKAM(a.no)}`)),
        el("div", { class: "ayet-alt" },
          sesDugmesi(anahtar),
          mealGoster ? el("p", { class: "meal" }, `${a.no}. ${a.meal}`) : null))
    );
  }
  alan.append(
    ...(sure.no !== 1 && besmele ? [el("p", { class: "ar besmele", lang: "ar", dir: "rtl" }, besmele)] : []),
    liste,
    el("button", { class: "buyuk-dugme", onclick: () => bitti(0) }, "Sıralama oyununa geç ▶")
  );
}

// Ayetleri doğru sıraya diz
export function ayetSirala(sahne, { sure }, bitti) {
  const alan = cerceve(sahne, "Ayetleri sırala");
  let beklenen = 1;
  let hata = 0;
  const yer = el("div", { class: "sirali" });
  const havuz = el("div", { class: "ayet-havuz" });
  alan.append(el("p", { class: "ipucu" }, "Ayetlere sırayla dokun: önce 1. ayet."), yer, havuz);
  for (const a of karistir(sure.ayetler)) {
    const d = el("button", { class: "ayet-kart ar", lang: "ar", dir: "rtl" }, a.metin);
    d.addEventListener("click", () => {
      if (a.no === beklenen) {
        efekt.dogru();
        d.remove();
        yer.append(el("div", { class: "ayet-kart yerlesti ar", lang: "ar", dir: "rtl" }, a.metin, " ", el("span", { class: "ayet-no" }, `۝${ARAP_RAKAM(a.no)}`)));
        kayitCal(`sure-${sure.no}-${a.no}`);
        ilerleme(sahne, beklenen, sure.ayetler.length);
        beklenen++;
        if (beklenen > sure.ayetler.length) setTimeout(() => bitti(hata), 900);
      } else {
        efekt.yanlis();
        hata++;
        d.classList.add("salla");
        setTimeout(() => d.classList.remove("salla"), 400);
      }
    });
    havuz.append(d);
  }
}

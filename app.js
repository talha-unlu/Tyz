import { BOLUMLER, ROZETLER, HARFLER } from "./data/harfler.js";
import { sesleriYukle, sesAyarla, efekt } from "./ses.js";
import * as O from "./oyunlar.js";

const { el } = O;
const ANAHTAR = "zehraelifba.v1";
const ekran = document.getElementById("ekran");

// ---------- Durum (yalnız bu cihazda saklanır) ----------
const varsayilan = () => ({
  ad: "",
  dersler: {}, // dersId -> { yildiz }
  rozetler: [],
  izSayisi: 0,
  ayar: { ses: true, okunus: true, meal: true },
});

let durum = (() => {
  try {
    return { ...varsayilan(), ...JSON.parse(localStorage.getItem(ANAHTAR) || "{}") };
  } catch {
    return varsayilan();
  }
})();
const kaydet = () => localStorage.setItem(ANAHTAR, JSON.stringify(durum));

let sureler = [];

// ---------- Yardımcılar ----------
const tumDersler = () => BOLUMLER.flatMap((b) => b.dersler.map((d) => ({ ...d, bolum: b })));
const yildiz = (id) => durum.dersler[id]?.yildiz || 0;

function bolumAcikMi(b) {
  if (b.id === "harfler" || b.id === "sureler") return true;
  if (b.id === "yazilis") return yildiz("h7") > 0;
  if (b.id === "hareke") return yildiz("h8") > 0;
  return false;
}

function dersAcikMi(b, idx) {
  if (!bolumAcikMi(b)) return false;
  return idx === 0 || yildiz(b.dersler[idx - 1].id) > 0;
}

function yildizHesapla(hata) {
  if (hata <= 1) return 3;
  if (hata <= 4) return 2;
  return 1;
}

function rozetKontrol() {
  const yeni = [];
  const ver = (id, kosul) => {
    if (kosul && !durum.rozetler.includes(id)) {
      durum.rozetler.push(id);
      yeni.push(ROZETLER.find((r) => r.id === id));
    }
  };
  const harfDersleri = ["h1", "h2", "h3", "h4", "h5", "h6", "h7"].filter((id) => yildiz(id) > 0).length;
  ver("ilk-adim", Object.keys(durum.dersler).length > 0);
  ver("yarim-yol", harfDersleri >= 4);
  ver("harf-ustasi", harfDersleri >= 7);
  ver("kalem", durum.izSayisi >= 10);
  ver("hareke", yildiz("k5") > 0);
  ver("ilk-sure", tumDersler().some((d) => d.tur === "sure" && yildiz(d.id) > 0));
  ver("uc-yildiz", Object.values(durum.dersler).some((d) => d.yildiz === 3));
  return yeni;
}

// ---------- Ekranlar ----------
function maskot(boyut = 90) {
  const d = document.createElement("div");
  d.className = "maskot";
  d.innerHTML = `<svg viewBox="0 0 100 100" width="${boyut}" height="${boyut}" aria-hidden="true">
    <ellipse cx="50" cy="58" rx="34" ry="36" fill="#f6c453"/>
    <ellipse cx="50" cy="66" rx="22" ry="22" fill="#fde8a6"/>
    <circle cx="38" cy="44" r="10" fill="#fff"/><circle cx="62" cy="44" r="10" fill="#fff"/>
    <circle cx="39" cy="45" r="5" fill="#333"/><circle cx="61" cy="45" r="5" fill="#333"/>
    <circle cx="41" cy="43" r="1.6" fill="#fff"/><circle cx="63" cy="43" r="1.6" fill="#fff"/>
    <path d="M45 54 L55 54 L50 61 Z" fill="#f08a24"/>
    <path d="M18 58 Q8 70 20 80" stroke="#e0a930" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M82 58 Q92 70 80 80" stroke="#e0a930" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M40 20 Q50 8 60 20" stroke="#7bc96f" stroke-width="5" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="16" rx="6" ry="3.5" fill="#7bc96f"/>
  </svg>`;
  return d;
}

function ustBar(geri) {
  return el("header", { class: "ust" },
    geri ? el("button", { class: "geri", "aria-label": "Geri", onclick: geri }, "◀") : el("span"),
    el("div", { class: "toplam-yildiz" }, `⭐ ${Object.values(durum.dersler).reduce((t, d) => t + d.yildiz, 0)}`),
    el("div", { class: "ust-sag" },
      el("button", { class: "ikon", "aria-label": "Rozetler", onclick: rozetlerEkrani }, "🏅"),
      el("button", { class: "ikon", "aria-label": "Ebeveyn", onclick: ebeveynKapisi }, "⚙️"))
  );
}

function karsilama() {
  const giris = el("input", { class: "ad-giris", placeholder: "Adın (isteğe bağlı)", maxlength: 20, value: durum.ad });
  ekran.replaceChildren(
    el("div", { class: "karsilama" },
      maskot(140),
      el("h1", {}, "Zehra Elif Ba"),
      el("p", {}, "Merhaba! Ben Fıstık. Elif Ba'yı birlikte oyun oynayarak öğrenelim mi?"),
      giris,
      el("button", { class: "buyuk-dugme", onclick: () => { durum.ad = giris.value.trim(); durum.basladi = true; kaydet(); harita(); } }, "Başlayalım ▶"))
  );
}

function harita() {
  const icerik = el("main", { class: "harita" });
  icerik.append(
    el("div", { class: "selam" }, maskot(64), el("p", {}, durum.ad ? `Selam ${durum.ad}! Bugün ne öğrenelim?` : "Selam! Bugün ne öğrenelim?"))
  );
  for (const b of BOLUMLER) {
    const acik = bolumAcikMi(b);
    const bolum = el("section", { class: `bolum ${acik ? "" : "kilitli"}`, style: `--renk:${b.renk}` },
      el("h2", {}, b.ad, acik ? null : el("small", {}, " 🔒")));
    const yol = el("div", { class: "yol" });
    b.dersler.forEach((d, idx) => {
      const dAcik = dersAcikMi(b, idx);
      const y = yildiz(d.id);
      yol.append(
        el("button", {
          class: `durak ${dAcik ? "" : "kapali"} ${y ? "tamam" : ""} ${idx % 2 ? "sag" : "sol"}`,
          disabled: !dAcik,
          onclick: () => { efekt.tik(); dersBaslat(d, b); },
        },
          el("span", { class: "durak-daire" }, dAcik ? String(idx + 1) : "🔒"),
          el("span", { class: "durak-ad" }, d.ad),
          el("span", { class: "durak-yildiz" }, "★".repeat(y) + "☆".repeat(3 - y)))
      );
    });
    bolum.append(yol);
    icerik.append(bolum);
  }
  ekran.replaceChildren(ustBar(null), icerik);
  window.scrollTo(0, 0);
}

// Bir ders, sırayla oynanan adımlardan oluşur.
function adimlar(d) {
  const ay = durum.ayar;
  const izSayac = () => { durum.izSayisi++; kaydet(); };
  switch (d.tur) {
    case "harf":
      return [
        (s, f) => O.harfTanis(s, { harfler: d.harfler, okunusGoster: ay.okunus }, f),
        (s, f) => O.dinleBul(s, { harfler: d.harfler, tur: 8 }, f),
        (s, f) => O.hafiza(s, { ciftler: O.harfIsimCiftleri(d.harfler) }, f),
        (s, f) => O.izSur(s, { harfler: d.harfler }, f, izSayac),
      ];
    case "tekrar": {
      const secim = O.karistir(d.harfler);
      return [
        (s, f) => O.dinleBul(s, { harfler: d.harfler, tur: 12 }, f),
        (s, f) => O.hafiza(s, { ciftler: O.harfIsimCiftleri(secim.slice(0, 6)) }, f),
      ];
    }
    case "yazilis": {
      const secim = O.karistir(d.harfler.filter((id) => !HARFLER.find((h) => h.id === id).baglanmaz));
      return [
        (s, f) => O.yazilisBul(s, { harfler: d.harfler, tur: 8 }, f),
        (s, f) => O.hafiza(s, { ciftler: O.yazilisCiftleri(secim.slice(0, 6)), baslik: "Aynı harfi bul" }, f),
      ];
    }
    case "hareke":
      return [
        (s, f) => O.harekeTanis(s, { harekeler: d.harekeler, okunusGoster: ay.okunus }, f),
        (s, f) => O.heceBul(s, { harfler: d.harfler, harekeler: d.harekeler, tur: 10, okunusGoster: ay.okunus }, f),
      ];
    case "isaret":
      return [(s, f) => O.isaretOyunu(s, { okunusGoster: ay.okunus }, f)];
    case "sure": {
      const sure = sureler.find((x) => x.no === d.sure);
      return [
        (s, f) => O.sureOku(s, { sure, mealGoster: ay.meal, besmele: sureler.find((x) => x.no === 1).ayetler[0].metin }, f),
        (s, f) => O.ayetSirala(s, { sure }, f),
      ];
    }
  }
  return [];
}

function dersBaslat(d, b) {
  const liste = adimlar(d);
  let i = 0;
  let toplamHata = 0;
  const sahne = el("main", { class: "sahne", style: `--renk:${b.renk}` });
  ekran.replaceChildren(ustBar(() => harita()), sahne);
  const sonraki = (hata = 0) => {
    toplamHata += hata;
    if (i >= liste.length) return sonuc(d, toplamHata);
    liste[i++](sahne, sonraki);
    window.scrollTo(0, 0);
  };
  sonraki();
}

function sonuc(d, hata) {
  const y = yildizHesapla(hata);
  const onceki = yildiz(d.id);
  durum.dersler[d.id] = { yildiz: Math.max(onceki, y) };
  const yeniRozet = rozetKontrol();
  kaydet();
  efekt.bitti();
  ekran.replaceChildren(
    el("div", { class: "sonuc" },
      maskot(120),
      el("h1", {}, y === 3 ? "Muhteşem!" : y === 2 ? "Çok güzel!" : "Aferin, devam!"),
      el("div", { class: "yildizlar" }, [1, 2, 3].map((n) => el("span", { class: n <= y ? "dolu" : "" }, "★"))),
      yeniRozet.length
        ? el("div", { class: "yeni-rozet" }, el("p", {}, "Yeni rozet kazandın!"), yeniRozet.map((r) => el("div", { class: "rozet" }, el("span", { class: "rozet-simge" }, r.simge), el("b", {}, r.ad))))
        : null,
      el("button", { class: "buyuk-dugme", onclick: harita }, "Haritaya dön ▶"),
      el("button", { class: "ikincil-dugme", onclick: () => dersBaslat(d, d.bolum || BOLUMLER.find((b) => b.dersler.some((x) => x.id === d.id))) }, "Tekrar oyna"))
  );
}

function rozetlerEkrani() {
  ekran.replaceChildren(
    ustBar(harita),
    el("main", { class: "rozetler" },
      el("h1", {}, "Rozetlerim"),
      el("div", { class: "rozet-izgara" },
        ROZETLER.map((r) => {
          const var_ = durum.rozetler.includes(r.id);
          return el("div", { class: `rozet ${var_ ? "" : "yok"}` },
            el("span", { class: "rozet-simge" }, var_ ? r.simge : "🔒"), el("b", {}, r.ad), el("small", {}, r.aciklama));
        })))
  );
}

// Ayarlar çocukların yanlışlıkla ilerlemeyi silmemesi için basit bir ebeveyn sorusuyla korunur.
function ebeveynKapisi() {
  const a = 3 + Math.floor(Math.random() * 6), b = 4 + Math.floor(Math.random() * 5);
  const secenekler = O.karistir([a + b, a + b + 1, a + b - 2, a + b + 3]);
  ekran.replaceChildren(
    ustBar(harita),
    el("main", { class: "ebeveyn" },
      el("h1", {}, "Ebeveyn alanı"),
      el("p", {}, `Devam etmek için: ${a} + ${b} = ?`),
      el("div", { class: "secenekler yazi-secenek" },
        secenekler.map((n) => el("button", { class: "secenek", onclick: () => (n === a + b ? ebeveynEkrani() : harita()) }, String(n)))))
  );
}

function ebeveynEkrani() {
  const anahtar = (ad, alan) =>
    el("label", { class: "ayar" },
      el("input", { type: "checkbox", checked: durum.ayar[alan], onchange: (e) => { durum.ayar[alan] = e.target.checked; if (alan === "ses") sesAyarla(e.target.checked); kaydet(); } }),
      el("span", {}, ad));
  const tamam = Object.keys(durum.dersler).length;
  ekran.replaceChildren(
    ustBar(harita),
    el("main", { class: "ebeveyn" },
      el("h1", {}, "Ebeveyn alanı"),
      el("section", {},
        el("h2", {}, "İlerleme"),
        el("p", {}, `Tamamlanan ders: ${tamam} / ${tumDersler().length}`),
        el("p", {}, `İz sürülen harf: ${durum.izSayisi}`),
        el("p", {}, `Rozet: ${durum.rozetler.length} / ${ROZETLER.length}`)),
      el("section", {},
        el("h2", {}, "Ayarlar"),
        anahtar("Sesler açık", "ses"),
        anahtar("Latin harfli okunuşu göster", "okunus"),
        anahtar("Sure meallerini göster", "meal"),
        el("button", { class: "ikincil-dugme tehlike", onclick: () => { if (confirm("Tüm ilerleme silinsin mi?")) { durum = varsayilan(); kaydet(); karsilama(); } } }, "İlerlemeyi sıfırla")),
      el("section", {},
        el("h2", {}, "Gizlilik"),
        el("p", {}, "Uygulama hesap açtırmaz, kişisel veri toplamaz, reklam ve takip içermez. İlerleme yalnızca bu cihazda saklanır.")),
      el("section", {},
        el("h2", {}, "Kaynaklar"),
        el("p", {}, "Kur'an metni: Kur'an-ı Kerim Ansiklopedisi (quranenc.com) Osmanî hattı; quran-json paketi (CC BY 4.0) üzerinden. Türkçe meal aynı paketten alınmıştır."),
        el("p", {}, "Yazı tipleri: Amiri Quran ve Nunito (SIL Open Font License 1.1)."),
        el("p", {}, "Latin harfli okunuşlar yaklaşık yazımdır; doğru telaffuz için bir hocadan veya ses kayıtlarından öğrenilmelidir.")))
  );
}

// ---------- Başlat ----------
async function baslat() {
  sesAyarla(durum.ayar.ses);
  const [, s] = await Promise.all([sesleriYukle(), fetch("data/sureler.json").then((r) => r.json())]);
  sureler = s;
  durum.basladi ? harita() : karsilama();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
baslat();

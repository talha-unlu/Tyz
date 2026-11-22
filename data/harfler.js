// Elif Ba harf ve ders verileri.
// Okunuşlar Türkiye'deki Elif Ba geleneğine göre yaklaşık Latin harfli yazımdır;
// asıl öğretim ehil bir hocanın ses kaydıyla yapılmalıdır.

const ZWJ = "‍";

// kalin: kalın okunan harfler (üstün "a", esre "ı").
// baglanmaz: kendinden sonraki harfe bitişmeyen harfler (yalnız 2 yazılışı vardır).
export const HARFLER = [
  { id: "elif", ad: "Elif", h: "ا", baglanmaz: true },
  { id: "be", ad: "Be", h: "ب" },
  { id: "te", ad: "Te", h: "ت" },
  { id: "se", ad: "Se", h: "ث" },
  { id: "cim", ad: "Cim", h: "ج" },
  { id: "ha", ad: "Ha", h: "ح", kalin: true },
  { id: "hi", ad: "Hı", h: "خ", kalin: true },
  { id: "dal", ad: "Dal", h: "د", baglanmaz: true },
  { id: "zel", ad: "Zel", h: "ذ", baglanmaz: true },
  { id: "ra", ad: "Ra", h: "ر", baglanmaz: true, kalin: true },
  { id: "ze", ad: "Ze", h: "ز", baglanmaz: true },
  { id: "sin", ad: "Sin", h: "س" },
  { id: "sin2", ad: "Şın", h: "ش" },
  { id: "sad", ad: "Sad", h: "ص", kalin: true },
  { id: "dad", ad: "Dad", h: "ض", kalin: true },
  { id: "ti", ad: "Tı", h: "ط", kalin: true },
  { id: "zi", ad: "Zı", h: "ظ", kalin: true },
  { id: "ayin", ad: "Ayın", h: "ع", kalin: true },
  { id: "gayin", ad: "Ğayın", h: "غ", kalin: true },
  { id: "fe", ad: "Fe", h: "ف" },
  { id: "kaf", ad: "Kaf", h: "ق", kalin: true },
  { id: "kef", ad: "Kef", h: "ك" },
  { id: "lam", ad: "Lam", h: "ل" },
  { id: "mim", ad: "Mim", h: "م" },
  { id: "nun", ad: "Nun", h: "ن" },
  { id: "vav", ad: "Vav", h: "و", baglanmaz: true },
  { id: "he", ad: "He", h: "ه" },
  { id: "ye", ad: "Ye", h: "ي" },
];

// Ünsüz kökü (hece okunuşu için). Elif harekeyle hemze olarak okunur.
const KOK = {
  elif: "", be: "b", te: "t", se: "s", cim: "c", ha: "h", hi: "h", dal: "d", zel: "z",
  ra: "r", ze: "z", sin: "s", sin2: "ş", sad: "s", dad: "d", ti: "t", zi: "z", ayin: "",
  gayin: "ğ", fe: "f", kaf: "k", kef: "k", lam: "l", mim: "m", nun: "n", vav: "v", he: "h", ye: "y",
};

export function yazilislar(harf) {
  const h = harf.h;
  if (harf.baglanmaz) {
    return [
      { ad: "Tek", metin: h },
      { ad: "Sonda", metin: ZWJ + h },
    ];
  }
  return [
    { ad: "Tek", metin: h },
    { ad: "Başta", metin: h + ZWJ },
    { ad: "Ortada", metin: ZWJ + h + ZWJ },
    { ad: "Sonda", metin: ZWJ + h },
  ];
}

export const HAREKELER = [
  { id: "ustun", ad: "Üstün", isaret: "َ", ince: "e", kalin: "a" },
  { id: "esre", ad: "Esre", isaret: "ِ", ince: "i", kalin: "ı" },
  { id: "otre", ad: "Ötre", isaret: "ُ", ince: "u", kalin: "u" },
];

export function hece(harf, hareke) {
  const taban = harf.id === "elif" ? (hareke.id === "esre" ? "إ" : "أ") : harf.h;
  const metin = taban + hareke.isaret;
  const unlu = harf.kalin ? hareke.kalin : hareke.ince;
  return { metin, okunus: KOK[harf.id] + unlu, harf, hareke, sesId: `hece-${harf.id}-${hareke.id}` };
}

export const ISARETLER = [
  { id: "cezm", ad: "Cezm", ornek: "أَبْ", okunus: "eb", aciklama: "Harfi harekesiz, durarak okutur." },
  { id: "sedde", ad: "Şedde", ornek: "أَبَّ", okunus: "ebbe", aciklama: "Harfi iki kere okutur." },
  { id: "tenvin-ustun", ad: "İki üstün", ornek: "بًا", okunus: "ben", aciklama: "Sonuna \"n\" sesi ekler." },
  { id: "tenvin-esre", ad: "İki esre", ornek: "بٍ", okunus: "bin", aciklama: "Sonuna \"n\" sesi ekler." },
  { id: "tenvin-otre", ad: "İki ötre", ornek: "بٌ", okunus: "bun", aciklama: "Sonuna \"n\" sesi ekler." },
  { id: "med", ad: "Uzatma (Med)", ornek: "بَا", okunus: "bâ", aciklama: "Sesi biraz uzatır." },
];

// Harf grupları: her ders 4 harf.
function grup(bas, son) {
  return HARFLER.slice(bas, son).map((h) => h.id);
}

export const BOLUMLER = [
  {
    id: "harfler",
    ad: "Harf Bahçesi",
    renk: "#7bc96f",
    dersler: [
      { id: "h1", ad: "Elif - Se", tur: "harf", harfler: grup(0, 4) },
      { id: "h2", ad: "Cim - Dal", tur: "harf", harfler: grup(4, 8) },
      { id: "h3", ad: "Zel - Şın", tur: "harf", harfler: grup(8, 12) },
      { id: "h4", ad: "Sad - Zı", tur: "harf", harfler: grup(12, 16) },
      { id: "h5", ad: "Ayın - Kaf", tur: "harf", harfler: grup(16, 20) },
      { id: "h6", ad: "Kef - Nun", tur: "harf", harfler: grup(20, 24) },
      { id: "h7", ad: "Vav - Ye", tur: "harf", harfler: grup(24, 28) },
      { id: "h8", ad: "Hepsi bir arada", tur: "tekrar", harfler: grup(0, 28) },
    ],
  },
  {
    id: "yazilis",
    ad: "Yazı Ormanı",
    renk: "#4fb3bf",
    dersler: [
      { id: "y1", ad: "Başta, ortada, sonda 1", tur: "yazilis", harfler: grup(0, 10) },
      { id: "y2", ad: "Başta, ortada, sonda 2", tur: "yazilis", harfler: grup(10, 19) },
      { id: "y3", ad: "Başta, ortada, sonda 3", tur: "yazilis", harfler: grup(19, 28) },
    ],
  },
  {
    id: "hareke",
    ad: "Hareke Tepesi",
    renk: "#f2a541",
    dersler: [
      { id: "k1", ad: "Üstün", tur: "hareke", harekeler: ["ustun"], harfler: grup(0, 28) },
      { id: "k2", ad: "Esre", tur: "hareke", harekeler: ["esre"], harfler: grup(0, 28) },
      { id: "k3", ad: "Ötre", tur: "hareke", harekeler: ["otre"], harfler: grup(0, 28) },
      { id: "k4", ad: "Üç hareke", tur: "hareke", harekeler: ["ustun", "esre", "otre"], harfler: grup(0, 28) },
      { id: "k5", ad: "Cezm, şedde, tenvin, med", tur: "isaret" },
    ],
  },
  {
    id: "sureler",
    ad: "Sure Bahçesi",
    renk: "#9b7fd1",
    dersler: [
      { id: "s1", ad: "Fâtiha", tur: "sure", sure: 1 },
      { id: "s112", ad: "İhlâs", tur: "sure", sure: 112 },
      { id: "s113", ad: "Felak", tur: "sure", sure: 113 },
      { id: "s114", ad: "Nâs", tur: "sure", sure: 114 },
      { id: "s108", ad: "Kevser", tur: "sure", sure: 108 },
      { id: "s110", ad: "Nasr", tur: "sure", sure: 110 },
      { id: "s111", ad: "Tebbet", tur: "sure", sure: 111 },
      { id: "s106", ad: "Kureyş", tur: "sure", sure: 106 },
      { id: "s105", ad: "Fîl", tur: "sure", sure: 105 },
      { id: "s107", ad: "Mâûn", tur: "sure", sure: 107 },
      { id: "s109", ad: "Kâfirûn", tur: "sure", sure: 109 },
    ],
  },
];

export const ROZETLER = [
  { id: "ilk-adim", ad: "İlk Adım", simge: "🌱", aciklama: "İlk dersini bitirdin." },
  { id: "yarim-yol", ad: "Yarı Yol", simge: "🌿", aciklama: "14 harfi öğrendin." },
  { id: "harf-ustasi", ad: "Harf Ustası", simge: "🌳", aciklama: "28 harfin hepsini öğrendin." },
  { id: "kalem", ad: "Güzel Kalem", simge: "✏️", aciklama: "10 harfi iz sürerek yazdın." },
  { id: "hareke", ad: "Hareke Bilgini", simge: "⭐", aciklama: "Hareke Tepesini bitirdin." },
  { id: "ilk-sure", ad: "İlk Sure", simge: "📖", aciklama: "İlk sureni tamamladın." },
  { id: "uc-yildiz", ad: "Üç Yıldız", simge: "🏆", aciklama: "Bir dersten 3 yıldız aldın." },
];

export function harfBul(id) {
  return HARFLER.find((h) => h.id === id);
}

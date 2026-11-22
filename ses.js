// Ses yönetimi.
// 1) Telaffuz kayıtları: audio/manifest.json içinde listelenen anahtarlar audio/<anahtar>.mp3 olarak çalınır.
//    Kayıt yoksa uygulama sessiz çalışır; tarayıcı sentez sesi (TTS) bilerek kullanılmaz,
//    çünkü Arapça harfleri doğru telaffuz etmez.
// 2) Geri bildirim sesleri: WebAudio ile üretilir, dosya gerektirmez.

let mevcut = new Set();
let acik = true;
let ctx = null;
let calan = null;

export async function sesleriYukle() {
  try {
    const r = await fetch("audio/manifest.json", { cache: "no-cache" });
    if (r.ok) {
      const m = await r.json();
      mevcut = new Set(m.kayitlar || []);
    }
  } catch {
    mevcut = new Set();
  }
}

export function sesAyarla(durum) {
  acik = durum;
}

export function kayitVar(anahtar) {
  return mevcut.has(anahtar);
}

export function kayitCal(anahtar) {
  if (!acik || !mevcut.has(anahtar)) return Promise.resolve(false);
  if (calan) calan.pause();
  calan = new Audio(`audio/${anahtar}.mp3`);
  return calan.play().then(() => true).catch(() => false);
}

function ton(frekanslar, sure = 0.12, tip = "sine", hacim = 0.18) {
  if (!acik) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    let t = ctx.currentTime;
    for (const f of frekanslar) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = tip;
      o.frequency.value = f;
      g.gain.setValueAtTime(hacim, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + sure);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + sure);
      t += sure * 0.8;
    }
  } catch {
    /* ses desteklenmiyor */
  }
}

export const efekt = {
  dogru: () => ton([660, 880], 0.12, "triangle"),
  yanlis: () => ton([300, 220], 0.14, "sine", 0.12),
  tik: () => ton([520], 0.05, "triangle", 0.08),
  bitti: () => ton([523, 659, 784, 1047], 0.15, "triangle"),
};

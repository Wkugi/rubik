/* Oberfläche des Zauberwürfels für Handy, Tablet und PC-Browser. */
"use strict";

const $ = (id) => document.getElementById(id);
const HINTERGRUND = { Blau: ["#1F6FEB", "#E4EEFD"], Violett: ["#C400FF", "#F8E5FF"], Grün: ["#1B8A4B", "#E3F4EA"],
  Orange: ["#C75000", "#FDEDE0"], Grau: ["#5B6470", "#ECEEF1"] };
const DAUER = 220;          // Millisekunden für eine Drehung
const KIPPDAUER = 450;      // für das Umdrehen des ganzen Würfels
const MISCHTAKT = 60;
const ZIEHSCHWELLE = 8;     // Pixel, ab denen Antippen als Ziehen gilt
const BEDIENUNG = "Farbfeld ziehen: Schicht drehen · daneben ziehen: Würfel drehen";

/* ---------- Speichern (Schlüssel mit eigenem Vorsatz, da sich alle Seiten
   eines GitHub-Kontos denselben Speicher teilen) ---------- */
function lade(name) {
  try { return JSON.parse(localStorage.getItem("rubik." + name)); } catch (e) { return null; }
}
function speichere(name, wert) {
  try { localStorage.setItem("rubik." + name, JSON.stringify(wert)); } catch (e) { /* geht auch ohne */ }
}

const opt = { hintergrund: "Blau", buchstaben: false, tempo: 2,
  animation: !matchMedia("(prefers-reduced-motion: reduce)").matches };
const gespeichert = lade("einstellungen") || {};
for (const k of Object.keys(opt)) if (typeof gespeichert[k] === typeof opt[k]) opt[k] = gespeichert[k];
if (!HINTERGRUND[opt.hintergrund]) opt.hintergrund = "Blau";
opt.tempo = Math.min(10, Math.max(1, Math.round(opt.tempo)));
let bestwerte = lade("bestwerte");

function uhrzeit(ms) {
  const s = Math.floor(ms / 1000), zwei = (z) => String(z).padStart(2, "0");
  const m = Math.floor(s / 60), h = Math.floor(m / 60);
  return h ? `${h}:${zwei(m % 60)}:${zwei(s % 60)}` : `${zwei(m)}:${zwei(s % 60)}`;
}
const drehungen = (n) => `${n} ${n === 1 ? "Drehung" : "Drehungen"}`;
const jetzt = () => performance.now();
const restwinkel = (viertel) => [0, -90, -180, 90][viertel];

/* Zeichenfläche an Bildschirmauflösung und Größe anpassen */
function richteEin(canvas, a) {
  const b = canvas.clientWidth, h = canvas.clientHeight, dichte = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(b * dichte) || canvas.height !== Math.round(h * dichte)) {
    canvas.width = Math.round(b * dichte);
    canvas.height = Math.round(h * dichte);
  }
  a.mx = b / 2;
  a.my = h / 2;
  a.groesse = Math.max(20, Math.min((b - 8) / 5.0, (h - 8) / 5.4, 144));
  const c = canvas.getContext("2d");
  c.setTransform(dichte, 0, 0, dichte, 0, 0);
  c.clearRect(0, 0, b, h);
  return c;
}

/* ---------- Spielzustand ---------- */
const ansicht = new Ansicht();
let stellung = GELOEST, anfang = GELOEST, verlauf = [];
let zustand = "spiel";      // mischen, spiel, pause, vorspielen, geloest
let uebung = false, mitHilfe = false, plan = [], tippSeit = null, meldung = "";
let zeit = 0, uhrSeit = null;
let rest = null;            // auslaufende Drehung: { zug, grad, beginn, dauer }
let kippen = null;          // laufendes Umdrehen: { beginn, von }
let griff = null, abbruch = null, schrittUhr = null, bildJob = null;

const laufzeit = () => zeit + (uhrSeit === null ? 0 : jetzt() - uhrSeit);
function uhrStart() { if (uhrSeit === null) uhrSeit = jetzt(); }
function uhrStopp() { zeit = laufzeit(); uhrSeit = null; }

function partieBeginnt(neu) {
  sucheBeenden();
  clearTimeout(schrittUhr);
  stellung = anfang = neu;
  verlauf = [];
  zustand = "spiel";
  uebung = mitHilfe = false;
  zeit = 0; uhrSeit = null;
  plan = []; tippSeit = null; meldung = ""; rest = null; griff = null;
}

function neuesSpiel(folge = mischfolge()) {
  partieBeginnt(GELOEST);
  const fertig = () => {
    anfang = stellung;
    zustand = "spiel";
    meldung = BEDIENUNG;
    zeichne();
    merke();
  };
  if (!opt.animation) {
    for (const zug of folge) stellung = drehe(stellung, zug);
    fertig();
    return;
  }
  zustand = "mischen";
  meldung = "Der Würfel wird gemischt …";
  const schritt = () => {
    const zug = folge.shift();
    if (!zug) { fertig(); return; }
    stellung = drehe(stellung, zug);
    auslaufen(zug, restwinkel(zug[2]), MISCHTAKT);
    schrittUhr = setTimeout(schritt, MISCHTAKT + 5);
  };
  schrittUhr = setTimeout(schritt, 250);
  zeichne();
}

function zuruecksetzen() {
  if (zustand === "mischen") return;
  const u = uebung;
  partieBeginnt(anfang);
  uebung = u;
  zeichne();
  merke();
}

function ueben() {
  partieBeginnt(GELOEST);
  uebung = true;
  meldung = "Übung ohne Wertung: probiere Drehungen aus";
  zeichne();
  merke();
}

/* Laufende Partie sichern: Handys beenden Seiten im Hintergrund ohne Vorwarnung. */
function merke() {
  if (zustand === "mischen") return;
  speichere("partie", zustand === "geloest" ? null : {
    stellung: stellung.join(""), anfang: anfang.join(""), verlauf, zeit: Math.round(laufzeit()), mitHilfe, uebung,
    blick: [ansicht.seitlich, ansicht.hoch, Math.round(ansicht.kippe / 180) % 2],
  });
}

function setzeFort() {
  const p = lade("partie");
  const lies = (t) => {
    if (typeof t !== "string" || !/^[0-5]{54}$/.test(t)) return null;
    const s = [...t].map(Number);
    if (new Set([4, 13, 22, 31, 40, 49].map((i) => s[i])).size < 6) return null;
    const [ep, , kp] = zerlege(s);
    return new Set(ep).size === 8 && new Set(kp).size === 12 && !ep.includes(-1) && !kp.includes(-1) ? s : null;
  };
  if (!p || !lies(p.stellung) || !lies(p.anfang) || !Number.isFinite(p.zeit) || !Array.isArray(p.verlauf) ||
      !p.verlauf.every((z) => DREHUNG[z])) return false;
  partieBeginnt(lies(p.anfang));
  stellung = lies(p.stellung);
  if (istGeloest(stellung) && !p.uebung) return false;
  verlauf = p.verlauf; zeit = p.zeit; mitHilfe = !!p.mitHilfe; uebung = !!p.uebung;
  if (Array.isArray(p.blick) && p.blick.every(Number.isFinite)) {
    ansicht.kippe = p.blick[2] ? 180 : 0;
    ansicht.blick(p.blick[0], p.blick[1]);
  }
  if (zeit > 0) pausieren();
  else meldung = BEDIENUNG;
  zeichne();
  return true;
}

function ziehe(zug, grad = restwinkel(zug[2])) {
  sucheBeenden();
  stellung = drehe(stellung, zug);
  verlauf.push(zug);
  // Vorausberechnete Lösung behalten, solange an derselben Schicht gedreht wird
  if (plan.length && plan[0][0] === zug[0] && plan[0][1] === zug[1]) {
    const offen = (plan.shift()[2] - zug[2] + 4) % 4;
    if (offen) plan.unshift([zug[0], zug[1], offen]);
  } else {
    plan = [];
  }
  tippSeit = null;
  meldung = "";
  if (zustand === "spiel") uhrStart();
  const dauer = zustand === "vorspielen" ? Math.min(DAUER * 1.5, 750 / opt.tempo) : DAUER;
  if (istGeloest(stellung) && !uebung) geloest();
  auslaufen(zug, grad, dauer);
  merke();
}

function geloest() {
  const vorgespielt = zustand === "vorspielen";
  uhrStopp();
  zustand = "geloest";
  if (vorgespielt) { meldung = "Lösung vollständig vorgespielt"; return; }
  const sekunden = Math.floor(zeit / 1000), n = verlauf.length;
  meldung = `Gelöst in ${uhrzeit(zeit)} mit ${drehungen(n)}!`;
  if (mitHilfe) { meldung += " (mit Hilfe)"; return; }
  const alt = bestwerte;
  if (!alt || sekunden < alt.zeit || n < alt.zuege) meldung += " Neuer Bestwert!";
  bestwerte = alt ? { zeit: Math.min(alt.zeit, sekunden), zuege: Math.min(alt.zuege, n) } : { zeit: sekunden, zuege: n };
  speichere("bestwerte", bestwerte);
}

function rueckgaengig() {
  if (zustand !== "spiel" || griff || !verlauf.length) return;
  sucheBeenden();
  const zug = gegenzug(verlauf.pop());
  stellung = drehe(stellung, zug);
  plan = []; tippSeit = null; meldung = "";
  auslaufen(zug, restwinkel(zug[2]), DAUER);
  merke();
}

function pausieren() {
  uhrStopp();
  zustand = "pause";
  tippSeit = null;
  meldung = "Pause – zum Weiterspielen auf den Würfel tippen";
}

function pause() {
  if (zustand === "spiel" && uhrSeit !== null) {
    sucheBeenden();
    griffLoesen();
    pausieren();
  } else if (zustand === "pause") {
    zustand = "spiel";
    meldung = "";
    uhrStart();
  }
  zeichne();
  merke();
}

/* ---------- Tipp und Lösen ---------- */
function mitPlan(danach) {
  if (plan.length) { danach(); return; }
  meldung = "Lösung wird gesucht …";
  zeichne();
  abbruch = Loeser(stellung, function weiter(ergebnis) {
    if (griff && griff.art !== "blick") griffLoesen();
    abbruch = null;
    plan = ergebnis;
    meldung = "";
    danach();
  });
}

function sucheBeenden() {
  if (abbruch) { abbruch(); abbruch = null; meldung = ""; }
}

function tipp() {
  if (zustand !== "spiel" || abbruch || griff || istGeloest(stellung)) return;
  if (tippSeit !== null) { ziehe(plan[0]); return; }
  mitPlan(() => {
    mitHilfe = true;
    tippSeit = jetzt();
    const zug = plan[0], zeichen = zugName(ansicht.zugGehalten(zug));
    const farbe = FARBEN[stellung[SEITEN.indexOf(zugName(zug)[0]) * 9 + 4]][0];
    const wie = { "": "im Uhrzeigersinn", "'": "gegen den Uhrzeigersinn", 2: "um 180°" }[zeichen.slice(1)];
    meldung = `${farbe[0].toUpperCase() + farbe.slice(1)} Seite ${wie} (${zeichen})` +
      (plan.length > 1 ? ` · noch ${drehungen(plan.length)}` : "");
    zeichne();
    merke();
  });
}

function loesen() {
  if (zustand === "vorspielen") { stopp(); return; }
  if (zustand !== "spiel" || abbruch || griff || istGeloest(stellung)) return;
  mitPlan(() => {
    mitHilfe = true;
    uhrStopp();
    zustand = "vorspielen";
    tippSeit = null;
    meldung = `Lösung mit ${drehungen(plan.length)}`;
    zeichne();
    schrittUhr = setTimeout(naechsterSchritt, 900);
  });
}

function naechsterSchritt() {
  if (zustand !== "vorspielen") return;
  const zug = plan[0];
  ziehe(zug);
  if (zustand !== "vorspielen") return;
  if (plan.length) {
    meldung = `${zugName(ansicht.zugGehalten(zug))} · noch ${drehungen(plan.length)}`;
    schrittUhr = setTimeout(naechsterSchritt, 1000 / opt.tempo);
  } else {      // nur beim Üben: es gibt keine Schlussmeldung
    zustand = "spiel";
  }
  zeichne();
}

function stopp() {
  if (zustand !== "vorspielen" && zustand !== "spiel") return;
  sucheBeenden();
  tippSeit = null;
  if (zustand === "vorspielen") {
    clearTimeout(schrittUhr);
    zustand = "spiel";
    uhrStart();
  }
  meldung = "";
  zeichne();
  merke();
}

/* ---------- Animation und Zeichnen ---------- */
function auslaufen(zug, grad, dauer) {
  rest = opt.animation ? { zug, grad, dauer, beginn: jetzt() } : null;
  zeichne();
}

function umdrehen() {
  if (kippen || griff) return;
  kippen = { beginn: jetzt() - (opt.animation ? 0 : KIPPDAUER), von: ansicht.kippe };
  zeichne();
}

/* Schicht, die gerade schräg steht: [achse, lage, Grad] oder null */
function schraeg() {
  if (griff && griff.art === "schicht") return [griff.achse, griff.lage, griff.grad];
  const t = jetzt();
  if (rest) {
    const r = 1 - Math.min(1, (t - rest.beginn) / rest.dauer);
    if (r > 0) return [rest.zug[0], rest.zug[1], rest.grad * r * r];
    rest = null;
  }
  if (tippSeit !== null && plan.length) {
    // Tipp: die Schicht deutet ihre Drehung immer wieder an
    const p = ((t - tippSeit) % 1500) / 1000, [achse, lage, viertel] = plan[0];
    const weit = (viertel === 2 ? 35 : 25) * (viertel === 3 ? -1 : 1);
    if (p < 1) return [achse, lage, weit * Math.sin(Math.PI * p) ** 2];
  }
  return null;
}

function maleWuerfel() {
  bildJob = null;
  if (kippen) {
    const t = Math.min(1, (jetzt() - kippen.beginn) / KIPPDAUER);
    ansicht.kippe = (kippen.von + 180 * t * t * (3 - 2 * t)) % 360;
    if (t === 1) kippen = null;
    ansicht.blick(ansicht.seitlich, ansicht.hoch);
    if (!kippen) merke();
  }
  const drehung = schraeg();
  ansicht.male(richteEin($("wuerfel"), ansicht), stellung, drehung,
    opt.buchstaben ? ansicht.buchstaben() : null, zustand === "pause");
  if (rest || kippen || tippSeit !== null) neuesBild();
}

function neuesBild() {
  if (bildJob === null) bildJob = requestAnimationFrame(maleWuerfel);
}

function zeichne() {
  neuesBild();
  $("uhr").textContent = uhrzeit(laufzeit());
  $("zuege").innerHTML = `<span class="weit">Drehungen: </span><span class="schmal">Züge: </span>${verlauf.length}`;
  const p = $("pauseknopf"), symbol = $("pausesymbol");
  const kann = zustand === "pause" || (zustand === "spiel" && uhrSeit !== null);
  p.disabled = !kann;
  p.setAttribute("aria-label", zustand === "pause" ? "Weiterspielen" : "Pause");
  symbol.style.visibility = kann ? "visible" : "hidden";
  symbol.firstElementChild.setAttribute("d", zustand === "pause" ? "M6 3v18l15-9z" : "M5 3h5v18H5zM14 3h5v18h-5z");
  $("loesenknopf").textContent = zustand === "vorspielen" ? "Stopp" : "Lösen";
  $("resetknopf").disabled = zustand === "mischen";
  $("undoknopf").disabled = zustand !== "spiel" || !verlauf.length;
  $("tippknopf").disabled = zustand !== "spiel" || istGeloest(stellung);
  $("knoepfe").hidden = zustand === "geloest";
  $("neuknopf").hidden = zustand !== "geloest";
  $("status").textContent = meldung || (uebung ? "Übung ohne Wertung" : bestwerte
    ? `Bestwerte: ${uhrzeit(bestwerte.zeit * 1000)}, ${drehungen(bestwerte.zuege)}` : "");
}

function faerbe() {
  document.documentElement.style.setProperty("--grund", HINTERGRUND[opt.hintergrund][1]);
}

setInterval(() => { if (uhrSeit !== null) $("uhr").textContent = uhrzeit(laufzeit()); }, 200);

/* ---------- Finger, Stift und Maus ---------- */
const flaeche = $("wuerfel");
let letzterTipp = null;     // für Doppeltippen neben den Würfel

flaeche.addEventListener("pointerdown", (e) => {
  if (griff || !e.isPrimary || (e.button !== 0 && e.button !== 2)) return;
  e.preventDefault();
  const x = e.offsetX, y = e.offsetY;
  const feld = e.button === 2 ? null : ansicht.feldBei(x, y);
  if (feld !== null && zustand === "pause") { pause(); return; }
  if (feld !== null && zustand === "spiel" && !kippen) {
    rest = null;
    griff = { art: "offen", feld };
  } else {
    if (feld === null && e.button === 0) {
      if (letzterTipp && jetzt() - letzterTipp.zeit < 350 &&
          Math.hypot(x - letzterTipp.x, y - letzterTipp.y) < 30) blickStart();
      letzterTipp = { zeit: jetzt(), x, y };
    }
    griff = { art: "blick" };
  }
  Object.assign(griff, { id: e.pointerId, x, y });
  try { flaeche.setPointerCapture(e.pointerId); } catch (fehler) { /* unkritisch */ }
});

flaeche.addEventListener("pointermove", (e) => {
  const x = e.offsetX, y = e.offsetY;
  if (!griff) {
    if (e.pointerType === "mouse") {
      const hand = (zustand === "spiel" || zustand === "pause") && ansicht.feldBei(x, y) !== null;
      flaeche.style.cursor = hand ? "pointer" : "grab";
    }
    return;
  }
  if (e.pointerId !== griff.id) return;
  const dx = x - griff.x, dy = y - griff.y;
  if (griff.art === "blick") {
    griff.x = x; griff.y = y;
    const grad = 32 / ansicht.groesse;      // der Würfel folgt etwa dem Finger
    blickAendern(dx * grad, dy * grad);
  } else if (griff.art === "schicht") {
    griff.grad = dx * griff.gx + dy * griff.gy;
    neuesBild();
  } else if (Math.hypot(dx, dy) > ZIEHSCHWELLE) {
    // Ab hier zählen, damit die Schicht nicht springt
    Object.assign(griff, ansicht.griff(griff.feld, dx, dy), { art: "schicht", x, y, grad: 0 });
  }
});

flaeche.addEventListener("pointerup", (e) => {
  if (!griff || e.pointerId !== griff.id) return;
  const g = griff;
  griff = null;
  if (g.art === "blick") { merke(); return; }
  if (g.art !== "schicht") return;
  let k = Math.round(g.grad / 90);
  if (k === 0 && Math.abs(g.grad) > 20) k = Math.sign(g.grad);      // ein kurzer Wisch genügt
  const zug = [g.achse, g.lage, ((k % 4) + 4) % 4];
  if (zug[2]) ziehe(zug, g.grad - 90 * k);
  else auslaufen(zug, g.grad - 90 * k, DAUER);
});

function griffLoesen() {
  if (!griff) return;
  const g = griff;
  griff = null;
  if (g.art === "schicht") auslaufen([g.achse, g.lage, 0], g.grad, DAUER);
}
flaeche.addEventListener("pointercancel", griffLoesen);
flaeche.addEventListener("contextmenu", (e) => e.preventDefault());

function blickAendern(seitlich, hoch) {
  ansicht.blick(ansicht.seitlich + seitlich, ansicht.hoch + hoch);
  neuesBild();
}
function blickStart() {
  ansicht.blick(...BLICK_START);
  neuesBild();
  merke();
}

/* ---------- Dialoge: Die Uhr steht, solange einer offen ist ---------- */
let uhrLief = false;

function oeffne(id) {
  const d = $(id);
  if (d.open) return;
  griffLoesen();
  if (zustand === "vorspielen") stopp();
  uhrLief = uhrSeit !== null;
  if (uhrLief) uhrStopp();
  d.showModal();
  d.scrollTop = 0;
}

document.querySelectorAll("dialog").forEach((d) => {
  d.addEventListener("close", () => {
    if (uhrLief && zustand === "spiel") uhrStart();
    uhrLief = false;
    if (d.id === "d-hilfe") hilfeAnhalten();
    zeichne();
  });
  d.addEventListener("click", (e) => {      // Tippen neben den Dialog schließt ihn
    if (e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
});

function zeigeBestwerte() {
  $("besttext").textContent = bestwerte
    ? `${uhrzeit(bestwerte.zeit * 1000)} und ${drehungen(bestwerte.zuege)}` : "Noch keiner";
  oeffne("d-bestwerte");
}

function zeigeEinstellungen() {
  document.querySelectorAll("#farben button").forEach((b) =>
    b.setAttribute("aria-pressed", b.dataset.farbe === opt.hintergrund));
  $("o-buchstaben").checked = opt.buchstaben;
  $("o-animation").checked = opt.animation;
  $("o-tempo").value = opt.tempo;
  $("tempowert").textContent = opt.tempo;
  $("bestloeschen").textContent = "Bestwerte löschen";
  delete $("bestloeschen").dataset.sicher;
  oeffne("d-einstellungen");
}

function setzeOption(name, wert) {
  opt[name] = wert;
  speichere("einstellungen", opt);
  faerbe();
  zeichne();
}

for (const [name, [farbe]] of Object.entries(HINTERGRUND)) {
  const b = document.createElement("button");
  b.type = "button";
  b.dataset.farbe = name;
  b.style.setProperty("--f", farbe);
  b.setAttribute("aria-label", name);
  b.addEventListener("click", () => {
    setzeOption("hintergrund", name);
    document.querySelectorAll("#farben button").forEach((k) => k.setAttribute("aria-pressed", k === b));
  });
  $("farben").append(b);
}
$("o-buchstaben").addEventListener("change", (e) => setzeOption("buchstaben", e.target.checked));
$("o-animation").addEventListener("change", (e) => setzeOption("animation", e.target.checked));
$("o-tempo").addEventListener("input", (e) => {
  $("tempowert").textContent = e.target.value;
  setzeOption("tempo", +e.target.value);
});
$("bestloeschen").addEventListener("click", (e) => {
  if (!e.target.dataset.sicher) {
    e.target.dataset.sicher = "1";
    e.target.textContent = "Wirklich löschen? Nochmals antippen";
    return;
  }
  bestwerte = null;
  speichere("bestwerte", bestwerte);
  delete e.target.dataset.sicher;
  e.target.textContent = "Bestwerte gelöscht";
  zeichne();
});

/* ---------- Lösungsanleitung mit abspielbaren Beispielen ---------- */
const hAnsicht = new Ansicht();
let hKapitel = 0, hBeispiel = null, hStellungen = [], hIndex = 0, hUhr = null, hBeginn = 0, hJob = null;
const HDAUER = 350;

KAPITEL.forEach((k, i) => $("kapitel").add(new Option(`${i + 1}. ${k.titel}`, i)));

/* Text mit <b>…</b> aus strategien.py einsetzen */
function setzeText(e, text) {
  text.split(/<\/?b>/).forEach((teil, i) => {
    if (i % 2) {
      const f = document.createElement("strong");
      f.textContent = teil;
      e.append(f);
    } else e.append(teil);
  });
}

function zeigeKapitel(nr) {
  hilfeAnhalten();
  hKapitel = nr;
  $("kapitel").value = nr;
  const k = KAPITEL[nr], text = $("hilfetext");
  text.replaceChildren();
  const h = document.createElement("h2");
  h.textContent = k.titel;
  text.append(h);
  let liste = null;
  for (const a of k.absaetze) {
    const istPunkt = a.startsWith("- "), e = document.createElement(istPunkt ? "li" : "p");
    setzeText(e, istPunkt ? a.slice(2) : a);
    if (!istPunkt) { liste = null; text.append(e); continue; }
    if (!liste) { liste = document.createElement("ul"); text.append(liste); }
    liste.append(e);
  }
  $("hilfebild").hidden = !k.beispiele.length;
  $("faelle").hidden = k.beispiele.length < 2;
  $("faelle").replaceChildren(...k.beispiele.map((b, i) => {
    const knopf = document.createElement("button");
    knopf.textContent = b.titel;
    knopf.addEventListener("click", () => zeigeFall(i));
    return knopf;
  }));
  if (k.beispiele.length) zeigeFall(0);
  $("kapitelweiter").textContent = nr + 1 < KAPITEL.length ? `Weiter: ${KAPITEL[nr + 1].titel}` : "Zurück zum Anfang";
  $("d-hilfe").scrollTop = 0;
}

function zeigeFall(i) {
  hilfeAnhalten();
  hBeispiel = KAPITEL[hKapitel].beispiele[i];
  [...$("faelle").children].forEach((b, j) => b.setAttribute("aria-pressed", i === j));
  let s = [...hBeispiel.start].map(Number);
  hStellungen = [[s, 0, null]];
  hBeispiel.phasen.forEach((p, nr) => p.zuege.split(" ").filter(Boolean).forEach((z) => {
    s = drehe(s, ausName(z));
    hStellungen.push([s, nr, z]);
  }));
  $("hilfeknoepfe").hidden = $("h-folge").hidden = hStellungen.length < 2;
  hAnsicht.blick(...BLICK_START);
  hilfeSetze(0);
}

function hilfeSetze(i) {
  const vorwaerts = i === hIndex + 1, nr = hStellungen[i][1], letzte = hStellungen.length - 1;
  hIndex = i;
  const davor = hStellungen.slice(1, i + 1).filter((s) => s[1] < nr).length;
  $("h-folge").replaceChildren(...hBeispiel.phasen[nr].zuege.split(" ").filter(Boolean).map((z, j) => {
    const e = document.createElement("span");
    e.textContent = z;
    if (davor + j + 1 === i) e.className = "jetzt";
    return e;
  }));
  $("h-text").textContent = hBeispiel.phasen[nr].text;
  $("h-anfang").disabled = $("h-zurueck").disabled = i === 0;
  $("h-weiter").disabled = i === letzte;
  hBeginn = vorwaerts && opt.animation ? jetzt() : -HDAUER;
  hilfeBild();
}

function hilfeBild() {
  if (hJob !== null) return;
  hJob = requestAnimationFrame(() => {
    hJob = null;
    const [s, , z] = hStellungen[hIndex], r = 1 - Math.min(1, (jetzt() - hBeginn) / HDAUER);
    const zug = z && r > 0 ? ausName(z) : null;
    hAnsicht.male(richteEin($("hilfewuerfel"), hAnsicht), s,
      zug && [zug[0], zug[1], restwinkel(zug[2]) * r * r], SEITEN);
    if (zug) hilfeBild();
  });
}

function hilfeAnhalten() {
  clearTimeout(hUhr);
  hUhr = null;
  $("h-spielen").textContent = "Abspielen";
}

function hilfeSchritt() {
  hilfeSetze(hIndex + 1);
  if (hIndex === hStellungen.length - 1) { hilfeAnhalten(); return; }
  const neuerAbschnitt = hStellungen[hIndex + 1][1] !== hStellungen[hIndex][1];
  hUhr = setTimeout(hilfeSchritt, neuerAbschnitt ? 1700 : 750);
}

$("kapitel").addEventListener("change", (e) => zeigeKapitel(+e.target.value));
$("kapitelweiter").addEventListener("click", () => zeigeKapitel((hKapitel + 1) % KAPITEL.length));
$("h-anfang").addEventListener("click", () => { hilfeAnhalten(); hilfeSetze(0); });
$("h-zurueck").addEventListener("click", () => { hilfeAnhalten(); hilfeSetze(hIndex - 1); });
$("h-weiter").addEventListener("click", () => { hilfeAnhalten(); hilfeSetze(hIndex + 1); });
$("h-spielen").addEventListener("click", () => {
  if (hUhr) { hilfeAnhalten(); return; }
  if (hIndex === hStellungen.length - 1) hilfeSetze(0);
  $("h-spielen").textContent = "Anhalten";
  hUhr = setTimeout(hilfeSchritt, 500);
});
{
  const c = $("hilfewuerfel");
  let zug = null;
  c.addEventListener("pointerdown", (e) => {
    zug = [e.offsetX, e.offsetY];
    try { c.setPointerCapture(e.pointerId); } catch (fehler) { /* unkritisch */ }
  });
  c.addEventListener("pointermove", (e) => {
    if (!zug || !e.isPrimary) return;
    const grad = 32 / hAnsicht.groesse;
    hAnsicht.blick(hAnsicht.seitlich + (e.offsetX - zug[0]) * grad, hAnsicht.hoch + (e.offsetY - zug[1]) * grad);
    zug = [e.offsetX, e.offsetY];
    hilfeBild();
  });
  for (const art of ["pointerup", "pointercancel"]) c.addEventListener(art, () => { zug = null; });
}

/* ---------- Knöpfe, Menü, Tasten ---------- */
const AKTIONEN = {
  neu: () => neuesSpiel(),
  reset: zuruecksetzen, ueben, umdrehen, ansicht: blickStart,
  undo: rueckgaengig, tipp, loesen,
  hilfe: () => { oeffne("d-hilfe"); zeigeKapitel(hKapitel); },
  info: () => oeffne("d-info"),
  bestwerte: zeigeBestwerte,
  einstellungen: zeigeEinstellungen,
};

function menue(offen) {
  $("menue").hidden = !offen;
  $("menueknopf").setAttribute("aria-expanded", offen);
}
$("menueknopf").addEventListener("click", () => menue($("menue").hidden));
document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest("#menue, #menueknopf")) menue(false);
});
document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-aktion]");
  if (!b) return;
  menue(false);
  AKTIONEN[b.dataset.aktion]();
});
$("pauseknopf").addEventListener("click", pause);

document.addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]")) return;
  if (e.key === "Escape") { menue(false); stopp(); return; }
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); rueckgaengig(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const pfeil = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, -15], ArrowDown: [0, 15] }[e.key];
  if (pfeil) { e.preventDefault(); blickAendern(...pfeil); return; }
  const t = e.key.length === 1 ? e.key.toUpperCase() : e.key;
  if (t.length === 1 && "URFDLBMES".includes(t)) {
    if (zustand === "spiel" && !griff && !kippen) ziehe(ansicht.zugAmWuerfel(ausName(t + (e.shiftKey ? "'" : ""))));
    return;
  }
  const taste = { T: tipp, N: AKTIONEN.neu, P: pause, W: umdrehen, F1: AKTIONEN.hilfe, Home: blickStart,
    Backspace: rueckgaengig }[t];
  if (taste) { e.preventDefault(); taste(); }
});

// App im Hintergrund: Uhr anhalten und Stand sichern
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  if (zustand === "vorspielen") stopp();
  if (zustand === "spiel" && (uhrSeit !== null || uhrLief)) {
    if (uhrSeit === null) uhrStart();
    pause();
  }
  hilfeAnhalten();
});
new ResizeObserver(neuesBild).observe($("flaeche"));
new ResizeObserver(() => { if (hStellungen.length && $("d-hilfe").open) hilfeBild(); }).observe($("hilfebild"));

faerbe();
if (!setzeFort()) neuesSpiel();

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* dann eben nur online */ });
}

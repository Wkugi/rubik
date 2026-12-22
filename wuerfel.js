/* Zauberwürfel: Stellung und Drehungen. Entspricht wuerfel.py.
   Zug = [achse, lage, viertel]; Stellung = 54 Farbnummern, Seiten U R F D L B. */
"use strict";

const SEITEN = "URFDLB";
const GELOEST = Array.from({ length: 54 }, (_, i) => Math.floor(i / 9));

// Feldnummer -> [Position des Teilsteins, Richtung der Fläche]
const FELDER = (() => {
  const r = [-1, 0, 1], v = [1, 0, -1], liste = [];
  const seite = (a, b, f) => a.forEach((i) => b.forEach((j) => liste.push(f(i, j))));
  seite(r, r, (z, x) => [[x, 1, z], [0, 1, 0]]);
  seite(v, v, (y, z) => [[1, y, z], [1, 0, 0]]);
  seite(v, r, (y, x) => [[x, y, 1], [0, 0, 1]]);
  seite(v, r, (z, x) => [[x, -1, z], [0, -1, 0]]);
  seite(v, r, (y, z) => [[-1, y, z], [-1, 0, 0]]);
  seite(v, v, (y, x) => [[x, y, -1], [0, 0, -1]]);
  return liste;
})();

const GRUND = { R: [0, 1, 3], L: [0, -1, 1], U: [1, 1, 3], D: [1, -1, 1], F: [2, 1, 3], B: [2, -1, 1],
  M: [0, 0, 1], E: [1, 0, 1], S: [2, 0, 3] };

/* Dreht einen Vektor um 90 Grad um die Achse. */
function viertelDrehung(v, achse) {
  const a = (achse + 1) % 3, b = (achse + 2) % 3, w = v.slice();
  w[a] = -v[b] || 0;
  w[b] = v[a];
  return w;
}

const DREHUNG = (() => {
  const nummer = new Map(FELDER.map((f, i) => [f.join(";"), i])), t = {};
  for (const achse of [0, 1, 2]) for (const lage of [-1, 0, 1]) for (const viertel of [1, 2, 3]) {
    const quelle = GELOEST.map((_, i) => i);
    FELDER.forEach(([ort, richtung], i) => {
      if (ort[achse] !== lage) return;
      for (let k = 0; k < viertel; k++) {
        ort = viertelDrehung(ort, achse);
        richtung = viertelDrehung(richtung, achse);
      }
      quelle[nummer.get([ort, richtung].join(";"))] = i;
    });
    t[[achse, lage, viertel]] = quelle;
  }
  return t;
})();

const drehe = (stellung, zug) => DREHUNG[zug].map((i) => stellung[i]);
const gegenzug = ([a, l, v]) => [a, l, 4 - v];

function zugName([achse, lage, viertel]) {
  const b = Object.keys(GRUND).find((k) => GRUND[k][0] === achse && GRUND[k][1] === lage);
  return b + (viertel === 2 ? "2" : viertel === GRUND[b][2] ? "" : "'");
}

function ausName(text) {
  const [achse, lage, viertel] = GRUND[text[0]];
  return [achse, lage, text[1] === "2" ? 2 : text[1] === "'" ? 4 - viertel : viertel];
}

/* Jede Seite einfarbig; wie der ganze Würfel liegt, ist egal. */
const istGeloest = (s) => s.every((f, i) => f === s[Math.floor(i / 9) * 9]);

function mischfolge(laenge = 25) {
  const zufall = (n) => Math.floor(Math.random() * n), folge = [];
  while (folge.length < laenge) {
    const zug = [zufall(3), zufall(2) * 2 - 1, zufall(3) + 1];
    if (!folge.length || folge[folge.length - 1][0] !== zug[0]) folge.push(zug);
  }
  return folge;
}

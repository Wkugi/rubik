/* Räumliche Ansicht des Würfels. Entspricht ansicht.py und malen.py. */
"use strict";

const ABSTAND = 10;             // Betrachter bis Würfelmitte, in Teilsteinen
const BLICK_START = [-35, 26];
const LICHT = [0.25, 0.60, 0.76];
const HALB = 0.445, ECKE = 0.11;
// Reihenfolge U R F D L B; 6 = nebensächliches Feld in der Anleitung
const FARBEN = [["weiße", "#F7F7F7"], ["rote", "#C8102E"], ["grüne", "#0A9B4A"], ["gelbe", "#FFD500"],
  ["orange", "#FF6A13"], ["blaue", "#0B5FD0"], ["", "#7E848D"]];
const VERDECKT = "#8A9099";

const achseVon = (v) => v.findIndex((x) => x !== 0);
const tangenten = (r) => [0, 1, 2].filter((a) => a !== achseVon(r)).map((a) => [0, 1, 2].map((i) => +(i === a)));
const punkt = ([ort, r], s, t) => {
  const [u, v] = tangenten(r);
  return ort.map((o, i) => o + r[i] / 2 + s * u[i] + t * v[i]);
};
const UMRISSE = FELDER.map((f) => {
  const p = [];
  for (let i = 0; i < 4; i++) {
    const mx = (HALB - ECKE) * (i === 0 || i === 3 ? 1 : -1), my = (HALB - ECKE) * (i < 2 ? 1 : -1);
    for (let j = 0; j < 7; j++) {
      const w = Math.PI / 2 * (i + j / 6);
      p.push(punkt(f, mx + ECKE * Math.cos(w), my + ECKE * Math.sin(w)));
    }
  }
  return p;
});
const ZELLEN = FELDER.map((f) => [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]].map(([s, t]) => punkt(f, s, t)));
const MITTEN = FELDER.map((f) => punkt(f, 0, 0));

const mal = (a, b) => a.map((z) => [0, 1, 2].map((j) => z[0] * b[0][j] + z[1] * b[1][j] + z[2] * b[2][j]));
function drehmatrix(achse, grad) {
  const w = grad * Math.PI / 180, c = Math.cos(w), s = Math.sin(w), a = (achse + 1) % 3, b = (achse + 2) % 3;
  const m = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  m[a][a] = c; m[a][b] = -s; m[b][a] = s; m[b][b] = c;
  return m;
}
const abdunkeln = (farbe, hell) =>
  `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(farbe.slice(i, i + 2), 16) * hell)).join(",")})`;

class Ansicht {
  constructor() {
    this.mx = this.my = 0;
    this.groesse = 100;     // Pixel je Teilstein in der Würfelmitte
    this.kippe = 0;         // 180: der Würfel steht auf dem Kopf (Gelb oben)
    this.blick(...BLICK_START);
  }

  blick(seitlich, hoch) {
    this.seitlich = ((seitlich % 360) + 360) % 360;
    this.hoch = Math.max(-90, Math.min(90, hoch));
    this.matrix = mal(mal(drehmatrix(0, this.hoch), drehmatrix(1, this.seitlich)), drehmatrix(2, this.kippe));
  }

  /* Haltung: Die Buchstaben der Züge gelten für den Würfel, wie er gehalten wird. */
  haltung() {
    return [Math.floor((this.seitlich - BLICK_START[0] + 45) / 90) % 4, Math.round(this.kippe / 180) % 2 === 1];
  }
  gehalten(v) {
    const [q, kopf] = this.haltung();
    if (kopf) v = [-v[0], -v[1], v[2]];
    for (let i = 0; i < q; i++) v = viertelDrehung(v, 1);
    return v;
  }
  static zugMit([achse, lage, viertel], abbilden) {
    const v = abbilden([0, 1, 2].map((i) => +(i === achse)));
    const a = achseVon(v.map((x) => x || 0));
    return v[a] > 0 ? [a, lage, viertel] : [a, -lage || 0, 4 - viertel];
  }
  zugGehalten(zug) { return Ansicht.zugMit(zug, (v) => this.gehalten(v)); }
  zugAmWuerfel(zug) {
    return Ansicht.zugMit(zug, (v) => {
      const [q, kopf] = this.haltung();
      for (let i = 0; i < (4 - q) % 4; i++) v = viertelDrehung(v, 1);
      return kopf ? [-v[0], -v[1], v[2]] : v;
    });
  }
  buchstaben() {
    return [0, 1, 2, 3, 4, 5].map((s) => {
      const v = this.gehalten(FELDER[s * 9 + 4][1]).map((x) => x || 0), a = achseVon(v);
      return zugName([a, v[a], 1])[0];
    });
  }

  bild(p, m = this.matrix) {
    const [x, y, z] = m.map((r) => r[0] * p[0] + r[1] * p[1] + r[2] * p[2]);
    const f = this.groesse * ABSTAND / (ABSTAND - z);
    return [this.mx + x * f, this.my - y * f];
  }

  /* Sichtbare Flächen von hinten nach vorne: [art, ecken, feld, helligkeit] */
  flaechen(drehung) {
    if (!drehung) return this.quader(0, -1.5, 1.5, this.matrix);
    const [achse, lage, grad] = drehung, auge = this.matrix[2][achse] * ABSTAND;
    const gedreht = mal(this.matrix, drehmatrix(achse, grad));
    return [-1, 0, 1].sort((a, b) => Math.abs(auge - b) - Math.abs(auge - a))
      .flatMap((s) => this.quader(achse, s - .5, s + .5, s === lage ? gedreht : this.matrix));
  }

  quader(achse, von, bis, m) {
    const auge = m[2].map((x) => x * ABSTAND), liste = [];
    for (let a = 0; a < 3; a++) for (const vz of [-1, 1]) {
      const grenze = a !== achse ? 1.5 : vz > 0 ? bis : -von;
      if (auge[a] * vz <= grenze) continue;     // Rückseite
      const ecken = [[0, 0], [1, 0], [1, 1], [0, 1]].map((ij) => {
        const p = [0, 0, 0];
        p[a] = grenze * vz;
        ij.forEach((k, n) => {
          const b = (a + 1 + n) % 3;
          p[b] = (b === achse ? [von, bis] : [-1.5, 1.5])[k];
        });
        return this.bild(p, m);
      });
      const licht = m[0][a] * vz * LICHT[0] + m[1][a] * vz * LICHT[1] + m[2][a] * vz * LICHT[2];
      const hell = 0.86 + 0.14 * Math.max(0, licht);
      liste.push([grenze === 1.5 ? "koerper" : "schnitt", ecken, null, hell]);
      if (grenze !== 1.5) continue;
      FELDER.forEach(([ort, r], f) => {
        if (r[a] === vz && von < ort[achse] && ort[achse] < bis) {
          liste.push(["feld", UMRISSE[f].map((p) => this.bild(p, m)), f, hell]);
        }
      });
    }
    return liste;
  }

  feldBei(x, y) {
    const auge = this.matrix[2].map((v) => v * ABSTAND);
    const f = FELDER.findIndex(([, r], i) => auge[0] * r[0] + auge[1] * r[1] + auge[2] * r[2] > 1.5 &&
      imVieleck(x, y, ZELLEN[i].map((p) => this.bild(p))));
    return f < 0 ? null : f;
  }

  /* Welche Schicht folgt beim Ziehen an diesem Feld? Eine Bewegung um (bx, by)
     Pixel dreht sie um bx * gx + by * gy Grad. */
  griff(feld, dx, dy) {
    const [ort, r] = FELDER[feld], [x0, y0] = this.bild(MITTEN[feld]);
    let beste = null;
    for (const t of tangenten(r)) {
      const [x1, y1] = this.bild(MITTEN[feld].map((m, i) => m + t[i] / 2));
      const vx = 2 * (x1 - x0), vy = 2 * (y1 - y0), laenge = Math.hypot(vx, vy) || 1e-6;
      const passung = Math.abs(dx * vx + dy * vy) / laenge;
      if (!beste || passung > beste.passung) beste = { passung, t, vx, vy, laenge: Math.max(laenge, this.groesse * 0.3) };
    }
    const { t, vx, vy, laenge } = beste;
    const um = [r[1] * t[2] - r[2] * t[1], r[2] * t[0] - r[0] * t[2], r[0] * t[1] - r[1] * t[0]];
    const achse = achseVon(um.map((x) => x || 0)), faktor = um[achse] * (180 / Math.PI / 1.5) / laenge ** 2;
    return { achse, lage: ort[achse], gx: vx * faktor, gy: vy * faktor };
  }

  /* buchstaben: Aufschrift je Seite oder null */
  male(c, stellung, drehung, buchstaben, verdeckt) {
    c.lineJoin = "round";
    for (const [art, ecken, feld, hell] of this.flaechen(drehung)) {
      c.beginPath();
      ecken.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      if (art !== "feld") {
        c.fillStyle = c.strokeStyle = art === "koerper" ? "#17181B" : "#2B2D33";
        c.lineWidth = art === "koerper" ? this.groesse * 0.05 : 1;      // runde Außenkanten
        c.fill();
        c.stroke();
        continue;
      }
      c.fillStyle = abdunkeln(verdeckt ? VERDECKT : FARBEN[stellung[feld]][1], hell);
      c.fill();
      if (feld % 9 === 4 && buchstaben && !verdeckt) {
        const mitte = (k) => ecken.reduce((s, p) => s + p[k], 0) / ecken.length;
        c.fillStyle = "#000";
        c.font = `bold ${Math.round(this.groesse * 0.42)}px "Segoe UI", system-ui, sans-serif`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(buchstaben[Math.floor(feld / 9)], mitte(0), mitte(1));
      }
    }
  }
}

function imVieleck(x, y, ecken) {
  let innen = false;
  ecken.forEach(([x1, y1], i) => {
    const [x2, y2] = ecken[(i + 1) % ecken.length];
    if ((y1 > y) !== (y2 > y) && x < (x2 - x1) * (y - y1) / (y2 - y1) + x1) innen = !innen;
  });
  return innen;
}

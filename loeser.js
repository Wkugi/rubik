/* Lösungssuche nach Kociemba (zwei Phasen). Entspricht loeser.py; die Tabellen
   werden beim Start im Hintergrund berechnet. */
"use strict";

const ZUGNAMEN = [...SEITEN].flatMap((s) => [s, s + "2", s + "'"]);

/* ---------- Farbfelder -> Ecken und Kanten ---------- */
const teile = (text) => text.split(",").map((t) =>
  t.split(" ").map((f) => SEITEN.indexOf(f[0]) * 9 + +f[1] - 1));
const ECKEN = teile("U9 R1 F3,U7 F1 L3,U1 L1 B3,U3 B1 R3,D3 F9 R7,D1 L9 F7,D7 B9 L7,D9 R9 B7");
const KANTEN = teile("U6 R2,U8 F2,U4 L2,U2 B2,D6 R8,D2 F8,D4 L8,D8 B8,F6 R4,F4 L6,B6 L4,B4 R6");
const farbschluessel = (felder) => felder.map((f) => Math.floor(f / 9)).join("");
const ECKFARBEN = ECKEN.map(farbschluessel), KANTFARBEN = KANTEN.map(farbschluessel);

function zerlege(stellung) {
  // Gedrehte Mittelschichten: Farben nach der Lage der Mittelsteine umbenennen
  const seiteVon = [];
  for (let s = 0; s < 6; s++) seiteVon[stellung[s * 9 + 4]] = s;
  const st = stellung.map((f) => seiteVon[f]);
  const ep = [], ed = [], kp = [], kk = [];
  for (const felder of ECKEN) {
    const f = felder.map((i) => st[i]), d = f.findIndex((x) => x === 0 || x === 3);
    ep.push(ECKFARBEN.indexOf(f.slice(d).concat(f.slice(0, d)).join("")));
    ed.push(d);
  }
  for (const [a, b] of KANTEN) {
    const gerade = KANTFARBEN.indexOf(`${st[a]}${st[b]}`);
    kp.push(gerade >= 0 ? gerade : KANTFARBEN.indexOf(`${st[b]}${st[a]}`));
    kk.push(gerade >= 0 ? 0 : 1);
  }
  return [ep, ed, kp, kk];
}

/* ---------- Rechenkern: läuft in einem Worker und darf nichts von außen verwenden ---------- */
function loeserKern(ZW) {
  const PHASE2 = [0, 1, 2, 9, 10, 11, 4, 7, 13, 16];      // U U2 U' D D2 D' R2 F2 L2 B2
  const seite = (z) => (z / 3) | 0;
  const KURZ = 7;

  const zahl = (z, basis) => { let n = 0; for (let i = 0; i < z.length - 1; i++) n = n * basis + z[i]; return n; };
  const ziffern = (n, basis, laenge) => {
    const z = new Array(laenge).fill(0);
    let summe = 0;
    for (let i = laenge - 2; i >= 0; i--) { z[i] = n % basis; n = (n / basis) | 0; summe += z[i]; }
    z[laenge - 1] = (basis - summe % basis) % basis;
    return z;
  };
  const rang = (p) => {
    let n = 0;
    for (let i = 0; i < p.length; i++) {
      let k = 0;
      for (let j = i + 1; j < p.length; j++) if (p[j] < p[i]) k++;
      n = n * (p.length - i) + k;
    }
    return n;
  };
  const anordnungen = (n) => {        // in der Reihenfolge ihres Rangs
    const liste = [];
    const baue = (p, frei) => {
      if (!frei.length) { liste.push(p); return; }
      frei.forEach((x, i) => baue(p.concat(x), frei.filter((_, j) => j !== i)));
    };
    baue([], Array.from({ length: n }, (_, i) => i));
    return liste;
  };

  const masken = [], maskeNr = {};
  for (let m = 0; m < 4096; m++) {
    let k = 0;
    for (let i = 0; i < 12; i++) k += m >> i & 1;
    if (k === 4) { maskeNr[m] = masken.length; masken.push(m); }
  }
  const mitteVon = (kp) => maskeNr[kp.reduce((m, k, i) => m | (k >= 8 ? 1 << i : 0), 0)];

  const dreh = new Uint16Array(2187 * 18), kipp = new Uint16Array(2048 * 18), mitte = new Uint16Array(495 * 18);
  const ecken = new Uint16Array(403200), kanten = new Uint16Array(403200), vier = new Uint16Array(240);
  for (let n = 0; n < 2187; n++) {
    const d = ziffern(n, 3, 8);
    ZW.forEach(([ep, ed], z) => { dreh[n * 18 + z] = zahl(ep.map((q, i) => (d[q] + ed[i]) % 3), 3); });
  }
  for (let n = 0; n < 2048; n++) {
    const k = ziffern(n, 2, 12);
    ZW.forEach(([, , kp, kk], z) => { kipp[n * 18 + z] = zahl(kp.map((q, i) => k[q] ^ kk[i]), 2); });
  }
  masken.forEach((m, n) => ZW.forEach(([, , kp], z) => {
    mitte[n * 18 + z] = maskeNr[kp.reduce((x, q, i) => x | (m >> q & 1) << i, 0)];
  }));
  anordnungen(8).forEach((p, n) => PHASE2.forEach((z, i) => {
    ecken[n * 10 + i] = rang(ZW[z][0].map((q) => p[q]));
    kanten[n * 10 + i] = rang(ZW[z][2].slice(0, 8).map((q) => p[q]));
  }));
  anordnungen(4).forEach((p, n) => PHASE2.forEach((z, i) => {
    vier[n * 10 + i] = rang(ZW[z][2].slice(8).map((q) => p[q - 8]));
  }));

  function abstaende(za, zb, breite, na, nb, start) {
    const a = new Uint8Array(na * nb).fill(255);
    a[start] = 0;
    let rand = [start], tiefe = 0;
    while (rand.length) {
      tiefe++;
      const neu = [];
      for (const p of rand) {
        const x = ((p / nb) | 0) * breite, y = (p % nb) * breite;
        for (let z = 0; z < breite; z++) {
          const q = za[x + z] * nb + zb[y + z];
          if (a[q] === 255) { a[q] = tiefe; neu.push(q); }
        }
      }
      rand = neu;
    }
    return a;
  }
  const zielMitte = mitteVon([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);
  const aDreh = abstaende(dreh, mitte, 18, 2187, 495, zielMitte);
  const aKipp = abstaende(kipp, mitte, 18, 2048, 495, zielMitte);
  const aEcken = abstaende(ecken, vier, 10, 40320, 24, 0);
  const aKanten = abstaende(kanten, vier, 10, 40320, 24, 0);

  // Nie zweimal dieselbe Seite; Gegenseiten nur in fester Reihenfolge
  const erlaubt = (z, v) => v < 0 || (seite(z) !== v && seite(z) + 3 !== v);

  return function loese(start, rechenzeit = 1200, gutGenug = 20) {
    const ende = Date.now() + rechenzeit, weg = [], FERTIG = {};
    let beste = null, knoten = 0;

    function pruefe() {
      if ((++knoten & 4095) === 0 && beste && Date.now() > ende) throw FERTIG;
    }

    function phase2(e, k, v, rest, vorige) {
      pruefe();
      if (rest === 0) return e === 0 && k === 0 && v === 0;
      for (let i = 0; i < 10; i++) {
        const z = PHASE2[i];
        if (!erlaubt(z, vorige)) continue;
        const e2 = ecken[e * 10 + i], k2 = kanten[k * 10 + i], v2 = vier[v * 10 + i];
        if (aEcken[e2 * 24 + v2] < rest && aKanten[k2 * 24 + v2] < rest) {
          weg.push(z);
          if (phase2(e2, k2, v2, rest - 1, seite(z))) return true;
          weg.pop();
        }
      }
      return false;
    }

    function uebergang(vorige) {
      const n1 = weg.length;
      if (n1 && PHASE2.includes(weg[n1 - 1])) return;   // kommt mit kürzerer Phase 1 auch vor
      let ep = start[0], kp = start[2];
      for (const z of weg) {
        ep = ZW[z][0].map((q) => ep[q]);
        kp = ZW[z][2].map((q) => kp[q]);
      }
      const e = rang(ep), k = rang(kp.slice(0, 8)), v = rang(kp.slice(8));
      const grenze = beste ? Math.min(10, beste.length - n1 - 1) : 18;
      for (let t = Math.max(aEcken[e * 24 + v], aKanten[k * 24 + v]); t <= grenze; t++) {
        if (phase2(e, k, v, t, vorige)) {
          beste = weg.slice();
          weg.length = n1;
          if (beste.length <= gutGenug && n1 > KURZ) throw FERTIG;
          return;
        }
      }
    }

    function phase1(d, k, m, rest, vorige) {
      pruefe();
      if (rest === 0) { uebergang(vorige); return; }
      for (let z = 0; z < 18; z++) {
        if (!erlaubt(z, vorige)) continue;
        const m2 = mitte[m * 18 + z], d2 = dreh[d * 18 + z];
        if (aDreh[d2 * 495 + m2] >= rest) continue;
        const k2 = kipp[k * 18 + z];
        if (aKipp[k2 * 495 + m2] >= rest) continue;
        weg.push(z);
        phase1(d2, k2, m2, rest - 1, seite(z));
        weg.pop();
      }
    }

    const d = zahl(start[1], 3), k = zahl(start[3], 2), m = mitteVon(start[2]);
    try {
      for (let t = Math.max(aDreh[d * 495 + m], aKipp[k * 495 + m]); t <= 20; t++) {
        if (beste && (t >= beste.length || (beste.length <= gutGenug && t > KURZ))) break;
        phase1(d, k, m, t, -1);
      }
    } catch (x) {
      if (x !== FERTIG) throw x;
    }
    return beste;
  };
}

/* ---------- Aufruf aus der Oberfläche ---------- */
const Loeser = (() => {
  const zugwirkung = ZUGNAMEN.map((z) => zerlege(drehe(GELOEST, ausName(z))));
  const fertig = new Map();
  let arbeiter = null, kern = null, nummer = 0;

  function liefere(id, wege) {
    const f = fertig.get(id);
    fertig.delete(id);
    if (f) f(wege.map((z) => ausName(ZUGNAMEN[z])));
  }

  function hier(id, start) {      // ohne Worker: im Vordergrund rechnen
    setTimeout(() => {
      if (!fertig.has(id)) return;
      kern = kern || loeserKern(zugwirkung);
      liefere(id, kern(start));
    }, 30);
  }

  try {
    const quelle = `"use strict";
      const loese = (${loeserKern})(${JSON.stringify(zugwirkung)});
      onmessage = (e) => postMessage([e.data[0], loese(e.data[1])]);`;
    arbeiter = new Worker(URL.createObjectURL(new Blob([quelle], { type: "text/javascript" })));
    arbeiter.onmessage = (e) => liefere(e.data[0], e.data[1]);
    arbeiter.onerror = () => {
      arbeiter = null;
      for (const [id, f] of fertig) hier(id, f.start);
    };
  } catch (x) { arbeiter = null; }

  /* Ruft danach(züge) auf; liefert eine Funktion zum Abbrechen. */
  return function suche(stellung, danach) {
    const id = ++nummer, start = zerlege(stellung);
    danach.start = start;
    fertig.set(id, danach);
    if (arbeiter) arbeiter.postMessage([id, start]);
    else hier(id, start);
    return () => fertig.delete(id);
  };
})();

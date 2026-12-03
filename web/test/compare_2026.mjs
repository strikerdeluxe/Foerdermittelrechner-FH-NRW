// Vergleicht die Schlussrunde „Wert 2026“ der Web-Version bitgenau mit der Python-Referenz.
import fs from 'node:fs';

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const a = html.indexOf('/*RECHNER-START*/');
const b = html.indexOf('/*RECHNER-END*/');
const Rechner = new Function(html.slice(a, b) + '; return Rechner;')();
const ref = JSON.parse(fs.readFileSync(new URL('./reference_2026.json', import.meta.url), 'utf8'));

const felder = [['Sockelbetrag', 'sockel'], ['U3_Anteil', 'u3'], ['Zwischensumme', 'zwischensumme'],
  ['Endbetrag', 'endbetrag'], ['Endbetrag_vor_Rundung', 'endVorRundung'], ['Erste_Berechnung', 'erste']];
let fehler = 0;
for (const fall of ref.faelle) {
  const erg = Rechner.berechne(fall.kommunen, { gesamtsumme: fall.gesamt, mindestbetrag: fall.mindest, sockelProzent: fall.sockel });
  let ok = true;
  fall.erwartet.forEach((exp, i) => {
    const got = erg.rows[i];
    for (const [py, js] of felder) {
      if (!Object.is(exp[py], got[js]) && !(exp[py] === 0 && got[js] === 0)) {
        ok = false;
        if (fehler++ < 15) console.log(`  ✗ ${fall.titel} / ${exp.Name} / ${py}: py=${exp[py]} js=${got[js]}`);
      }
    }
    const pyStatus = exp.Status.replace(/\(([\d,]+\.\d\d) €\)/, (_, z) => `(${Rechner.eur2(Number(z.replace(/,/g, ''))).replace(' ', ' ')})`);
    if (pyStatus !== got.status || exp.Art !== got.art || exp.Runde !== got.runde) {
      ok = false;
      if (fehler++ < 15) console.log(`  ✗ ${fall.titel} / ${exp.Name}: "${exp.Status}" (${exp.Art}, R${exp.Runde}) vs "${got.status}" (${got.art}, R${got.runde})`);
    }
  });
  const n26 = erg.rows.filter((r) => r.art === 'w2026').length;
  console.log(`${ok ? '✓' : '✗'} ${fall.titel.padEnd(28)} n=${String(fall.kommunen.length).padStart(3)}  auf Wert 2026: ${String(n26).padStart(3)}  Runden=${erg.runden.length}  Hinweise=${erg.hinweise.length}`);
}
console.log(fehler === 0 ? '\nSCHLUSSRUNDE WERT 2026: ALLES IDENTISCH' : `\n${fehler} Abweichungen`);

// Schalter „Wert 2026 berücksichtigen“ aus: Trotz erfasster Werte 2026 muss das Ergebnis
// bitgenau der Desktop-Version (foerdermittel_rechner.py) entsprechen.
console.log('\nSchalter „Wert 2026 berücksichtigen“ aus (Vergleich mit der Desktop-Version):');
let fehlerAus = 0;
for (const fall of ref.faelle) {
  const params = { gesamtsumme: fall.gesamt, mindestbetrag: fall.mindest, sockelProzent: fall.sockel };
  const erg = Rechner.berechne(fall.kommunen, { ...params, mit2026: false });
  let ok = true;
  const melde = (text) => { ok = false; if (fehlerAus++ < 15) console.log(`  ✗ ${fall.titel}: ${text}`); };
  fall.erwartet_ohne_2026.forEach((exp, i) => {
    const got = erg.rows[i];
    for (const [py, js] of felder) {
      if (!Object.is(exp[py], got[js]) && !(exp[py] === 0 && got[js] === 0)) melde(`${exp.Name} / ${py}: py=${exp[py]} js=${got[js]}`);
    }
    // Python formatiert den Betrag im Status englisch, die Web-Version deutsch
    const pyStatus = exp.Status.replace(/\(([\d,]+\.\d\d) €\)/, (_, z) => `(${Rechner.eur2(Number(z.replace(/,/g, ''))).replace('\u00a0', ' ')})`);
    if (pyStatus !== got.status || exp.Runde !== got.runde) melde(`${exp.Name}: "${exp.Status}" (R${exp.Runde}) vs "${got.status}" (R${got.runde})`);
  });
  if (erg.hat2026) melde('Schlussrunde trotz ausgeschaltetem Schalter aktiv');
  if (erg.rows.some((r) => r.art === 'w2026')) melde('Kommune auf Wert 2026 festgesetzt');
  if (erg.runden.some((x) => x.typ !== 'routine')) melde('Runde der Schlussrunde im Protokoll');
  if (erg.params.mit2026 !== false) melde('Einstellung fehlt im Ergebnis');
  const mitWerten = fall.kommunen.some((k) => k.wert2026 !== null);
  if (erg.werte2026 !== mitWerten) melde(`werte2026=${erg.werte2026}, erwartet ${mitWerten}`);
  if (mitWerten) {
    const v = erg.vergleich2026;
    const erwartetNamen = fall.unter_2026_ohne.map((i) => fall.kommunen[i].name);
    if (!v || JSON.stringify(v.unter.map((k) => k.name)) !== JSON.stringify(erwartetNamen)) melde(`Vergleich: ${v && v.unter.length} statt ${erwartetNamen.length} Kommunen unter Wert 2026`);
    else if (Math.abs(v.fehlbetrag - fall.fehlbetrag_ohne) > 1e-6) melde(`Fehlbetrag ${v.fehlbetrag} statt ${fall.fehlbetrag_ohne}`);
  } else if (erg.vergleich2026 !== null) melde('Vergleich ohne Werte 2026');
  // Eingeschaltet (Standard) und ausdrücklich eingeschaltet müssen identisch sein
  const an = Rechner.berechne(fall.kommunen, { ...params, mit2026: true });
  const standard = Rechner.berechne(fall.kommunen, params);
  if (JSON.stringify(an.rows) !== JSON.stringify(standard.rows)) melde('mit2026: true weicht vom Standard ab');
  const n = erg.vergleich2026 ? erg.vergleich2026.unter.length : 0;
  console.log(`${ok ? '✓' : '✗'} ${fall.titel.padEnd(28)} n=${String(fall.kommunen.length).padStart(3)}  unter Wert 2026: ${String(n).padStart(3)}  Runden=${erg.runden.length}`);
}
console.log(fehlerAus === 0 ? '\nSCHALTER AUS: ALLES IDENTISCH MIT DER DESKTOP-VERSION' : `\n${fehlerAus} Abweichungen bei ausgeschaltetem Schalter`);
process.exit(fehler + fehlerAus ? 1 : 0);

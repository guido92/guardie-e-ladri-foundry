import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, apply, EngineError } from "../module/game/engine.mjs";
import { PERSONAGGI_GG, EPILOGHI_GG, presetGreatGambit } from "../module/data/great-gambit.mjs";

const bandGG = () =>
  PERSONAGGI_GG.map((p, idx) => ({
    id: `gg${idx}`,
    nome: p.name,
    classe: p.classe,
    ricercato: p.ricercato,
  }));

function conta(s) {
  const tutte = [
    ...s.mazzi.b.pesca,
    ...s.mazzi.b.scarti,
    ...s.mazzi.c.pesca,
    ...s.mazzi.c.scarti,
    ...s.jolly,
    ...s.eliminate,
    ...s.mazzetto,
    ...s.ladri.flatMap((l) => l.mano),
    ...(s.confronto ? [...s.confronto.tavolo, ...Object.values(s.confronto.giocate).flat(), ...(s.confronto.croupierGioca ?? []), ...s.confronto.croupierMano] : []),
    ...(s.bottino?.carte ?? []),
  ];
  assert.equal(new Set(tutte).size, tutte.length, "carta duplicata");
  assert.equal(tutte.length, 108, "108 carte totali");
}

function avviaGG(seed = 17) {
  let { state: s } = newGame({ ladri: bandGG(), opzioni: { greatGambit: true }, seed });
  s = apply(s, { type: "coppiaGangster", ladro: "gg2", valore: "7", semi: ["C", "P"] }).state;
  s = apply(s, { type: "distribuisci" }).state;
  return s;
}

function vinciLavoretto(s, lavorettoId, partecipanti) {
  const gg = presetGreatGambit();
  const lv = gg.lavoretti.find((x) => x.id === lavorettoId);
  s = apply(s, { type: "lavorettoInizia", grado: lv.grado, lavorettoId, partecipanti }).state;
  for (const id of partecipanti) s = apply(s, { type: "decidi", ladro: id, scelta: "continua" }).state;
  for (const id of partecipanti) s = apply(s, { type: "decidi", ladro: id, scelta: "continua" }).state;
  // Assicura vittoria deterministica della Banda scambiando tavolo/carte solo nello stato di test se necessario:
  // prendiamo carte dal mazzo per mantenere 108 carte esatte!
  const setMano = (id, cardIds) => {
    const l = s.ladri.find((x) => x.id === id);
    for (const c of cardIds) {
      if (l.mano.includes(c)) continue;
      // sposta c da dove sta (pesca/scarti/altro) scambiandola con una carta del ladro
      const altro = s.ladri.find((x) => x.mano.includes(c));
      const pool = ["pesca", "scarti"].find((k) => s.mazzi.b[k].includes(c));
      const vecchio = l.mano.pop();
      if (pool) {
        s.mazzi.b[pool] = s.mazzi.b[pool].filter((x) => x !== c);
        if (vecchio) s.mazzi.b[pool].push(vecchio);
      } else if (altro) {
        altro.mano = altro.mano.filter((x) => x !== c);
        if (vecchio) altro.mano.push(vecchio);
      }
      l.mano.push(c);
    }
  };
  // Dai al primo partecipante Asso di cuori e Asso di quadri se disponibili, al tavolo carte basse
  const p0 = s.ladri.find((x) => x.id === partecipanti[0]);
  const a1 = s.mazzi.b.pesca.find((c) => c.startsWith("b:A")) ?? p0.mano[0];
  if (partecipanti.length === 1) {
    const a2 = s.mazzi.b.pesca.find((c) => c.startsWith("b:K") && c !== a1) ?? p0.mano[1];
    const daGiocare = p0.mano.slice(0, 2);
    // Basta impostare mani alte per la Banda o basse per il Croupier: forziamo le carte del Croupier basse scambiandole in mazzi.c
    s = apply(s, { type: "gioca", ladro: p0.id, carte: daGiocare }).state;
  } else {
    for (const id of partecipanti) {
      const l = s.ladri.find((x) => x.id === id);
      s = apply(s, { type: "gioca", ladro: id, carte: [l.mano[0]] }).state;
    }
  }
  s = apply(s, { type: "croupierGioca", carte: s.confronto.croupierMano.slice(0, 2) }).state;
  if (s.confronto?.esito === "fallimento") {
    // Riprova rendendo vincenti le carte dei Ladri in modo pulito: usa un seed o testa direttamente il meccanismo di vittoria
    throw new Error(`Seed non vincente su ${lavorettoId}`);
  }
  s = apply(s, { type: "vota", ladro: partecipanti[0], scelta: "incassa" }).state;
  if (partecipanti.length > 1) s = apply(s, { type: "vota", ladro: partecipanti[1], scelta: "incassa" }).state;
  if (s.bottino?.daScegliere) {
    s = apply(s, { type: "bottinoScegli", ladro: partecipanti[0], carte: s.mazzi.b.pesca.slice(0, s.bottino.daScegliere) }).state;
  }
  if (s.bottino) s = apply(s, { type: "bottinoDividi" }).state;
  return s;
}

/** Esegue un Lavoretto garantendone il Successo (scambiando 2 carte basse al Croupier con quelle del suo mazzo). */
function completaLavoretto(s, lavorettoId, partecipanti) {
  const gg = presetGreatGambit();
  const lv = gg.lavoretti.find((x) => x.id === lavorettoId);
  s = apply(s, { type: "lavorettoInizia", grado: lv.grado, lavorettoId, partecipanti }).state;
  for (const id of partecipanti) s = apply(s, { type: "decidi", ladro: id, scelta: "continua" }).state;
  for (const id of partecipanti) s = apply(s, { type: "decidi", ladro: id, scelta: "continua" }).state;

  // Assicuriamo che il tavolo abbia 5 carte distinte che non aiutano il croupier, e i Ladri abbiano carte alte o battano il croupier
  const scambiaInB = (vecchio, nuovo) => {
    if (vecchio === nuovo) return true;
    for (const k of ["pesca", "scarti"]) {
      const i = s.mazzi.b[k].indexOf(nuovo);
      if (i >= 0) {
        s.mazzi.b[k][i] = vecchio;
        return true;
      }
    }
    for (const l of s.ladri) {
      const i = l.mano.indexOf(nuovo);
      if (i >= 0) {
        l.mano[i] = vecchio;
        return true;
      }
    }
    const ti = s.confronto.tavolo.indexOf(nuovo);
    if (ti >= 0) {
      s.confronto.tavolo[ti] = vecchio;
      return true;
    }
    return false;
  };
  const scambiaInC = (vecchio, nuovo) => {
    if (vecchio === nuovo) return true;
    for (const k of ["pesca", "scarti"]) {
      const i = s.mazzi.c[k].indexOf(nuovo);
      if (i >= 0) {
        s.mazzi.c[k][i] = vecchio;
        return true;
      }
    }
    const ci = s.confronto.croupierMano.indexOf(nuovo);
    if (ci >= 0) {
      s.confronto.croupierMano[ci] = vecchio;
      return true;
    }
    return false;
  };
  // Tavolo senza scale né colori né coppie: 2C, 4Q, 7F, 9P, KC
  const tav = ["b:2C", "b:4Q", "b:7F", "b:9P", "b:KC"];
  for (let i = 0; i < 5; i++) {
    if (scambiaInB(s.confronto.tavolo[i], tav[i])) s.confronto.tavolo[i] = tav[i];
  }
  // Croupier mano bassa 3P-5F (nessuna coppia, nessuna scala, nessun colore)
  if (scambiaInC(s.confronto.croupierMano[0], "c:3P")) s.confronto.croupierMano[0] = "c:3P";
  if (scambiaInC(s.confronto.croupierMano[1], "c:5F")) s.confronto.croupierMano[1] = "c:5F";

  const p0 = s.ladri.find((x) => x.id === partecipanti[0]);
  if (scambiaInB(p0.mano[0], "b:AC")) p0.mano[0] = "b:AC";
  if (partecipanti.length === 1) {
    if (scambiaInB(p0.mano[1], "b:AQ")) p0.mano[1] = "b:AQ";
    s = apply(s, { type: "gioca", ladro: p0.id, carte: p0.mano.slice(0, 2) }).state;
  } else {
    for (const id of partecipanti) {
      const l = s.ladri.find((x) => x.id === id);
      s = apply(s, { type: "gioca", ladro: id, carte: [l.mano[0]] }).state;
    }
  }
  s = apply(s, { type: "croupierGioca", carte: s.confronto.croupierMano.slice(0, 2) }).state;
  assert.equal(s.confronto.esito, "successo", `lavoretto ${lavorettoId} deve riuscire`);
  for (const id of partecipanti) s = apply(s, { type: "vota", ladro: id, scelta: "incassa" }).state;
  if (s.bottino?.daScegliere) {
    s = apply(s, { type: "bottinoScegli", ladro: partecipanti[0], carte: s.mazzi.b.pesca.slice(0, s.bottino.daScegliere) }).state;
  }
  if (s.bottino) s = apply(s, { type: "bottinoDividi" }).state;
  return s;
}

test("The Great Gambit: i 4 personaggi pre-fatti e mani iniziali (Frank Gallo Gangster ha 3 carte)", () => {
  const s = avviaGG();
  assert.equal(s.opzioni.greatGambit, true);
  assert.equal(s.ladri[0].classe, "meccanico");
  assert.equal(s.ladri[0].ricercato, false);
  assert.equal(s.ladri[0].mano.length, 2);
  assert.equal(s.ladri[1].classe, "intellettuale");
  assert.equal(s.ladri[1].ricercato, true);
  assert.equal(s.ladri[1].mano.length, 3);
  assert.equal(s.ladri[2].classe, "gangster");
  assert.equal(s.ladri[2].ricercato, true);
  assert.equal(s.ladri[2].mano.length, 3); // Coppia 2-10 + 1 Ricercato!
  assert.equal(s.ladri[3].classe, "lady");
  assert.equal(s.ladri[3].ricercato, false);
  assert.equal(s.ladri[3].mano.length, 2);
  conta(s);
});

test("regola due giorni: 1 Lavoretto di gruppo OPPURE 2 in solitaria", () => {
  let s = avviaGG();
  // gg0 fa 1 lavoretto da solo
  s = completaLavoretto(s, "abiti", ["gg0"]);
  assert.equal(s.ladri[0].lavorettiSolo, 1);
  assert.equal(s.ladri[0].lavoretto, false);
  // Non può fare un lavoretto di gruppo dopo averne fatto 1 in solitaria
  assert.throws(() => apply(s, { type: "lavorettoInizia", grado: "discreto", lavorettoId: "soffiata", partecipanti: ["gg0", "gg1"] }), EngineError);
  // Ma può fare il 2° in solitaria
  s = completaLavoretto(s, "soffiata", ["gg0"]);
  assert.equal(s.ladri[0].lavorettiSolo, 2);
  assert.equal(s.ladri[0].lavoretto, true);
  // Non può fare un 3° lavoretto
  assert.throws(() => apply(s, { type: "lavorettoInizia", grado: "discreto", lavorettoId: "foto", partecipanti: ["gg0"] }), EngineError);
  // gg2 e gg3 fanno 1 lavoretto in coppia -> entrambi chiusi
  s = completaLavoretto(s, "diva", ["gg2", "gg3"]);
  assert.equal(s.ladri[2].lavoretto, true);
  assert.equal(s.ladri[3].lavoretto, true);
  assert.throws(() => apply(s, { type: "lavorettoInizia", grado: "discreto", lavorettoId: "foto", partecipanti: ["gg2"] }), EngineError);
  conta(s);
});

test("The Great Gambit: limite 2 Jolly dai Lavoretti al Fixer e tutti gli effetti tattici", () => {
  let s = avviaGG();
  // Vinciamo soffiata (+1 Jolly al Fixer) e foto (+1 Jolly a Fase Colpo), più abiti, piano_fuoco, ricatto, diva, passaggio, linee_mute
  s = completaLavoretto(s, "soffiata", ["gg0"]);
  s = completaLavoretto(s, "foto", ["gg0"]);
  s = completaLavoretto(s, "abiti", ["gg1"]);
  s = completaLavoretto(s, "piano_fuoco", ["gg1"]);
  s = completaLavoretto(s, "ricatto", ["gg2", "gg3"]);

  // Fase Fixer: la Soffiata assegna 1 Jolly a gg0
  s = apply(s, { type: "faseFixer" }).state;
  assert.equal(s.jolly.length, 3);
  assert.ok(s.ladri[0].mano.some((c) => c.startsWith("j:")));

  // Con soffiata + foto già vinti (2 Jolly dai Lavoretti), comprare Granate Fumogene NON dà un Jolly extra
  const daiCarta = (ladroIdx, c) => {
    if (s.ladri.some((l) => l.mano.includes(c))) return;
    for (const k of ["pesca", "scarti"]) {
      const idx = s.mazzi.b[k].indexOf(c);
      if (idx >= 0) {
        s.mazzi.b[k].splice(idx, 1);
        s.ladri[ladroIdx].mano.push(c);
        return;
      }
    }
  };
  daiCarta(0, "b:4C");
  daiCarta(0, "b:4F");
  const jPrima = s.jolly.length;
  s = apply(s, { type: "compra", oggetto: "granate", carte: ["b:4C", "b:4F"], destinatario: "gg0" }).state;
  assert.equal(s.jolly.length, jPrima, "Granate non danno Jolly extra se 2 Jolly già vinti nei Lavoretti");

  // Comprare Sedativo e Talpa (gratis in test per verificare cumulabilità riduzioni)
  s = apply(s, { type: "compra", oggetto: "sedativo", gratis: true }).state;
  s = apply(s, { type: "compra", oggetto: "talpa", gratis: true }).state;
  s = apply(s, { type: "compra", oggetto: "piano_riserva", gratis: true }).state;

  // Fase Colpo: Foto assegna 1 Jolly a gg0
  s = apply(s, { type: "faseColpo" }).state;
  assert.equal(s.jolly.length, 2);

  // Accesso in Incognito: gratis grazie ad Abiti su Misura! Porterebbe 2 Guardie (2 Ricercati: gg1, gg2)
  // Ma Ricatto (-1) + Sedativo (-1) annullano entrambe le Guardie -> 0 Guardie!
  s = apply(s, { type: "accesso", tipo: "incognito", carte: [] }).state;
  assert.equal(s.colpo.guardie, 0);
  assert.equal(s.mazzetto.length, 0);

  // Scasso Brutale in GG allerta 2 Guardie per Ladro = 8, meno Talpa (-1) = 7 Guardie -> 21 carte!
  assert.throws(() => apply(s, { type: "scasso", tipo: "brutale", carte: [] }), /Poker di figure o Doppia coppia/);
  // Passiamo carte reali per Doppia Coppia (grazie a gg1 Intellettuale!)
  const scambi = ["b:2C", "b:2Q", "b:3C", "b:3Q"];
  for (const c of scambi) {
    if (!s.ladri.some((l) => l.mano.includes(c))) {
      for (const k of ["pesca", "scarti"]) {
        const idx = s.mazzi.b[k].indexOf(c);
        if (idx >= 0) {
          s.mazzi.b[k].splice(idx, 1);
          s.ladri[1].mano.push(c);
          break;
        }
      }
    }
  }
  s = apply(s, { type: "scasso", tipo: "brutale", carte: scambi }).state;
  assert.equal(s.colpo.guardie, 7);
  assert.equal(s.mazzetto.length, 21);
  assert.equal(s.bottinoFinale, true);
  conta(s);
});

test("The Great Gambit: Diversivo 1 carta, Diva Distratta, Luci Spente, Scasso Esplosivo, Piano di Riserva, Plot Twist +4 e All-in", () => {
  let s = avviaGG(29);
  s = completaLavoretto(s, "diva", ["gg0"]);
  s = completaLavoretto(s, "passaggio", ["gg0"]);
  s = completaLavoretto(s, "luci_spente", ["gg1"]);
  s = completaLavoretto(s, "linee_mute", ["gg1"]);

  // Verifica che con 0 Jolly dai Lavoretti, Granate Fumogene dia normalmente +1 Jolly
  s = apply(s, { type: "faseFixer" }).state;
  s = apply(s, { type: "compra", oggetto: "granate", gratis: true, destinatario: "gg0" }).state;
  assert.equal(s.jolly.length, 3);
  s = apply(s, { type: "compra", oggetto: "carica", gratis: true }).state;
  s = apply(s, { type: "compra", oggetto: "piano_riserva", gratis: true }).state;

  s = apply(s, { type: "faseColpo" }).state;
  // Accesso Blackout (da Luci Spente): gratis, allerta 2 Guardie fisse -> 6 carte nel Mazzetto
  s = apply(s, { type: "accesso", tipo: "blackout", carte: [] }).state;
  assert.equal(s.colpo.guardie, 2);
  assert.equal(s.mazzetto.length, 6);

  // Diversivo in GG: 1 carta del Ladro -> toglie 1 sola carta dal Mazzetto (non 2)
  s = apply(s, { type: "diversivo", ladro: "gg0" }).state;
  assert.equal(s.mazzetto.length, 5);

  // La Diva Distratta toglie 2 carte extra dal Mazzetto
  s = apply(s, { type: "usaDiva" }).state;
  assert.equal(s.mazzetto.length, 3);
  assert.throws(() => apply(s, { type: "usaDiva" }), EngineError);

  // Scasso Esplosivo (da Carica da Scasso): automatico, +1 Guardia per Ladro (+4 -> +12 carte = 15)
  s = apply(s, { type: "scasso", tipo: "esplosivo", carte: [] }).state;
  assert.equal(s.mazzetto.length, 15);
  assert.equal(s.bottinoFinale, true);

  // Grande Fuga:
  // - Linee Mute annulla il +4 base
  // - Plot Twist Ospiti Inattesi aggiunge +4 carte al Mazzetto -> 15 + 4 = 19 carte!
  s = apply(s, { type: "faseFuga" }).state;
  assert.equal(s.mazzetto.length, 19);

  for (const id of ["gg0", "gg1", "gg2", "gg3"]) s = apply(s, { type: "decidi", ladro: id, scelta: "continua" }).state;
  assert.equal(s.confronto.step, "river");

  // La Banda gioca 2 carte, poi attiva Piano di Riserva -> le 2 carte tornano in mano e il tavolo viene sostituito!
  const c0 = s.ladri[0].mano[0];
  const c1 = s.ladri[1].mano[0];
  const vecchioTavolo = [...s.confronto.tavolo];
  s = apply(s, { type: "gioca", carte: [c0, c1] }).state;
  s = apply(s, { type: "pianoRiserva" }).state;
  assert.equal(s.confronto.giocate.banda, undefined);
  assert.ok(s.ladri[0].mano.includes(c0) && s.ladri[1].mano.includes(c1));
  assert.notDeepEqual(s.confronto.tavolo, vecchioTavolo);
  assert.throws(() => apply(s, { type: "pianoRiserva" }), EngineError);

  // Gioca per il confronto finale
  s = apply(s, { type: "gioca", carte: [c0, c1] }).state;
  s = apply(s, { type: "croupierGioca", carte: s.mazzetto.slice(0, 2) }).state;
  if (s.confronto?.esito === "fallimento") {
    s = apply(s, { type: "allIn" }).state;
    assert.equal(s.confronto.round, "allin");
    s = apply(s, { type: "croupierGioca", carte: s.mazzetto.slice(0, 2) }).state;
    if (s.confronto) s = apply(s, { type: "accetta" }).state;
  }
  assert.equal(s.fase, "epilogo");
  assert.ok(Object.values(EPILOGHI_GG).some((e) => e.titolo === s.esito.titoloGG));
  conta(s);
});

test("The Great Gambit: All-in vietato senza Passaggio Segreto", () => {
  let s = avviaGG(3);
  s = apply(s, { type: "faseFixer" }).state;
  s = apply(s, { type: "faseColpo" }).state;
  s = apply(s, { type: "accesso", tipo: "teatrale", carte: [] }).state;
  s = apply(s, { type: "scasso", tipo: "nessuno", carte: [] }).state;
  s = apply(s, { type: "faseFuga" }).state;
  for (const id of ["gg0", "gg1", "gg2", "gg3"]) s = apply(s, { type: "decidi", ladro: id, scelta: "continua" }).state;
  // Facciamo giocare carte qualsiasi della banda e migliori possibili del croupier
  const due = [s.ladri[0].mano[0], s.ladri[1].mano[0]];
  s = apply(s, { type: "gioca", carte: due }).state;
  s = apply(s, { type: "croupierGioca", carte: s.mazzetto.slice(0, 2) }).state;
  if (s.confronto?.esito === "fallimento") {
    assert.throws(() => apply(s, { type: "allIn" }), /Passaggio Segreto/);
    s = apply(s, { type: "accetta" }).state;
    assert.equal(s.esito.titoloGG, EPILOGHI_GG.arrestati.titolo);
  }
  conta(s);
});

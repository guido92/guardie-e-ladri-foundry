import { test } from "node:test";
import assert from "node:assert/strict";
import { newGame, apply, EngineError } from "../module/game/engine.mjs";
import { presetBase, normalizzaTabelle, formatCosto } from "../module/core/tabelle.mjs";
import { vistaPer } from "../module/game/vista.mjs";

const ladri = [
  { id: "a", nome: "Aldo", classe: "gangster" },
  { id: "b", nome: "Bea", classe: "lady", ricercato: true },
  { id: "c", nome: "Ciro", classe: "intellettuale" },
];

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
  assert.equal(tutte.length, 108, "totale carte");
}

test("normalizzaTabelle e formatCosto applicano fallback sicuri", () => {
  const base = presetBase();
  assert.equal(formatCosto(["poker", "scala"]), "Poker o Scala");
  assert.equal(formatCosto([]), "Nessuna Carta");

  const norm = normalizzaTabelle({
    nome: "  Tavolo Custom  ",
    gradi: { folle: { nome: "Folle", croupier: 99, bottino: { n: 0, scelta: true }, bonus: { n: 4, scelta: false } } },
    lavoretti: [{ nome: "Colpo al Porto", grado: "inesistente", vantaggio: "+1 Jolly", effetto: "jollyFixer" }],
    listino: { grimaldello: { nome: "Grimaldello d'oro", costo: ["coppia"], effetto: "sbloccaScassoTecnico", nascosto: true } },
  });
  assert.equal(norm.nome, "Tavolo Custom");
  assert.equal(norm.gradi.folle.croupier, 10);
  assert.equal(norm.gradi.folle.bottino.n, 1);
  assert.equal(norm.lavoretti[0].grado, "folle");
  assert.equal(norm.listino.grimaldello.costoTesto, "Coppia");
  assert.equal(norm.listino.grimaldello.nascosto, true);
  assert.deepEqual(Object.keys(norm.accessi), Object.keys(base.accessi));
});

test("partita con Gradi personalizzati, Lavoretti personalizzati e Vantaggi", () => {
  const tabelle = normalizzaTabelle({
    ...presetBase(),
    nome: "Campagna Torino",
    gradi: {
      rapido: { nome: "Rapido", croupier: 3, bottino: { n: 5, scelta: false }, bonus: { n: 2, scelta: false }, esempio: "borseggio" },
    },
    lavoretti: [
      { id: "porto", nome: "Magazzino al Porto", grado: "rapido", descrizione: "Svaligia il deposito", vantaggio: "Sblocca Mappa", effetto: "mappaGratis" },
    ],
  });
  let { state: s } = newGame({ ladri, tabelle, seed: 10 });
  s = apply(s, { type: "coppiaGangster", ladro: "a", valore: "8", semi: ["C", "Q"] }).state;
  s = apply(s, { type: "distribuisci" }).state;
  s = apply(s, { type: "lavorettoInizia", grado: "rapido", lavorettoId: "porto", partecipanti: ["a"] }).state;
  s = apply(s, { type: "decidi", ladro: "a", scelta: "continua" }).state;
  s = apply(s, { type: "decidi", ladro: "a", scelta: "continua" }).state;
  assert.equal(s.confronto.croupierMano.length, 3);
  const scambia = (m, vecchio, nuovo) => {
    if (vecchio === nuovo) return true;
    for (const k of ["pesca", "scarti"]) {
      const i = s.mazzi[m][k].indexOf(nuovo);
      if (i >= 0) {
        s.mazzi[m][k][i] = vecchio;
        return true;
      }
    }
    if (m === "b") {
      for (const l of s.ladri) {
        const i = l.mano.indexOf(nuovo);
        if (i >= 0) {
          l.mano[i] = vecchio;
          return true;
        }
      }
    }
    return false;
  };
  const tav = ["b:2C", "b:4Q", "b:7F", "b:9P", "b:KC"];
  for (let i = 0; i < 5; i++) if (scambia("b", s.confronto.tavolo[i], tav[i])) s.confronto.tavolo[i] = tav[i];
  if (scambia("b", s.ladri[0].mano[0], "b:AC")) s.ladri[0].mano[0] = "b:AC";
  if (scambia("b", s.ladri[0].mano[1], "b:AQ")) s.ladri[0].mano[1] = "b:AQ";
  if (scambia("c", s.confronto.croupierMano[0], "c:3F")) s.confronto.croupierMano[0] = "c:3F";
  if (scambia("c", s.confronto.croupierMano[1], "c:5Q")) s.confronto.croupierMano[1] = "c:5Q";
  s = apply(s, { type: "gioca", ladro: "a", carte: ["b:AC", "b:AQ"] }).state;
  s = apply(s, { type: "croupierGioca", carte: ["c:3F", "c:5Q"] }).state;
  assert.equal(s.confronto.esito, "successo");
  s = apply(s, { type: "vota", ladro: "a", scelta: "incassa" }).state;
  assert.ok(s.vantaggi.includes("porto"));
  assert.equal(s.ladri[0].mano.length, 5);
  assert.throws(() => apply(s, { type: "lavorettoInizia", grado: "rapido", lavorettoId: "porto", partecipanti: ["b"] }), EngineError);
  conta(s);
});

test("listino Fixer personalizzato, fixerVisibilita, Accesso e Scasso personalizzati", () => {
  const tab = presetBase();
  tab.listino = {
    chiave: { nome: "Chiave del Caveau", costo: ["coppia"], effetto: "scassoProfessionale", vantaggio: "Apre subito", nascosto: true },
    fuga_segreta: { nome: "Moto truccata", costo: ["coppia"], effetto: "autoFuga", vantaggio: "Scarta guardie", nascosto: false },
  };
  tab.accessi = {
    fogne: { nome: "Fogne", costo: [], guardieTipo: "fisso", guardieVal: 2 },
  };
  tab.scassi = {
    rapido: { nome: "Chiave maestra", costo: [], richiede: "chiave", richiedeEffetto: "scassoProfessionale", guardieTipo: "nessuna", bottinoFinale: true },
  };
  let { state: s } = newGame({ ladri, tabelle: tab, seed: 4 });
  s = apply(s, { type: "coppiaGangster", ladro: "a", valore: "6", semi: ["C", "P"] }).state;
  s = apply(s, { type: "distribuisci" }).state;
  s = apply(s, { type: "faseFixer" }).state;

  // Prima di rivelarla, 'chiave' è nascosta nella vista giocatore
  const vista1 = vistaPer(s, { comandati: ["a"], banda: true });
  assert.equal(vista1.tabelle.listino.chiave, undefined);
  assert.ok(vista1.tabelle.listino.fuga_segreta);

  // Il Croupier la rivela
  s = apply(s, { type: "fixerVisibilita", oggetto: "chiave", nascosto: false }).state;
  const vista2 = vistaPer(s, { comandati: ["a"], banda: true });
  assert.ok(vista2.tabelle.listino.chiave);

  s = apply(s, { type: "compra", oggetto: "chiave", carte: ["b:6C", "b:6P"] }).state;
  s = apply(s, { type: "faseColpo" }).state;
  s = apply(s, { type: "accesso", tipo: "fogne", carte: [] }).state;
  assert.equal(s.colpo.guardie, 2);
  assert.equal(s.mazzetto.length, 6);
  s = apply(s, { type: "scasso", tipo: "rapido", carte: [] }).state;
  assert.equal(s.bottinoFinale, true);
  assert.equal(s.colpo.guardie, 2);
  conta(s);
});

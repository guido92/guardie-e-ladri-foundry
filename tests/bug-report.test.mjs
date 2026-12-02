import test from "node:test";
import assert from "node:assert/strict";
import {
  BUG_REPORT_EMAIL,
  BUG_REPORT_ENDPOINT,
  costruisciMailto,
  formattaMarkdownReport,
  raccogliDiagnostica,
} from "../module/core/bug-report.mjs";

const STATO_CON_CARTE = {
  fase: "lavoretti",
  opzioni: { semi: true, fixerElimina: true, allIn: true, greatGambit: true },
  tabelle: { preset: "great-gambit", nome: "The Great Gambit" },
  ladri: [
    { id: "a", nome: "Gino", classe: "gangster", ricercato: true, mano: ["b:7F", "b:7P", "b:AC"] },
    { id: "b", nome: "Lola", classe: "lady", ricercato: false, mano: ["b:KC", "j:1"] },
  ],
  mazzi: { b: { pesca: ["b:2C", "b:3Q"], scarti: ["b:9P"] }, c: { pesca: ["c:AF"], scarti: [] } },
  jolly: ["j:2"],
  eliminate: ["b:QP", "b:QF"],
  colpo: { guardie: 2 },
  mazzetto: ["c:5C", "c:8F", "c:JP"],
  confronto: {
    tipo: "lavoretto",
    step: "river",
    round: 1,
    tavolo: ["b:TC", "b:JC", "b:QC", "b:4F", "b:5Q"],
    croupierMano: ["c:AC", "c:KQ"],
    giocate: { a: ["b:7F", "b:7P"] },
  },
  bottino: {
    modo: "scegli",
    rimaste: ["b:9C", "b:6P"],
  },
};

test("raccogliDiagnostica non espone alcuna Carta segreta", () => {
  const diag = raccogliDiagnostica({
    st: STATO_CON_CARTE,
    systemVersion: "0.3.0",
    foundryVersion: "14.371",
    ruolo: "Giocatore",
    utente: "Alessandro",
    moduloGG: true,
    ultimoErrore: "Test error",
  });
  const dumped = JSON.stringify(diag);
  assert.doesNotMatch(dumped, /[bcj]:(?:[2-9TJQKA][CQFP]|[1-4])/);
  assert.equal(diag["Versione sistema"], "0.3.0");
  assert.equal(diag["Fase"], "lavoretti");
  assert.equal(diag["Modalita Brutale"], true);
  assert.equal(diag["Carte eliminate"], 2);
  assert.equal(diag["Mazzo Banda (pesca/scarti)"], "2/1");
  assert.equal(diag["Ladri al tavolo"], "gangster(R), lady");
});

test("formattaMarkdownReport produce frontmatter Brain valido e wikilink", () => {
  const diag = raccogliDiagnostica({ st: STATO_CON_CARTE, systemVersion: "0.3.0", utente: "Alessandro" });
  const md = formattaMarkdownReport({
    autore: "Alessandro",
    categoria: "regolamento",
    gravita: "fastidioso",
    titolo: "Verifica Bottino nel Rilancio",
    descrizione: "Nel rilancio succede X invece di Y.",
    atteso: "Dovrebbe pescare dal Mazzo della Banda.",
    passi: "1. Inizia Lavoretto\n2. Rilancia",
    diagnostica: diag,
  });
  assert.match(md, /^---\ntipo: bug-report\n/);
  assert.match(md, /progetto: "\[\[Guardie e Ladri Foundry\]\]"/);
  assert.match(md, /categoria: regolamento/);
  assert.match(md, /# \[Bug GL\] Verifica Bottino nel Rilancio/);
  assert.match(md, /## Diagnostica automatica/);
  assert.doesNotMatch(md, /b:7F|c:AC|b:9C/);
});

test("costruisciMailto punta a info@latavernadiguido.it e rispetta il limite lunghezza", () => {
  assert.equal(BUG_REPORT_EMAIL, "info@latavernadiguido.it");
  assert.match(BUG_REPORT_ENDPOINT, /^https:\/\/gl-bug\.gridottihome\.it/);
  const url = costruisciMailto({
    autore: "Tester",
    categoria: "bug",
    titolo: "Prova lunga",
    descrizione: "x".repeat(4000),
  });
  assert.ok(url.startsWith("mailto:info@latavernadiguido.it?subject="));
  const body = decodeURIComponent(url.split("&body=")[1]);
  assert.ok(body.length < 2000);
  assert.match(body, /report troncato per limite URL email/);
});

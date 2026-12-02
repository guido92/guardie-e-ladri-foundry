/**
 * Tabelle personalizzabili del Croupier (Grado di Rischio, Lavoretti, Listino del Fixer,
 * Accesso e Scasso) e calcolo puro di costi e Guardie Allertate.
 */
import { COMBINAZIONI } from "./carte.mjs";
import { GRADI } from "./regole.mjs";

export const EFFETTI_LAVORETTO = {
  "": "Nessuno (solo narrativo)",
  ingressoIncognitoGratis: "Ingresso in Incognito senza costo in Carte",
  jollyFixer: "Ottieni 1 Jolly al termine dei Lavoretti (al Fixer)",
  diversivoExtra2: "Nel Diversivo il Croupier scarta 2 Carte extra",
  sbloccaAllIn: "Sblocca l'All-in opzionale nella Grande Fuga",
  jollyColpo: "Ottieni 1 Jolly all'inizio del Grande Colpo",
  mappaGratis: "Ottieni la Mappa dello Stabile (non serve comprarla dal Fixer)",
  riduciGuardia: "La Banda può ignorare 1 Guardia Allertata nel Grande Colpo",
  noRinforziFuga: "Il Croupier non aggiunge Carte al Mazzetto all'inizio della Fuga",
  accessoBlackout: "Sblocca l'Accesso Blackout (automatico, allerta 2 Guardie)",
};

export const EFFETTI_FIXER = {
  "": "Nessuno (solo narrativo)",
  jolly: "Assegna 1 Jolly alla Banda",
  ingressoSecondarioGratis: "Ingresso Secondario gratuito (+ eventuale Jolly)",
  sbloccaScassoTecnico: "Permette lo Scasso Tecnico",
  sbloccaIngressoSecondario: "Permette l'Ingresso Secondario",
  annullaRicercato: "Annulla lo status di Ricercato per tutta la Banda",
  riduciGuardieAccesso: "Meno Guardie Allertate all'Accesso (Incognito gratis)",
  riduciGuardia: "Annulla l'allerta di 1 Guardia durante il Grande Colpo",
  pianoRiserva: "Nella Fuga rimescola le 5 Carte sul tavolo e ne rivela altre 5 (1 volta)",
  scassoEsplosivo: "Permette lo Scasso Esplosivo automatico (con allerta)",
  scassoProfessionale: "Permette lo Scasso Professionale automatico (senza allerta)",
  autoFuga: "Nella Fuga il Croupier scarta 1 Carta per Ladro dal Mazzetto",
};

export const TIPI_GUARDIE = {
  nessuna: "Nessuna Guardia",
  perRicercato: "1 Guardia per ogni Ricercato",
  perLadro: "1 Guardia per ogni Ladro",
  duePerLadro: "2 Guardie per ogni Ladro",
  fisso: "Numero fisso di Guardie",
};

const clone = (x) => JSON.parse(JSON.stringify(x));

const slug = (s, fallback = "voce") =>
  String(s ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "") || fallback;

export function formatCosto(tipi) {
  const validi = (Array.isArray(tipi) ? tipi : []).filter((t) => COMBINAZIONI[t]);
  return validi.length ? validi.map((t) => COMBINAZIONI[t].nome).join(" o ") : "Nessuna Carta";
}

/** Preset ufficiale del manuale base di Guardie & Ladri. */
export function presetBase() {
  return {
    id: "base",
    nome: "Regolamento Base",
    descrizione: "Tabelle ufficiali del manuale di Guardie & Ladri.",
    gradi: clone(GRADI),
    lavoretti: [],
    listino: {
      fumogeni: {
        nome: "Fumogeni",
        descrizione: "",
        costo: ["coppia"],
        costoTesto: "1 Coppia",
        jolly: true,
        effetto: "ingressoSecondarioGratis",
        vantaggio: "1 Jolly; Ingresso Secondario senza Carte",
        nascosto: false,
      },
      attrezzi: {
        nome: "Attrezzi da Scasso",
        descrizione: "",
        costo: ["coppiaFigure"],
        costoTesto: "1 Coppia di figure",
        jolly: true,
        effetto: "sbloccaScassoTecnico",
        vantaggio: "1 Jolly; permette lo Scasso Tecnico",
        nascosto: false,
      },
      mappa: {
        nome: "Mappa dello stabile",
        descrizione: "",
        costo: ["tris"],
        costoTesto: "1 Tris",
        jolly: false,
        effetto: "sbloccaIngressoSecondario",
        vantaggio: "Permette l'Ingresso Secondario",
        nascosto: false,
      },
      documenti: {
        nome: "Documenti falsi",
        descrizione: "",
        costo: ["trisFigure"],
        costoTesto: "1 Tris di figure",
        jolly: false,
        effetto: "annullaRicercato",
        vantaggio: "Annulla lo status di Ricercato per tutta la Banda",
        nascosto: false,
      },
      personale: {
        nome: "Personale corrotto",
        descrizione: "",
        costo: ["full", "colore"],
        costoTesto: "1 Full o 5 Carte dello stesso colore",
        jolly: false,
        effetto: "riduciGuardieAccesso",
        vantaggio: "Meno Guardie Allertate all'Accesso",
        nascosto: false,
      },
      combinazione: {
        nome: "Combinazione",
        descrizione: "",
        costo: ["poker", "scala"],
        costoTesto: "1 Poker o una Scala",
        jolly: false,
        effetto: "scassoProfessionale",
        vantaggio: "Permette lo Scasso Professionale (successo automatico)",
        nascosto: false,
      },
      auto: {
        nome: "Auto da corsa",
        descrizione: "",
        costo: ["poker", "scala"],
        costoTesto: "1 Poker o una Scala",
        jolly: false,
        effetto: "autoFuga",
        vantaggio: "Nella Fuga il Croupier scarta 1 Carta per Ladro dal Mazzetto delle Guardie",
        nascosto: false,
      },
    },
    accessi: {
      secondario: {
        nome: "Ingresso Secondario",
        costo: ["tris"],
        costoTesto: "1 Tris (nessuna Carta con i Fumogeni)",
        richiede: "mappa",
        richiedeEffetto: "sbloccaIngressoSecondario",
        gratisCon: ["fumogeni", "ingressoSecondarioGratis"],
        guardieTipo: "nessuna",
        guardieVal: 0,
      },
      incognito: {
        nome: "Ingresso in Incognito",
        costo: ["poker"],
        costoTesto: "1 Poker (nessuna Carta con il Personale corrotto)",
        gratisCon: ["personale", "riduciGuardieAccesso", "ingressoIncognitoGratis"],
        guardieTipo: "perRicercato",
        guardieVal: 0,
        azzeraCon: ["documenti", "annullaRicercato"],
      },
      teatrale: {
        nome: "Ingresso Teatrale",
        costo: [],
        costoTesto: "Nessuna Carta",
        guardieTipo: "perLadro",
        guardieVal: 0,
        dimezzaCon: ["personale", "riduciGuardieAccesso"],
      },
    },
    scassi: {
      professionale: {
        nome: "Professionale",
        costo: [],
        costoTesto: "Nessuna Carta",
        richiede: "combinazione",
        richiedeEffetto: "scassoProfessionale",
        guardieTipo: "nessuna",
        guardieVal: 0,
        bottinoFinale: true,
      },
      tecnico: {
        nome: "Tecnico",
        costo: ["trisFigure"],
        costoTesto: "1 Tris di figure",
        richiede: "attrezzi",
        richiedeEffetto: "sbloccaScassoTecnico",
        guardieTipo: "perRicercato",
        guardieVal: 0,
        dimezzaIntellettuale: true,
        bottinoFinale: true,
      },
      brutale: {
        nome: "Brutale",
        costo: ["pokerFigure"],
        costoIntellettuale: ["pokerFigure", "doppiaCoppia"],
        costoTesto: "1 Poker di figure (Doppia coppia con l'Intellettuale)",
        guardieTipo: "perLadro",
        guardieVal: 0,
        bottinoFinale: true,
      },
      nessuno: {
        nome: "A mani vuote",
        costo: [],
        costoTesto: "—",
        guardieTipo: "perLadro",
        guardieVal: 0,
        bottinoFinale: false,
      },
    },
  };
}

const normCosto = (arr) => (Array.isArray(arr) ? [...new Set(arr.filter((t) => COMBINAZIONI[t]))] : []);
const clampInt = (n, min, max, def) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : def;
};

/** Valida e normalizza un preset di tabelle, completando eventuali campi mancanti dal regolamento base. */
export function normalizzaTabelle(raw) {
  const base = presetBase();
  if (!raw || typeof raw !== "object") return base;

  const gradi = {};
  for (const [k, g] of Object.entries(raw.gradi ?? {})) {
    const key = slug(k, "grado");
    if (!g?.nome) continue;
    gradi[key] = {
      nome: String(g.nome).trim(),
      croupier: clampInt(g.croupier, 1, 10, 2),
      bottino: { n: clampInt(g.bottino?.n, 1, 10, 3), scelta: !!g.bottino?.scelta },
      bonus: { n: clampInt(g.bonus?.n, 0, 10, 2), scelta: !!g.bonus?.scelta },
      esempio: String(g.esempio ?? "").trim(),
    };
  }
  if (!Object.keys(gradi).length) Object.assign(gradi, base.gradi);
  const primoGrado = Object.keys(gradi)[0];

  const lavoretti = [];
  const lavIds = new Set();
  for (const l of Array.isArray(raw.lavoretti) ? raw.lavoretti : []) {
    if (!l?.nome) continue;
    let id = slug(l.id || l.nome, "lavoretto");
    while (lavIds.has(id)) id += "_";
    lavIds.add(id);
    lavoretti.push({
      id,
      nome: String(l.nome).trim(),
      grado: gradi[l.grado] ? l.grado : primoGrado,
      descrizione: String(l.descrizione ?? "").trim(),
      vantaggio: String(l.vantaggio ?? "").trim(),
      effetto: EFFETTI_LAVORETTO[l.effetto] ? l.effetto : "",
    });
  }

  const listino = {};
  for (const [k, v] of Object.entries(raw.listino ?? {})) {
    const key = slug(k, "articolo");
    if (!v?.nome) continue;
    const costo = normCosto(v.costo);
    listino[key] = {
      nome: String(v.nome).trim(),
      descrizione: String(v.descrizione ?? "").trim(),
      costo,
      costoTesto: String(v.costoTesto ?? "").trim() || formatCosto(costo),
      jolly: !!(v.jolly || v.effetto === "jolly"),
      jollyCapLavoretti: v.jollyCapLavoretti ? clampInt(v.jollyCapLavoretti, 1, 4, 2) : null,
      effetto: EFFETTI_FIXER[v.effetto] ? v.effetto : "",
      vantaggio: String(v.vantaggio ?? "").trim(),
      nascosto: !!v.nascosto,
    };
  }
  if (!Object.keys(listino).length) Object.assign(listino, base.listino);

  const accessi = {};
  for (const [k, v] of Object.entries(raw.accessi ?? {})) {
    const key = slug(k, "accesso");
    if (!v?.nome) continue;
    const costo = normCosto(v.costo);
    accessi[key] = {
      nome: String(v.nome).trim(),
      costo,
      costoTesto: String(v.costoTesto ?? "").trim() || formatCosto(costo),
      richiede: v.richiede ? String(v.richiede) : null,
      richiedeEffetto: v.richiedeEffetto ? String(v.richiedeEffetto) : null,
      gratisCon: Array.isArray(v.gratisCon) ? v.gratisCon.map(String) : [],
      guardieTipo: TIPI_GUARDIE[v.guardieTipo] ? v.guardieTipo : "nessuna",
      guardieVal: clampInt(v.guardieVal, 0, 20, 0),
      dimezzaCon: Array.isArray(v.dimezzaCon) ? v.dimezzaCon.map(String) : [],
      azzeraCon: Array.isArray(v.azzeraCon) ? v.azzeraCon.map(String) : [],
    };
  }
  if (!Object.keys(accessi).length) Object.assign(accessi, base.accessi);

  const scassi = {};
  for (const [k, v] of Object.entries(raw.scassi ?? {})) {
    const key = slug(k, "scasso");
    if (!v?.nome) continue;
    const costo = normCosto(v.costo);
    const costoInt = normCosto(v.costoIntellettuale);
    scassi[key] = {
      nome: String(v.nome).trim(),
      costo,
      costoIntellettuale: costoInt.length ? costoInt : null,
      costoTesto: String(v.costoTesto ?? "").trim() || formatCosto(costo),
      richiede: v.richiede ? String(v.richiede) : null,
      richiedeEffetto: v.richiedeEffetto ? String(v.richiedeEffetto) : null,
      guardieTipo: TIPI_GUARDIE[v.guardieTipo] ? v.guardieTipo : "nessuna",
      guardieVal: clampInt(v.guardieVal, 0, 20, 0),
      dimezzaIntellettuale: !!v.dimezzaIntellettuale,
      bottinoFinale: v.bottinoFinale !== false,
    };
  }
  if (!Object.keys(scassi).length) Object.assign(scassi, base.scassi);

  return {
    id: slug(raw.id || raw.nome, "personale"),
    nome: String(raw.nome ?? "Tabella personale").trim() || "Tabella personale",
    descrizione: String(raw.descrizione ?? "").trim(),
    gradi,
    lavoretti,
    listino,
    accessi,
    scassi,
  };
}

/** Raccoglie tutti gli id e gli effetti attivi da acquisti e vantaggi tattici. */
export function beneficiAttivi(tabelle, acquisti = [], vantaggi = []) {
  const set = new Set([...acquisti, ...vantaggi]);
  const listino = tabelle?.listino ?? presetBase().listino;
  for (const k of acquisti) {
    const eff = listino[k]?.effetto;
    if (eff) set.add(eff);
  }
  for (const l of tabelle?.lavoretti ?? []) {
    if (vantaggi.includes(l.id) && l.effetto) set.add(l.effetto);
  }
  return set;
}

export function soddisfaRequisito(voce, tabelle, acquisti = [], vantaggi = []) {
  if (!voce?.richiede && !voce?.richiedeEffetto) return true;
  const attivi = beneficiAttivi(tabelle, acquisti, vantaggi);
  if (voce.richiede && attivi.has(voce.richiede)) return true;
  const effs = Array.isArray(voce.richiedeEffetto) ? voce.richiedeEffetto : voce.richiedeEffetto ? [voce.richiedeEffetto] : [];
  if (effs.some((e) => attivi.has(e))) return true;
  return false;
}

export function costoAccessoDaTabelle(tabelle, tipo, acquisti = [], vantaggi = []) {
  const voce = (tabelle?.accessi ?? presetBase().accessi)[tipo];
  if (!voce) return [];
  const attivi = beneficiAttivi(tabelle, acquisti, vantaggi);
  if (voce.gratisCon?.some((g) => attivi.has(g))) return [];
  return voce.costo ?? [];
}

function calcolaGuardieBase(voce, { nLadri, nRicercati }) {
  switch (voce.guardieTipo) {
    case "perRicercato":
      return nRicercati;
    case "perLadro":
      return nLadri;
    case "duePerLadro":
      return nLadri * 2;
    case "fisso":
      return voce.guardieVal ?? 0;
    default:
      return 0;
  }
}

export function guardieAccessoDaTabelle(tabelle, tipo, { nLadri, nRicercati, acquisti = [], vantaggi = [] }) {
  const voce = (tabelle?.accessi ?? presetBase().accessi)[tipo];
  if (!voce) return 0;
  const attivi = beneficiAttivi(tabelle, acquisti, vantaggi);
  if (voce.azzeraCon?.some((a) => attivi.has(a))) return 0;
  let g = calcolaGuardieBase(voce, { nLadri, nRicercati });
  if (voce.dimezzaCon?.some((d) => attivi.has(d))) g = Math.floor(g / 2);
  return g;
}

export function costoScassoDaTabelle(tabelle, tipo, { intellettuale = false } = {}) {
  const voce = (tabelle?.scassi ?? presetBase().scassi)[tipo];
  if (!voce) return [];
  if (intellettuale && voce.costoIntellettuale?.length) return voce.costoIntellettuale;
  return voce.costo ?? [];
}

export function guardieScassoDaTabelle(tabelle, tipo, { nLadri, nRicercati, intellettuale = false }) {
  const voce = (tabelle?.scassi ?? presetBase().scassi)[tipo];
  if (!voce) return 0;
  let g = calcolaGuardieBase(voce, { nLadri, nRicercati });
  if (intellettuale && voce.dimezzaIntellettuale) g = Math.floor(g / 2);
  return g;
}

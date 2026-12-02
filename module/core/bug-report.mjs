/**
 * Raccolta diagnostica sicura (zero carte segrete) e formattazione Brain / email per i Bug Report.
 */

export const BUG_REPORT_ENDPOINT = "https://gl-bug.gridottihome.it/api/report";
export const BUG_REPORT_WEB_URL = "https://gl-bug.gridottihome.it/";
export const BUG_REPORT_EMAIL = "info@latavernadiguido.it";

export const CATEGORIE_BUG = [
  ["bug", "Bug tecnico / blocco"],
  ["regolamento", "Regolamento / discrepanza manuale"],
  ["ui", "Interfaccia / visibilità / testi"],
  ["great-gambit", "Modulo The Great Gambit"],
  ["suggerimento", "Suggerimento / miglioria"],
];

export const GRAVITA_BUG = [
  ["fastidioso", "Fastidioso (aggirabile)"],
  ["bloccante", "Bloccante (ferma la partita)"],
  ["minore", "Minore / estetico"],
];

/**
 * Raccoglie solo metadati tecnici e contatori pubblici dello stato (MAI valori di Carte o Bottino).
 */
export function raccogliDiagnostica({
  st = null,
  systemVersion = "0.3.0",
  foundryVersion = "",
  ruolo = "Giocatore",
  utente = "",
  moduloGG = false,
  userAgent = "",
  ultimoErrore = "",
} = {}) {
  const out = {
    "Versione sistema": String(systemVersion || "0.3.0"),
    ...(foundryVersion ? { "Foundry VTT": String(foundryVersion) } : {}),
    Ruolo: String(ruolo || "Giocatore"),
    ...(utente ? { "Utente Foundry": String(utente).slice(0, 60) } : {}),
    "Modulo Great Gambit": Boolean(moduloGG),
    "Partita attiva": Boolean(st),
  };

  if (st) {
    out["Fase"] = String(st.fase ?? "—");
    out["Preset tabelle"] = st.tabelle?.nome ?? (st.opzioni?.greatGambit ? "The Great Gambit" : "Regolamento Base");
    out["Modalita Brutale"] = Boolean(st.opzioni?.fixerElimina);
    out["Regola Semi"] = Boolean(st.opzioni?.semi);
    out["All-in abilitato"] = st.opzioni?.allIn !== false;
    out["Ladri al tavolo"] = (st.ladri ?? []).map((l) => `${l.classe}${l.ricercato ? "(R)" : ""}`).join(", ") || "0";
    out["Mazzo Banda (pesca/scarti)"] = `${st.mazzi?.b?.pesca?.length ?? 0}/${st.mazzi?.b?.scarti?.length ?? 0}`;
    out["Mazzo Croupier (pesca/scarti)"] = `${st.mazzi?.c?.pesca?.length ?? 0}/${st.mazzi?.c?.scarti?.length ?? 0}`;
    out["Jolly Croupier"] = st.jolly?.length ?? 0;
    out["Carte eliminate"] = st.eliminate?.length ?? 0;
    out["Guardie Allertate"] = st.colpo?.guardie ?? 0;
    out["Mazzetto Guardie"] = st.mazzetto?.length ?? 0;
    if (st.confronto) {
      out["Confronto"] = `${st.confronto.tipo} · step=${st.confronto.step} · round=${st.confronto.round}`;
      out["Carte sul tavolo"] = st.confronto.tavolo?.length ?? 0;
    }
    if (st.bottino) {
      out["Bottino attivo"] = `${st.bottino.modo ?? "—"} (${st.bottino.rimaste?.length ?? 0} rimaste)`;
    }
  }

  if (ultimoErrore) out["Ultimo errore JS"] = String(ultimoErrore).replace(/\s+/g, " ").trim().slice(0, 220);
  if (userAgent) out["Client"] = String(userAgent).replace(/\s+/g, " ").trim().slice(0, 140);
  return out;
}

/** Formatta una nota Markdown pronta per il Brain (`00_Inbox/`). */
export function formattaMarkdownReport({
  autore = "",
  categoria = "bug",
  gravita = "fastidioso",
  titolo = "",
  descrizione = "",
  atteso = "",
  passi = "",
  diagnostica = {},
} = {}) {
  const oggi = new Date().toISOString().slice(0, 10);
  const fonte = String(autore || "Anonimo").trim();
  const ver = diagnostica?.["Versione sistema"] ?? "0.3.0";
  const righe = [
    "---",
    "tipo: bug-report",
    `creato: ${oggi}`,
    `fonte: ${JSON.stringify(fonte)}`,
    'progetto: "[[Guardie e Ladri Foundry]]"',
    `categoria: ${categoria}`,
    `gravita: ${gravita}`,
    `versione: ${JSON.stringify(String(ver))}`,
    "stato: da-verificare",
    "tags: [bug-report, guardie-e-ladri]",
    "---",
    "",
    `# [Bug GL] ${(titolo || "Segnalazione senza titolo").trim()}`,
    "",
    `**Progetto:** [[Guardie e Ladri Foundry]] · **Segnalato da:** ${fonte} · **Categoria:** \`${categoria}\` · **Gravità:** \`${gravita}\``,
    "",
    "## Descrizione",
    "",
    (descrizione || "—").trim(),
    "",
  ];
  if (atteso?.trim()) righe.push("## Comportamento atteso / riferimento manuale", "", atteso.trim(), "");
  if (passi?.trim()) righe.push("## Passi per riprodurre", "", passi.trim(), "");
  const entries = Object.entries(diagnostica ?? {});
  if (entries.length) {
    righe.push("## Diagnostica automatica", "", "| Campo | Valore |", "|---|---|");
    for (const [k, v] of entries) righe.push(`| ${k} | \`${String(v).replace(/\|/g, "/")}\` |`);
    righe.push("");
  }
  return righe.join("\n");
}

/** Costruisce il link `mailto:` precompilato verso `info@latavernadiguido.it`. */
export function costruisciMailto(dati = {}, email = BUG_REPORT_EMAIL) {
  const cat = dati.categoria ?? "bug";
  const titolo = (dati.titolo || "Segnalazione da Foundry").trim();
  const subject = `[Guardie & Ladri] [${cat}] ${titolo}`.slice(0, 140);
  let body = formattaMarkdownReport(dati);
  if (body.length > 1750) {
    body = `${body.slice(0, 1650)}\n\n[… report troncato per limite URL email: usa «Scarica .md» se vuoi allegarlo intero]`;
  }
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

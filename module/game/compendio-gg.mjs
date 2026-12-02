/**
 * Gestione del Compendio opzionale e dei 4 personaggi pre-fatti per "The Great Gambit".
 * I compendi di mondo vengono creati/mostrati solo quando la spunta del modulo è attiva.
 */
import { ritratto } from "../data/arte.mjs";
import { EPILOGHI_GG, INFO_GG, PERSONAGGI_GG, presetGreatGambit } from "../data/great-gambit.mjs";

export const PACK_PG = "gl-great-gambit-personaggi";
export const PACK_AVV = "gl-great-gambit-avventura";
export const COLL_PG = `world.${PACK_PG}`;
export const COLL_AVV = `world.${PACK_AVV}`;

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function compClass() {
  return foundry.documents?.collections?.CompendiumCollection ?? globalThis.CompendiumCollection;
}

function vociAvventura() {
  const gg = presetGreatGambit();
  const lavHTML =
    `<p><strong>Due giorni di preparazione:</strong> ogni Ladro può partecipare a <em>un solo Lavoretto di gruppo</em> oppure a <em>due in solitaria</em>.</p><ul>` +
    gg.lavoretti
      .map(
        (l) =>
          `<li><strong>${esc(l.nome)}</strong> (${esc(gg.gradi[l.grado]?.nome ?? l.grado)}): ${esc(l.descrizione)}<br/><em>Vantaggio Tattico:</em> ${esc(l.vantaggio)}</li>`,
      )
      .join("") +
    `</ul>`;
  const fixHTML =
    `<p>${esc(INFO_GG.fixer.intro)}</p><ul>` +
    Object.values(gg.listino)
      .map((v) => `<li><strong>${esc(v.nome)}</strong> (${esc(v.costoTesto)}): ${esc(v.descrizione)}. <em>${esc(v.vantaggio)}</em></li>`)
      .join("") +
    `</ul>`;
  const colpoHTML =
    `<p>${esc(INFO_GG.segreto)}</p><h3>Accesso</h3><ul>` +
    Object.values(gg.accessi).map((a) => `<li><strong>${esc(a.nome)}</strong> — Costo: ${esc(a.costoTesto)}</li>`).join("") +
    `</ul><h3>Scasso</h3><ul>` +
    Object.values(gg.scassi).map((s) => `<li><strong>${esc(s.nome)}</strong> — Costo: ${esc(s.costoTesto)}</li>`).join("") +
    `</ul><h3>${esc(INFO_GG.plotTwist.titolo)}</h3><p>${esc(INFO_GG.plotTwist.testo)}</p>`;
  const epiHTML = Object.values(EPILOGHI_GG)
    .map((e) => `<h3>${esc(e.titolo)}</h3><p>${esc(e.testo)}</p>`)
    .join("");

  return [
    {
      name: "1. Introduzione e Segreto (Croupier)",
      content: `<p>${esc(INFO_GG.introduzione)}</p><p><strong>Il Contesto:</strong> ${esc(INFO_GG.contesto)}</p><p><strong>L'Obiettivo:</strong> ${esc(INFO_GG.obiettivo)}</p><p><strong>Il Segreto (solo Croupier):</strong> ${esc(INFO_GG.segreto)}</p>`,
    },
    { name: "2. Fase 1 — I Lavoretti", content: lavHTML },
    { name: `3. Il Fixer — ${INFO_GG.fixer.nome}`, content: fixHTML },
    { name: "4. Fase 2 & 3 — Grande Colpo, Plot Twist e Fuga", content: colpoHTML },
    { name: "5. Epiloghi", content: epiHTML },
  ];
}

/**
 * Crea o aggiorna la visibilità dei compendi di mondo di The Great Gambit in base alla spunta.
 * Idempotente: non duplica né cancella i documenti esistenti.
 */
export async function sincronizzaCompendioGreatGambit(attivo) {
  if (!game.user?.isGM || !game.packs) return;
  const CC = compClass();
  let packPg = game.packs.get(COLL_PG);
  let packAvv = game.packs.get(COLL_AVV);

  if (attivo) {
    if (!packPg && CC?.createCompendium) {
      packPg = await CC.createCompendium({
        name: PACK_PG,
        label: "The Great Gambit — Personaggi Pre-fatti",
        type: "Actor",
      });
    }
    if (packPg) {
      await packPg.configure({
        locked: false,
        ownership: { PLAYER: "OBSERVER", TRUSTED: "OBSERVER", ASSISTANT: "OWNER", GAMEMASTER: "OWNER" },
      }).catch(() => {});
      const idx = await packPg.getIndex();
      const presenti = new Set(idx.map((e) => e.name));
      for (const pg of PERSONAGGI_GG) {
        if (presenti.has(pg.name)) continue;
        await Actor.create(
          {
            name: pg.name,
            type: "ladro",
            img: ritratto(pg.classe),
            system: {
              classe: pg.classe,
              ricercato: pg.ricercato,
              aspetto: pg.aspetto,
              perche: pg.perche,
              bottino: pg.bottino,
              motivo: pg.motivo,
            },
          },
          { pack: packPg.collection },
        );
      }
    }

    if (!packAvv && CC?.createCompendium) {
      packAvv = await CC.createCompendium({
        name: PACK_AVV,
        label: "The Great Gambit — Avventura (Croupier)",
        type: "JournalEntry",
      });
    }
    if (packAvv) {
      await packAvv.configure({
        locked: false,
        ownership: { PLAYER: "NONE", TRUSTED: "NONE", ASSISTANT: "OWNER", GAMEMASTER: "OWNER" },
      }).catch(() => {});
      const idx = await packAvv.getIndex();
      const presenti = new Set(idx.map((e) => e.name));
      for (const j of vociAvventura()) {
        if (presenti.has(j.name)) continue;
        await JournalEntry.create(
          {
            name: j.name,
            pages: [{ name: j.name, type: "text", text: { content: j.content } }],
          },
          { pack: packAvv.collection },
        );
      }
    }
  } else {
    for (const pack of [packPg, packAvv].filter(Boolean)) {
      await pack.configure({
        ownership: { PLAYER: "NONE", TRUSTED: "NONE", ASSISTANT: "OWNER", GAMEMASTER: "OWNER" },
      }).catch(() => {});
    }
  }
  ui.compendium?.render();
}

/** Importa nel mondo i 4 personaggi pre-fatti di The Great Gambit se non già presenti. */
export async function importaPersonaggiGreatGambit() {
  if (!game.user?.isGM) return ui.notifications.warn("Solo il Croupier può importare i personaggi pre-fatti.");
  let creati = 0;
  for (const pg of PERSONAGGI_GG) {
    if (game.actors.some((a) => a.type === "ladro" && a.name === pg.name)) continue;
    await Actor.create({
      name: pg.name,
      type: "ladro",
      img: ritratto(pg.classe),
      system: {
        classe: pg.classe,
        ricercato: pg.ricercato,
        aspetto: pg.aspetto,
        perche: pg.perche,
        bottino: pg.bottino,
        motivo: pg.motivo,
      },
    });
    creati++;
  }
  ui.notifications.info(
    creati
      ? `Creati ${creati} personaggi pre-fatti di The Great Gambit.`
      : "I 4 personaggi pre-fatti di The Great Gambit sono già presenti nel mondo.",
  );
  return creati;
}

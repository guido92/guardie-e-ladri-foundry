/**
 * Dialogo Bug Report integrato in Foundry VTT (ApplicationV2).
 * Invia direttamente nel Brain (/app/brain/00_Inbox via HTTPS), oppure via Email / Markdown.
 */
import {
  BUG_REPORT_EMAIL,
  BUG_REPORT_ENDPOINT,
  BUG_REPORT_WEB_URL,
  CATEGORIE_BUG,
  GRAVITA_BUG,
  costruisciMailto,
  formattaMarkdownReport,
  raccogliDiagnostica,
} from "../core/bug-report.mjs";
import { GLGame, SYSTEM_ID } from "../game/gl-game.mjs";

const { ApplicationV2 } = foundry.applications.api;
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));

export class GLBugReport extends ApplicationV2 {
  static instance = null;
  static ultimoErrore = "";

  static DEFAULT_OPTIONS = {
    id: "guardie-e-ladri-bug-report",
    classes: ["guardie-e-ladri", "gl-bug-report"],
    window: { title: "Guardie & Ladri — Segnala bug o feedback", icon: "fa-solid fa-bug", resizable: true },
    position: { width: 640, height: 700 },
    actions: {
      cmd: GLBugReport.#onCmd,
    },
  };

  inviando = false;
  esito = null; // { ok, testo }

  static registraErrore(err) {
    if (!err) return;
    const msg = err?.message ?? String(err);
    GLBugReport.ultimoErrore = `${msg}`.slice(0, 220);
  }

  static open() {
    GLBugReport.instance ??= new GLBugReport();
    GLBugReport.instance.esito = null;
    GLBugReport.instance.render({ force: true });
    return GLBugReport.instance;
  }

  async close(options) {
    GLBugReport.instance = null;
    return super.close(options);
  }

  #diagnostica() {
    return raccogliDiagnostica({
      st: GLGame.state,
      systemVersion: game.system?.version ?? "0.3.0",
      foundryVersion: game.version ?? "",
      ruolo: game.user?.isGM ? "Croupier (GM)" : "Giocatore",
      utente: game.user?.name ?? "",
      moduloGG: !!game.settings?.get?.(SYSTEM_ID, "moduloGreatGambit"),
      userAgent: navigator.userAgent,
      ultimoErrore: GLBugReport.ultimoErrore,
    });
  }

  #leggiForm() {
    const q = (n) => this.element?.querySelector(`[name="${n}"]`);
    const includiDiag = !!q("includiDiag")?.checked;
    return {
      autore: (q("autore")?.value ?? game.user?.name ?? "").trim(),
      categoria: q("categoria")?.value ?? "bug",
      gravita: q("gravita")?.value ?? "fastidioso",
      titolo: (q("titolo")?.value ?? "").trim(),
      descrizione: (q("descrizione")?.value ?? "").trim(),
      atteso: (q("atteso")?.value ?? "").trim(),
      passi: (q("passi")?.value ?? "").trim(),
      origine: "foundry",
      diagnostica: includiDiag ? this.#diagnostica() : {},
    };
  }

  async _renderHTML() {
    const diag = this.#diagnostica();
    const diagRighe = Object.entries(diag)
      .map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td><code>${esc(v)}</code></td></tr>`)
      .join("");
    const catOpt = CATEGORIE_BUG.map(([k, lbl]) => `<option value="${k}">${esc(lbl)}</option>`).join("");
    const gravOpt = GRAVITA_BUG.map(([k, lbl]) => `<option value="${k}">${esc(lbl)}</option>`).join("");
    const esitoHTML = this.esito
      ? `<div class="gl-bug-status ${this.esito.ok ? "is-ok" : "is-err"}">${esc(this.esito.testo)}</div>`
      : "";

    const div = document.createElement("div");
    div.className = "gl-bug-body";
    div.innerHTML = `
      <p class="gl-hint">Invia una segnalazione direttamente nel secondo cervello di Michael (<code>00_Inbox/</code>) oppure prepara un'email per <strong>${esc(BUG_REPORT_EMAIL)}</strong> o scarica il file Markdown. Nessuna Carta privata o coperta viene mai inclusa.</p>
      ${esitoHTML}
      <div class="gl-bug-grid2">
        <label>Chi segnala <input type="text" name="autore" value="${esc(game.user?.name ?? "")}" placeholder="Nome (es. Alessandro)"/></label>
        <label>Categoria <select name="categoria">${catOpt}</select></label>
      </div>
      <div class="gl-bug-grid2">
        <label>Gravità <select name="gravita">${gravOpt}</select></label>
        <label>Titolo breve * <input type="text" name="titolo" placeholder="es. Nel Fixer il pulsante..."/></label>
      </div>
      <label>Cosa è successo? * <textarea name="descrizione" rows="4" placeholder="Descrivi cosa stavi facendo e cosa hai visto."></textarea></label>
      <label>Comportamento atteso (o pagina del manuale) <textarea name="atteso" rows="2" placeholder="Cosa doveva succedere secondo il manuale o le tue aspettative?"></textarea></label>
      <label>Passi per riprodurlo <textarea name="passi" rows="2" placeholder="1) Fase... 2) Clic su... 3) Risultato..."></textarea></label>
      <label class="gl-check"><input type="checkbox" name="includiDiag" checked/> Includi rilevamento automatico dello stato (solo contatori e metadati, zero Carte segrete)</label>
      <details class="gl-bug-diag">
        <summary>Anteprima rilevamento automatico (${Object.keys(diag).length} campi)</summary>
        <table><tbody>${diagRighe}</tbody></table>
      </details>
      <div class="gl-row gl-bug-actions">
        <button type="button" class="gl-primary" data-action="cmd" data-cmd="inviaBrain" ${this.inviando ? "disabled" : ""}><i class="fa-solid fa-paper-plane"></i> ${this.inviando ? "Invio in corso…" : "Invia nel Brain"}</button>
        <button type="button" data-action="cmd" data-cmd="inviaEmail"><i class="fa-solid fa-envelope"></i> Email (${esc(BUG_REPORT_EMAIL)})</button>
        <button type="button" data-action="cmd" data-cmd="copiaMd"><i class="fa-solid fa-copy"></i> Copia .md</button>
        <button type="button" data-action="cmd" data-cmd="scaricaMd"><i class="fa-solid fa-download"></i> Scarica .md</button>
      </div>
      <p class="gl-hint">Pagina web esterna (se sei fuori da Foundry): <a href="${BUG_REPORT_WEB_URL}" target="_blank" rel="noopener">${BUG_REPORT_WEB_URL}</a></p>
    `;
    return div;
  }

  _replaceHTML(result, content) {
    const valori = new Map();
    for (const el of content.querySelectorAll("input[name], select[name], textarea[name]")) {
      valori.set(el.name, el.type === "checkbox" ? el.checked : el.value);
    }
    content.replaceChildren(result);
    for (const el of content.querySelectorAll("input[name], select[name], textarea[name]")) {
      if (!valori.has(el.name)) continue;
      if (el.type === "checkbox") el.checked = valori.get(el.name);
      else el.value = valori.get(el.name);
    }
  }

  static async #onCmd(event, target) {
    const cmd = target.dataset.cmd;
    const dati = this.#leggiForm();

    if (cmd === "inviaBrain") {
      if (dati.titolo.length < 3 || dati.descrizione.length < 5) {
        this.esito = { ok: false, testo: "Inserisci almeno un titolo breve (min 3 caratteri) e cosa è successo (min 5 caratteri)." };
        return this.render();
      }
      this.inviando = true;
      this.esito = null;
      this.render();
      try {
        const res = await fetch(BUG_REPORT_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(dati),
        });
        const json = await res.json().catch(() => ({}));
        if (!res.ok || !json.ok) throw new Error(json.error || `HTTP ${res.status}`);
        this.esito = { ok: true, testo: `Segnalazione salvata nel Brain di Michael (${json.file}). Grazie!` };
        ui.notifications?.info("Bug report inviato nel Brain!");
      } catch (err) {
        GLBugReport.registraErrore(err);
        this.esito = {
          ok: false,
          testo: `Invio al server non riuscito (${err.message}). Usa il pulsante Email o Scarica .md qui sotto.`,
        };
      } finally {
        this.inviando = false;
        this.render();
      }
      return;
    }

    if (cmd === "inviaEmail") {
      const url = costruisciMailto(dati);
      window.open(url, "_blank");
      return;
    }

    const md = formattaMarkdownReport(dati);
    if (cmd === "copiaMd") {
      await navigator.clipboard?.writeText?.(md);
      this.esito = { ok: true, testo: "Report Markdown (formato Brain) copiato negli appunti." };
      return this.render();
    }

    if (cmd === "scaricaMd") {
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `bug-gl-${new Date().toISOString().slice(0, 10)}.md`;
      a.click();
      this.esito = { ok: true, testo: "File Markdown scaricato." };
      return this.render();
    }
  }
}

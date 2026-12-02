/**
 * Editor delle Tabelle personali del Croupier (ApplicationV2, solo GM).
 * Salva i preset nell'impostazione di mondo `tabellePersonali`.
 */
import { COMBINAZIONI } from "../core/carte.mjs";
import { EFFETTI_FIXER, EFFETTI_LAVORETTO, TIPI_GUARDIE, normalizzaTabelle, presetBase } from "../core/tabelle.mjs";
import { presetGreatGambit } from "../data/great-gambit.mjs";
import { SYSTEM_ID } from "../game/gl-game.mjs";

const { ApplicationV2 } = foundry.applications.api;
const esc = (s) => foundry.utils.escapeHTML(String(s ?? ""));
const clone = (x) => JSON.parse(JSON.stringify(x));

const SCHEDE = [
  ["lavoretti", "Lavoretti"],
  ["gradi", "Grado di Rischio"],
  ["listino", "Listino del Fixer"],
  ["colpo", "Accesso e Scasso"],
];

export class GLTabelleEditor extends ApplicationV2 {
  static instance = null;

  static DEFAULT_OPTIONS = {
    id: "guardie-e-ladri-tabelle",
    classes: ["guardie-e-ladri", "gl-tabelle-editor"],
    window: { title: "Guardie & Ladri — Tabelle personali del Croupier", icon: "fa-solid fa-table-list", resizable: true },
    position: { width: 980, height: 740 },
    actions: {
      tab: GLTabelleEditor.#onTab,
      cmd: GLTabelleEditor.#onCmd,
    },
  };

  scheda = "lavoretti";
  bozza = null;
  selezionatoId = null;

  static open(presetId = null) {
    if (!game.user.isGM) return ui.notifications.warn("Solo il Croupier può modificare le tabelle.");
    GLTabelleEditor.instance ??= new GLTabelleEditor();
    const app = GLTabelleEditor.instance;
    const lista = GLTabelleEditor.elenco();
    if (presetId && lista.some((p) => p.id === presetId)) {
      app.selezionatoId = presetId;
      app.bozza = clone(lista.find((p) => p.id === presetId));
    } else if (!app.bozza) {
      if (lista.length) {
        app.selezionatoId = lista[0].id;
        app.bozza = clone(lista[0]);
      } else {
        app.nuovaBozza(presetBase(), "Tabella personale");
      }
    }
    app.render({ force: true });
    return app;
  }

  static elenco() {
    return (game.settings.get(SYSTEM_ID, "tabellePersonali") ?? []).map(normalizzaTabelle);
  }

  nuovaBozza(modello, nome) {
    const p = clone(modello);
    const esistenti = new Set(GLTabelleEditor.elenco().map((x) => x.id));
    let id = `pers_${Date.now().toString(36)}`;
    while (esistenti.has(id)) id += "x";
    p.id = id;
    p.nome = nome;
    this.selezionatoId = null;
    this.bozza = normalizzaTabelle(p);
  }

  async close(options) {
    GLTabelleEditor.instance = null;
    return super.close(options);
  }

  #leggiCampiDalDOM() {
    if (!this.element || !this.bozza) return;
    const val = (sel) => this.element.querySelector(sel)?.value;
    const chk = (sel) => !!this.element.querySelector(sel)?.checked;
    const nome = val('input[name="preset-nome"]');
    if (nome !== undefined) this.bozza.nome = nome;
    const desc = val('input[name="preset-desc"]');
    if (desc !== undefined) this.bozza.descrizione = desc;

    if (this.scheda === "lavoretti") {
      this.bozza.lavoretti = this.bozza.lavoretti.map((l, i) => ({
        ...l,
        nome: val(`[name="lav-nome-${i}"]`) ?? l.nome,
        grado: val(`[name="lav-grado-${i}"]`) ?? l.grado,
        descrizione: val(`[name="lav-desc-${i}"]`) ?? l.descrizione,
        vantaggio: val(`[name="lav-vant-${i}"]`) ?? l.vantaggio,
        effetto: val(`[name="lav-eff-${i}"]`) ?? l.effetto,
      }));
    } else if (this.scheda === "gradi") {
      for (const k of Object.keys(this.bozza.gradi)) {
        const g = this.bozza.gradi[k];
        this.bozza.gradi[k] = {
          nome: val(`[name="grd-nome-${k}"]`) ?? g.nome,
          croupier: Number(val(`[name="grd-cr-${k}"]`) ?? g.croupier),
          bottino: {
            n: Number(val(`[name="grd-bot-${k}"]`) ?? g.bottino.n),
            scelta: this.element.querySelector(`[name="grd-bot-s-${k}"]`) ? chk(`[name="grd-bot-s-${k}"]`) : g.bottino.scelta,
          },
          bonus: {
            n: Number(val(`[name="grd-bon-${k}"]`) ?? g.bonus.n),
            scelta: this.element.querySelector(`[name="grd-bon-s-${k}"]`) ? chk(`[name="grd-bon-s-${k}"]`) : g.bonus.scelta,
          },
          esempio: val(`[name="grd-es-${k}"]`) ?? g.esempio,
        };
      }
    } else if (this.scheda === "listino") {
      for (const k of Object.keys(this.bozza.listino)) {
        const v = this.bozza.listino[k];
        const c1 = val(`[name="fix-c1-${k}"]`);
        const c2 = val(`[name="fix-c2-${k}"]`);
        const costo = [c1, c2].filter((x) => x && COMBINAZIONI[x]);
        this.bozza.listino[k] = {
          ...v,
          nome: val(`[name="fix-nome-${k}"]`) ?? v.nome,
          descrizione: val(`[name="fix-desc-${k}"]`) ?? v.descrizione,
          costo: c1 !== undefined ? costo : v.costo,
          costoTesto: "",
          jolly: this.element.querySelector(`[name="fix-jolly-${k}"]`) ? chk(`[name="fix-jolly-${k}"]`) : v.jolly,
          effetto: val(`[name="fix-eff-${k}"]`) ?? v.effetto,
          vantaggio: val(`[name="fix-vant-${k}"]`) ?? v.vantaggio,
          nascosto: this.element.querySelector(`[name="fix-nasc-${k}"]`) ? chk(`[name="fix-nasc-${k}"]`) : v.nascosto,
        };
      }
    } else if (this.scheda === "colpo") {
      for (const k of Object.keys(this.bozza.accessi)) {
        const v = this.bozza.accessi[k];
        const c1 = val(`[name="acc-c1-${k}"]`);
        const req = val(`[name="acc-req-${k}"]`);
        const reqCambiato = req !== undefined && req !== (v.richiede ?? "");
        this.bozza.accessi[k] = {
          ...v,
          nome: val(`[name="acc-nome-${k}"]`) ?? v.nome,
          costo: c1 !== undefined ? (c1 ? [c1] : []) : v.costo,
          costoTesto: "",
          richiede: req !== undefined ? (req || null) : v.richiede,
          richiedeEffetto: reqCambiato ? null : v.richiedeEffetto,
          guardieTipo: val(`[name="acc-gt-${k}"]`) ?? v.guardieTipo,
          guardieVal: Number(val(`[name="acc-gv-${k}"]`) ?? v.guardieVal ?? 0),
        };
      }
      for (const k of Object.keys(this.bozza.scassi)) {
        const v = this.bozza.scassi[k];
        const c1 = val(`[name="sca-c1-${k}"]`);
        const ci = val(`[name="sca-ci-${k}"]`);
        const req = val(`[name="sca-req-${k}"]`);
        const reqCambiato = req !== undefined && req !== (v.richiede ?? "");
        this.bozza.scassi[k] = {
          ...v,
          nome: val(`[name="sca-nome-${k}"]`) ?? v.nome,
          costo: c1 !== undefined ? (c1 ? [c1] : []) : v.costo,
          costoIntellettuale: ci !== undefined ? (ci ? [c1, ci].filter(Boolean) : null) : v.costoIntellettuale,
          costoTesto: "",
          richiede: req !== undefined ? (req || null) : v.richiede,
          richiedeEffetto: reqCambiato ? null : v.richiedeEffetto,
          guardieTipo: val(`[name="sca-gt-${k}"]`) ?? v.guardieTipo,
          guardieVal: Number(val(`[name="sca-gv-${k}"]`) ?? v.guardieVal ?? 0),
          dimezzaIntellettuale: this.element.querySelector(`[name="sca-di-${k}"]`) ? chk(`[name="sca-di-${k}"]`) : v.dimezzaIntellettuale,
          bottinoFinale: this.element.querySelector(`[name="sca-bf-${k}"]`) ? chk(`[name="sca-bf-${k}"]`) : v.bottinoFinale,
        };
      }
    }
  }

  async _renderHTML() {
    const div = document.createElement("div");
    div.className = "gl-te-root";
    const lista = GLTabelleEditor.elenco();
    const b = this.bozza ?? presetBase();
    const elencoHTML = lista.length
      ? lista
          .map(
            (p) => `<div class="gl-te-item ${p.id === this.selezionatoId ? "is-active" : ""}">
              <a data-action="cmd" data-cmd="carica" data-id="${esc(p.id)}"><strong>${esc(p.nome)}</strong><div class="gl-hint">${p.lavoretti.length} lavoretti · ${Object.keys(p.listino).length} Fixer</div></a>
            </div>`,
          )
          .join("")
      : `<p class="gl-hint">Nessuna tabella salvata.</p>`;

    const tabs = SCHEDE.map(
      ([k, t]) => `<button type="button" data-action="tab" data-tab="${k}" class="${k === this.scheda ? "is-active" : ""}">${t}</button>`,
    ).join("");

    div.innerHTML = `
      <aside class="gl-te-side">
        <h3 class="gl-h3">Preset salvati</h3>
        <div class="gl-te-list">${elencoHTML}</div>
        <div class="gl-col">
          <button type="button" data-action="cmd" data-cmd="nuovoBase"><i class="fa-solid fa-plus"></i> Nuovo da Base</button>
          <button type="button" data-action="cmd" data-cmd="nuovoGG"><i class="fa-solid fa-dice"></i> Nuovo da Great Gambit</button>
          <button type="button" data-action="cmd" data-cmd="duplica"><i class="fa-solid fa-copy"></i> Duplica attuale</button>
          ${this.selezionatoId ? `<button type="button" class="gl-danger" data-action="cmd" data-cmd="elimina"><i class="fa-solid fa-trash"></i> Elimina salvato</button>` : ""}
          <button type="button" data-action="cmd" data-cmd="esporta"><i class="fa-solid fa-file-export"></i> Esporta JSON</button>
          <button type="button" data-action="cmd" data-cmd="importa"><i class="fa-solid fa-file-import"></i> Importa JSON</button>
        </div>
      </aside>
      <section class="gl-te-main">
        <div class="gl-row">
          <input type="text" name="preset-nome" value="${esc(b.nome)}" placeholder="Nome della tabella"/>
          <input type="text" name="preset-desc" value="${esc(b.descrizione)}" placeholder="Descrizione breve (facoltativa)"/>
          <button type="button" class="gl-primary" data-action="cmd" data-cmd="salva"><i class="fa-solid fa-floppy-disk"></i> Salva preset</button>
        </div>
        <nav class="gl-te-tabs">${tabs}</nav>
        <div class="gl-te-body">${this.#renderScheda(b)}</div>
      </section>`;
    return div;
  }

  #optCombo(val, vuoto = "Nessuna Carta") {
    return `<option value="">${vuoto}</option>` + Object.entries(COMBINAZIONI).map(([k, v]) => `<option value="${k}" ${k === val ? "selected" : ""}>${esc(v.nome)}</option>`).join("");
  }

  #renderScheda(b) {
    if (this.scheda === "lavoretti") {
      const gradiOpt = (sel) => Object.entries(b.gradi).map(([k, g]) => `<option value="${esc(k)}" ${k === sel ? "selected" : ""}>${esc(g.nome)}</option>`).join("");
      const effOpt = (sel) => Object.entries(EFFETTI_LAVORETTO).map(([k, t]) => `<option value="${esc(k)}" ${k === sel ? "selected" : ""}>${esc(t)}</option>`).join("");
      const rows = b.lavoretti
        .map(
          (l, i) => `<tr>
            <td><input type="text" name="lav-nome-${i}" value="${esc(l.nome)}"/></td>
            <td><select name="lav-grado-${i}">${gradiOpt(l.grado)}</select></td>
            <td><input type="text" name="lav-desc-${i}" value="${esc(l.descrizione)}"/></td>
            <td><input type="text" name="lav-vant-${i}" value="${esc(l.vantaggio)}"/></td>
            <td><select name="lav-eff-${i}">${effOpt(l.effetto)}</select></td>
            <td><button type="button" class="gl-danger" data-action="cmd" data-cmd="delLav" data-idx="${i}"><i class="fa-solid fa-xmark"></i></button></td>
          </tr>`,
        )
        .join("");
      return `<p class="gl-hint">Crea i Lavoretti della tua avventura: in Fase 1 potrai sceglierli rapidamente con Grado, descrizione e Vantaggio tattico.</p>
        <table class="gl-listino"><thead><tr><th>Nome</th><th>Grado</th><th>Descrizione</th><th>Vantaggio tattico</th><th>Effetto automatico</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        <div class="gl-row"><button type="button" data-action="cmd" data-cmd="addLav"><i class="fa-solid fa-plus"></i> Aggiungi Lavoretto</button></div>`;
    }

    if (this.scheda === "gradi") {
      const canDel = Object.keys(b.gradi).length > 1;
      const rows = Object.entries(b.gradi)
        .map(
          ([k, g]) => `<tr>
            <td><input type="text" name="grd-nome-${k}" value="${esc(g.nome)}"/></td>
            <td><input type="number" min="1" max="10" name="grd-cr-${k}" value="${g.croupier}"/></td>
            <td><input type="number" min="1" max="10" name="grd-bot-${k}" value="${g.bottino.n}"/> <label class="gl-check"><input type="checkbox" name="grd-bot-s-${k}" ${g.bottino.scelta ? "checked" : ""}/> a scelta</label></td>
            <td><input type="number" min="0" max="10" name="grd-bon-${k}" value="${g.bonus.n}"/> <label class="gl-check"><input type="checkbox" name="grd-bon-s-${k}" ${g.bonus.scelta ? "checked" : ""}/> a scelta</label></td>
            <td><input type="text" name="grd-es-${k}" value="${esc(g.esempio)}"/></td>
            <td>${canDel ? `<button type="button" class="gl-danger" data-action="cmd" data-cmd="delGrado" data-key="${esc(k)}"><i class="fa-solid fa-xmark"></i></button>` : ""}</td>
          </tr>`,
        )
        .join("");
      return `<p class="gl-hint">Personalizza i Gradi di Rischio della tua campagna (Carte pescate dal Croupier, Bottino e Bonus Rilancio).</p>
        <table class="gl-listino"><thead><tr><th>Nome</th><th>Croupier</th><th>Bottino</th><th>Bonus Rilancio</th><th>Esempio</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        <div class="gl-row"><button type="button" data-action="cmd" data-cmd="addGrado"><i class="fa-solid fa-plus"></i> Aggiungi Grado</button></div>`;
    }

    if (this.scheda === "listino") {
      const canDel = Object.keys(b.listino).length > 1;
      const effOpt = (sel) => Object.entries(EFFETTI_FIXER).map(([k, t]) => `<option value="${esc(k)}" ${k === sel ? "selected" : ""}>${esc(t)}</option>`).join("");
      const rows = Object.entries(b.listino)
        .map(
          ([k, v]) => `<tr>
            <td><input type="text" name="fix-nome-${k}" value="${esc(v.nome)}"/></td>
            <td><input type="text" name="fix-desc-${k}" value="${esc(v.descrizione ?? "")}"/></td>
            <td><select name="fix-c1-${k}">${this.#optCombo(v.costo?.[0] ?? "")}</select><select name="fix-c2-${k}">${this.#optCombo(v.costo?.[1] ?? "", "— opzionale —")}</select></td>
            <td><label class="gl-check"><input type="checkbox" name="fix-jolly-${k}" ${v.jolly ? "checked" : ""}/> +Jolly</label></td>
            <td><select name="fix-eff-${k}">${effOpt(v.effetto)}</select></td>
            <td><input type="text" name="fix-vant-${k}" value="${esc(v.vantaggio)}"/></td>
            <td><label class="gl-check"><input type="checkbox" name="fix-nasc-${k}" ${v.nascosto ? "checked" : ""}/> Nascosto</label></td>
            <td>${canDel ? `<button type="button" class="gl-danger" data-action="cmd" data-cmd="delFixer" data-key="${esc(k)}"><i class="fa-solid fa-xmark"></i></button>` : ""}</td>
          </tr>`,
        )
        .join("");
      return `<p class="gl-hint">Personalizza il listino del Fixer. Gli articoli marcati «Nascosto» restano segreti ai giocatori finché non li riveli al Tavolo.</p>
        <table class="gl-listino"><thead><tr><th>Articolo</th><th>Descrizione</th><th>Costo</th><th>Jolly</th><th>Effetto</th><th>Vantaggio</th><th>Segreto</th><th></th></tr></thead><tbody>${rows}</tbody></table>
        <div class="gl-row"><button type="button" data-action="cmd" data-cmd="addFixer"><i class="fa-solid fa-plus"></i> Aggiungi Articolo</button></div>`;
    }

    const reqOpt = (sel) =>
      `<option value="">Nessuno</option>` +
      Object.entries(b.listino).map(([k, v]) => `<option value="${esc(k)}" ${k === sel ? "selected" : ""}>Fixer: ${esc(v.nome)}</option>`).join("") +
      b.lavoretti.map((l) => `<option value="${esc(l.id)}" ${l.id === sel ? "selected" : ""}>Lavoretto: ${esc(l.nome)}</option>`).join("");
    const gtOpt = (sel) => Object.entries(TIPI_GUARDIE).map(([k, t]) => `<option value="${k}" ${k === sel ? "selected" : ""}>${esc(t)}</option>`).join("");

    const accRows = Object.entries(b.accessi)
      .map(
        ([k, v]) => `<tr>
          <td><input type="text" name="acc-nome-${k}" value="${esc(v.nome)}"/></td>
          <td><select name="acc-c1-${k}">${this.#optCombo(v.costo?.[0] ?? "")}</select></td>
          <td><select name="acc-req-${k}">${reqOpt(v.richiede ?? "")}</select></td>
          <td><select name="acc-gt-${k}">${gtOpt(v.guardieTipo)}</select> <input type="number" min="0" max="20" name="acc-gv-${k}" value="${v.guardieVal ?? 0}" style="width:52px" title="Solo se Numero fisso"/></td>
          <td>${Object.keys(b.accessi).length > 1 ? `<button type="button" class="gl-danger" data-action="cmd" data-cmd="delAcc" data-key="${esc(k)}"><i class="fa-solid fa-xmark"></i></button>` : ""}</td>
        </tr>`,
      )
      .join("");
    const scaRows = Object.entries(b.scassi)
      .map(
        ([k, v]) => `<tr>
          <td><input type="text" name="sca-nome-${k}" value="${esc(v.nome)}"/></td>
          <td><select name="sca-c1-${k}">${this.#optCombo(v.costo?.[0] ?? "")}</select><select name="sca-ci-${k}">${this.#optCombo(v.costoIntellettuale?.[1] ?? "", "Intellettuale (opt.)")}</select></td>
          <td><select name="sca-req-${k}">${reqOpt(v.richiede ?? "")}</select></td>
          <td><select name="sca-gt-${k}">${gtOpt(v.guardieTipo)}</select> <input type="number" min="0" max="20" name="sca-gv-${k}" value="${v.guardieVal ?? 0}" style="width:52px"/></td>
          <td><label class="gl-check"><input type="checkbox" name="sca-di-${k}" ${v.dimezzaIntellettuale ? "checked" : ""}/> ½ Int.</label> <label class="gl-check"><input type="checkbox" name="sca-bf-${k}" ${v.bottinoFinale !== false ? "checked" : ""}/> Bottino</label></td>
          <td>${Object.keys(b.scassi).length > 1 ? `<button type="button" class="gl-danger" data-action="cmd" data-cmd="delSca" data-key="${esc(k)}"><i class="fa-solid fa-xmark"></i></button>` : ""}</td>
        </tr>`,
      )
      .join("");

    return `<h4>Approcci di Accesso</h4>
      <table class="gl-listino"><thead><tr><th>Nome</th><th>Costo</th><th>Richiede</th><th>Guardie Allertate</th><th></th></tr></thead><tbody>${accRows}</tbody></table>
      <div class="gl-row"><button type="button" data-action="cmd" data-cmd="addAcc"><i class="fa-solid fa-plus"></i> Aggiungi Accesso</button></div>
      <h4>Approcci di Scasso</h4>
      <table class="gl-listino"><thead><tr><th>Nome</th><th>Costo</th><th>Richiede</th><th>Guardie Allertate</th><th>Opzioni</th><th></th></tr></thead><tbody>${scaRows}</tbody></table>
      <div class="gl-row"><button type="button" data-action="cmd" data-cmd="addSca"><i class="fa-solid fa-plus"></i> Aggiungi Scasso</button></div>`;
  }

  _replaceHTML(result, content) {
    content.replaceChildren(result);
  }

  static #onTab(event, target) {
    this.#leggiCampiDalDOM();
    this.scheda = target.dataset.tab;
    this.render();
  }

  static async #onCmd(event, target) {
    this.#leggiCampiDalDOM();
    const d = target.dataset;
    const lista = GLTabelleEditor.elenco();
    switch (d.cmd) {
      case "carica": {
        const p = lista.find((x) => x.id === d.id);
        if (p) {
          this.selezionatoId = p.id;
          this.bozza = clone(p);
        }
        return this.render();
      }
      case "nuovoBase":
        this.nuovaBozza(presetBase(), `Tabella personale ${lista.length + 1}`);
        return this.render();
      case "nuovoGG":
        this.nuovaBozza(presetGreatGambit(), `Variante Great Gambit ${lista.length + 1}`);
        return this.render();
      case "duplica":
        this.nuovaBozza(this.bozza ?? presetBase(), `${this.bozza?.nome ?? "Tabella"} (copia)`);
        return this.render();
      case "salva": {
        const norm = normalizzaTabelle(this.bozza);
        if (this.selezionatoId) norm.id = this.selezionatoId;
        const idx = lista.findIndex((x) => x.id === norm.id);
        if (idx >= 0) lista[idx] = norm;
        else lista.push(norm);
        await game.settings.set(SYSTEM_ID, "tabellePersonali", lista);
        this.selezionatoId = norm.id;
        this.bozza = clone(norm);
        ui.notifications.info(`Tabella "${norm.nome}" salvata.`);
        Hooks.callAll("glStateChanged", null);
        return this.render();
      }
      case "elimina": {
        if (!this.selezionatoId) return;
        const filtrata = lista.filter((x) => x.id !== this.selezionatoId);
        await game.settings.set(SYSTEM_ID, "tabellePersonali", filtrata);
        this.selezionatoId = filtrata[0]?.id ?? null;
        this.bozza = filtrata[0] ? clone(filtrata[0]) : presetBase();
        Hooks.callAll("glStateChanged", null);
        return this.render();
      }
      case "esporta": {
        const json = JSON.stringify(normalizzaTabelle(this.bozza), null, 2);
        await navigator.clipboard?.writeText(json).catch(() => {});
        return foundry.applications.api.DialogV2.prompt({
          window: { title: "Esporta tabella JSON" },
          content: `<p>Copiato negli appunti (se consentito dal browser). Puoi anche copiare il testo qui sotto:</p><textarea rows="10" style="width:100%">${esc(json)}</textarea>`,
        });
      }
      case "importa": {
        const res = await foundry.applications.api.DialogV2.prompt({
          window: { title: "Importa tabella JSON" },
          content: `<p>Incolla il JSON di una tabella esportata:</p><textarea name="json" rows="10" style="width:100%"></textarea>`,
          ok: { callback: (ev, btn, dlg) => dlg.element.querySelector('[name="json"]').value },
        });
        if (!res) return;
        try {
          const parsed = JSON.parse(res);
          this.nuovaBozza(parsed, parsed.nome || "Tabella importata");
          return this.render();
        } catch (e) {
          return ui.notifications.error(`JSON non valido: ${e.message}`);
        }
      }
      case "addLav":
        this.bozza.lavoretti.push({ id: `lav_${Date.now().toString(36)}`, nome: "Nuovo Lavoretto", grado: Object.keys(this.bozza.gradi)[0], descrizione: "", vantaggio: "", effetto: "" });
        return this.render();
      case "delLav":
        this.bozza.lavoretti.splice(Number(d.idx), 1);
        return this.render();
      case "addGrado": {
        const k = `g_${Date.now().toString(36)}`;
        this.bozza.gradi[k] = { nome: "Nuovo Grado", croupier: 3, bottino: { n: 3, scelta: false }, bonus: { n: 2, scelta: false }, esempio: "" };
        return this.render();
      }
      case "delGrado":
        if (Object.keys(this.bozza.gradi).length > 1) delete this.bozza.gradi[d.key];
        return this.render();
      case "addFixer": {
        const k = `item_${Date.now().toString(36)}`;
        this.bozza.listino[k] = { nome: "Nuovo articolo", descrizione: "", costo: ["coppia"], costoTesto: "1 Coppia", jolly: false, effetto: "", vantaggio: "", nascosto: false };
        return this.render();
      }
      case "delFixer":
        if (Object.keys(this.bozza.listino).length > 1) delete this.bozza.listino[d.key];
        return this.render();
      case "addAcc": {
        const k = `acc_${Date.now().toString(36)}`;
        this.bozza.accessi[k] = { nome: "Nuovo Accesso", costo: [], costoTesto: "Nessuna Carta", richiede: null, guardieTipo: "perLadro", guardieVal: 0 };
        return this.render();
      }
      case "delAcc":
        if (Object.keys(this.bozza.accessi).length > 1) delete this.bozza.accessi[d.key];
        return this.render();
      case "addSca": {
        const k = `sca_${Date.now().toString(36)}`;
        this.bozza.scassi[k] = { nome: "Nuovo Scasso", costo: ["tris"], costoTesto: "1 Tris", richiede: null, guardieTipo: "perRicercato", guardieVal: 0, dimezzaIntellettuale: false, bottinoFinale: true };
        return this.render();
      }
      case "delSca":
        if (Object.keys(this.bozza.scassi).length > 1) delete this.bozza.scassi[d.key];
        return this.render();
    }
  }
}

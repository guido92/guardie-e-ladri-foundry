/**
 * Dati ufficiali dell'avventura opzionale "The Great Gambit" (Alessandro Buniotto ed Elena Mutti,
 * grafica di Angelica Rainero, illustrazioni di Alessandro Amoruso e Luca Erbetta, Officina Meningi).
 */
import { GRADI } from "../core/regole.mjs";

const clone = (x) => JSON.parse(JSON.stringify(x));

export const INFO_GG = {
  titolo: "The Great Gambit",
  sottotitolo: "New York, 1934 · Il Grand Celestial Casinò",
  autori: "Alessandro Buniotto, Elena Mutti (Boardgames Academy)",
  illustrazioni: "Alessandro Amoruso, Luca Erbetta",
  grafica: "Angelica Rainero",
  editore: "Officina Meningi",
  introduzione:
    "New York, 1934. Il Proibizionismo ha le ore contate ma la sete della città non si è mai placata. Una donna che si fa chiamare Mrs. Sterling vi ha riuniti per un colpo che potrebbe farvi entrare nella leggenda o spedirvi dritti a Sing Sing: svaligiare il caveau di Victor «Iron Fist» Moretti nel Grand Celestial Casinò. Dentro quella cassaforte c'è mezzo milione di dollari. Avete due giorni per pianificare (1 Lavoretto di gruppo oppure 2 in solitaria a testa) e una sola notte per colpire e svanire.",
  contesto:
    "I giocatori sono assoldati da Mrs. Sterling, ex socia del Grand Celestial Casinò tradita da Victor Moretti. La sua è una vendetta personale mascherata da opportunità di guadagno.",
  obiettivo: "Il caveau del Grand Celestial Casinò. La sicurezza è alta, ma non impenetrabile.",
  segreto:
    "Moretti ha ricevuto una soffiata anonima su un possibile furto durante la serata. Non sa chi siano i responsabili, ma ha raddoppiato la vigilanza. Le Guardie saranno più reattive del solito.",
  fixer: {
    nome: "Tommy B.",
    intro:
      "Entrate nel retro del negozio dei pegni. Dietro una scrivania, Tommy B. vi attende: occhiali tondi e mani pulite. Stende un panno di feltro verde: «So perché siete qui. Queste sono le soluzioni che posso offrirvi. I costi non sono negoziabili.»",
  },
  plotTwist: {
    titolo: "Plot Twist: Ospiti Inattesi!",
    testo:
      "Mentre arraffate i soldi, la porta del caveau si apre, ma non sono le Guardie! Entrano tre uomini in impermeabile armati di mitra Thompson: «Moretti vi ringrazia per aver fatto il lavoro sporco. Ora passateci i soldi, e forse vi lasceremo andare.» Il Croupier aggiunge immediatamente 4 Carte extra al Mazzetto delle Guardie.",
  },
};

export const EPILOGHI_GG = {
  fuggiti: {
    titolo: "Le Leggende della Notte",
    testo:
      "Le gomme stridono sull'asfalto bagnato, mentre vi lasciate alle spalle le sirene e gli spari. Siete feriti, esausti, ma ce l'avete fatta! Il peso delle borse piene di soldi è la sensazione più dolce del mondo. Moretti è stato umiliato e voi verrete ricordati come i fantasmi che hanno ripulito il Grand Celestial Casinò.",
  },
  fuggitiManiVuote: {
    titolo: "Fuga Disperata: Liberi ma Dannati",
    testo:
      "Per salvarvi la pelle, gettate le borse piene di soldi in mezzo alla strada. La folla impazzisce, la polizia è costretta a fermarsi per contenere il caos. Siete liberi, ma a mani vuote. Non avete un centesimo, siete ricercati sia dalla polizia che dalla mafia e Mrs. Sterling non perdona…",
  },
  arrestati: {
    titolo: "Le Ombre di Sing Sing",
    testo:
      "Un vicolo cieco. Le luci accecanti dei fari della polizia. Il rumore metallico dei mitra che vengono caricati. È finita. La faccia di Moretti da dietro il cordone di polizia è un misto di rabbia e trionfo. La vostra leggenda finisce prima di iniziare in una cella umida di Sing Sing.",
  },
  penaDura: {
    titolo: "Le Ombre di Sing Sing (All-in fallito)",
    testo:
      "Il tentativo disperato nel dedalo di vicoli non basta: il rumore metallico dei mitra chiude ogni via di scampo. La vostra leggenda finisce prima di iniziare in una cella umida di Sing Sing, dove trascorrerete una lunga, lunghissima pena.",
  },
  pentiti: {
    titolo: "Le Ombre di Sing Sing (Pentiti)",
    testo:
      "Tutti i Ladri si sono consegnati alle forze dell'ordine: finiscono a Sing Sing, ma con uno sconto di pena per aver collaborato.",
  },
};

/** I 4 personaggi pre-fatti di The Great Gambit (pag. 16-19). */
export const PERSONAGGI_GG = [
  {
    name: 'Eleanor Vance detta "Shelly"',
    classe: "meccanico",
    ricercato: false,
    aspetto: "Tuta da officina sporca d'olio motore, bandana rossa tra i capelli e chiave inglese sulla spalla.",
    perche:
      "Ho l'odore dell'olio motore nel sangue, è l'unica cosa che amo. Ma per costruire la mia officina non bastano i sogni. Servono capitali che una vita onesta non ti darà mai. Non disprezzo il lavoro di mio padre. Disprezzo la povertà che lo teneva incatenato alla mediocrità. Questa è la mia scorciatoia per la perfezione.",
    bottino:
      "Aprirò la mia officina, 'Vance Motor Co.', sarà l'unico posto in città dove si forgia la perfezione. Creerò motori più veloci di un proiettile e più affidabili di qualunque promessa. Il mio nome su un'auto sarà l'unica, vera garanzia.",
    motivo: "No. Il mio lavoro è non essere vista. La polizia insegue il rombo di una Ford V8, non un volto. Sono una fantasma al volante.",
  },
  {
    name: 'Stanley Kowalski detto "L\'Orologiaio"',
    classe: "intellettuale",
    ricercato: true,
    aspetto: "Cappotto nero impeccabile, occhiali tondi, guanti scarlatti e valigetta sempre a portata di mano.",
    perche:
      "Ho progettato un ponte per questa città e un altro uomo si è preso il merito e i soldi. Ho capito che nel mondo «onesto», vince chi ha la faccia tosta, non chi ha il cervello. Così, ho deciso di usare il mio intelletto per altri scopi. Se non posso costruire qualcosa per me stesso secondo le loro regole, allora smonterò i loro sistemi pezzo per pezzo.",
    bottino:
      "Voglio sparire. Comprare un biglietto di sola andata per l'Europa, cambiare nome, trovare una piccola casa sulla costa e riempirla di libri. Il silenzio è l'unico lusso che mi interessa. Questo colpo è il mio piano di pensionamento.",
    motivo:
      "Frode e associazione a delinquere. Ho ideato un colpo perfetto a una banca di Chicago. La squadra che l'ha eseguito è stata presa, ma il mio nome è venuto fuori durante gli interrogatori. Ora la mia mente è considerata un'arma.",
  },
  {
    name: 'Frank Gallo detto "Il Martello"',
    classe: "gangster",
    ricercato: true,
    aspetto: "Doppiopetto gessato, cravatta rosso vivo, sigaro spento tra le labbra e una moneta lanciata in aria.",
    perche:
      "Sono cresciuto nei bassifondi. Ho combattuto per un tozzo di pane, poi per qualche dollaro, finché non ho capito che la mia forza era l'unica cosa di valore che possedevo.",
    bottino:
      "Voglio comprare una macelleria. Un'attività pulita e onesta. Voglio appendere al muro il mio grembiule, non la pistola.",
    motivo:
      "Assalto a mano armata e lesioni gravi. Un allibratore non voleva pagare e gli ho «ristrutturato» il sorriso.",
  },
  {
    name: 'Marlene J. Voss detta "L\'orchidea Nera"',
    classe: "lady",
    ricercato: false,
    aspetto: "Abito da sera elegante, boa di piume rosse, lunghi guanti neri e bocchino da sigaretta.",
    perche:
      "Perché in questo mondo ci sono solo due tipi di donne: le cerbiatte e le pantere. Un uomo, tanto tempo fa, ha cercato di farmi sentire una preda. Invece, mi ha solo insegnato le regole del gioco. Ora sono io a stabilirle. Un uomo alla volta.",
    bottino:
      "Il denaro è solo il carburante. Serve a pagare gli abiti, lo champagne, gli appartamenti lussuosi... È il palcoscenico su cui recito. Il vero guadagno è vedere la sorpresa nei loro occhi, un attimo prima che si addormentino.",
    motivo:
      "No. Gli uomini che derubo sono troppo orgogliosi o troppo sposati per sporgere denuncia. Il mio viso è la mia migliore garanzia di impunità.",
  },
];

/** Preset completo delle tabelle ufficiali di The Great Gambit (normalizzabile da core/tabelle.mjs). */
export function presetGreatGambit() {
  return {
    id: "great-gambit",
    nome: "The Great Gambit",
    descrizione: "New York 1934: il colpo al Grand Celestial Casinò di Victor «Iron Fist» Moretti.",
    gradi: clone(GRADI),
    lavoretti: [
      {
        id: "abiti",
        nome: "1. Abiti su Misura",
        grado: "banale",
        descrizione: "Intrufolarsi di notte nella sartoria Rossini & Sons per procurarsi degli smoking impeccabili.",
        vantaggio: "Ottieni abiti eleganti: «Ingresso in Incognito» non costa Carte.",
        effetto: "ingressoIncognitoGratis",
      },
      {
        id: "soffiata",
        nome: "2. La Soffiata",
        grado: "discreto",
        descrizione: "Incontrare Leo «Mani Tremanti», croupier indebitato del Grand Celestial, per i turni di guardia.",
        vantaggio: "Ottieni 1 Jolly al termine dei Lavoretti (al Fixer).",
        effetto: "jollyFixer",
      },
      {
        id: "diva",
        nome: "3. La Diva Distratta",
        grado: "discreto",
        descrizione: "Persuadere la cantante jazz Gloria Sinclair a inscenare una crisi isterica durante il colpo.",
        vantaggio: "Nel Diversivo il Croupier scarta 2 Carte extra dal Mazzetto.",
        effetto: "diversivoExtra2",
      },
      {
        id: "passaggio",
        nome: "4. Il Passaggio Segreto",
        grado: "discreto",
        descrizione: "Esplorare il vecchio tunnel del contrabbando sotto il teatro a due isolati dal casinò.",
        vantaggio: "Sblocca l'All-in opzionale nella Grande Fuga.",
        effetto: "sbloccaAllIn",
      },
      {
        id: "foto",
        nome: "5. Foto Compromettenti",
        grado: "discreto",
        descrizione: "Appostarsi per fotografare Sal, il manager del casinò, in un hotel di second'ordine.",
        vantaggio: "Ottieni 1 Jolly all'inizio del Grande Colpo (Fase 2).",
        effetto: "jollyColpo",
      },
      {
        id: "piano_fuoco",
        nome: "6. Il Piano di Fuoco",
        grado: "tosto",
        descrizione: "Recuperare le planimetrie originali del Casinò dall'archivio del municipio sorvegliato dal cane.",
        vantaggio: "Ottieni la Mappa dello Stabile (non serve comprarla dal Fixer).",
        effetto: "mappaGratis",
      },
      {
        id: "ricatto",
        nome: "7. Un piccolo ricatto",
        grado: "tosto",
        descrizione: "Carpire informazioni compromettenti sul capo della sicurezza Tony «Lo Svelto».",
        vantaggio: "La Banda può ignorare 1 Guardia Allertata nel Grande Colpo.",
        effetto: "riduciGuardia",
      },
      {
        id: "linee_mute",
        nome: "8. Linee Mute",
        grado: "tosto",
        descrizione: "Infiltrarsi nel seminterrato del casinò per sabotare il centralino telefonico.",
        vantaggio: "Il Croupier non aggiunge Carte al Mazzetto all'inizio della Fuga.",
        effetto: "noRinforziFuga",
      },
      {
        id: "luci_spente",
        nome: "9. Luci Spente",
        grado: "esagerato",
        descrizione: "Manomettere il generatore di riserva del casinò per provocare un blackout temporizzato.",
        vantaggio: "Superi automaticamente l'Accesso, ma allerti 2 Guardie.",
        effetto: "accessoBlackout",
      },
    ],
    listino: {
      granate: {
        nome: "Granate Fumogene",
        descrizione: "Fumogeno denso e nero di manifattura militare",
        costo: ["coppia"],
        costoTesto: "1 Coppia",
        jolly: true,
        jollyCapLavoretti: 2,
        effetto: "ingressoSecondarioGratis",
        vantaggio: "Ingresso Secondario gratuito; +1 Jolly (solo se non ne hai già guadagnati 2 nei Lavoretti)",
        nascosto: false,
      },
      ferri: {
        nome: "Ferri del Mestiere",
        descrizione: "Un set di grimaldelli di precisione",
        costo: ["coppiaFigure"],
        costoTesto: "1 Coppia di Figure",
        jolly: true,
        jollyCapLavoretti: 2,
        effetto: "sbloccaScassoTecnico",
        vantaggio: "Permette lo Scasso Tecnico; +1 Jolly (solo se non ne hai già guadagnati 2 nei Lavoretti)",
        nascosto: false,
      },
      sedativo: {
        nome: "Fiala di Sedativo",
        descrizione: "Una dose di cloralio idrato per un sonno istantaneo",
        costo: ["tris"],
        costoTesto: "1 Tris",
        jolly: false,
        effetto: "riduciGuardia",
        vantaggio: "Annulla l'allerta di 1 Guardia (evita +3 Carte al Mazzetto)",
        nascosto: false,
      },
      identita: {
        nome: "Identità Falsificate",
        descrizione: "Documenti falsi per creare identità fittizie",
        costo: ["trisFigure"],
        costoTesto: "1 Tris di Figure",
        jolly: false,
        effetto: "annullaRicercato",
        vantaggio: "Annulla lo status di Ricercato per tutti i componenti della Banda",
        nascosto: false,
      },
      piano_riserva: {
        nome: "Piano di Riserva",
        descrizione: "Una mappa delle fogne con una via d'uscita d'emergenza",
        costo: ["full"],
        costoTesto: "1 Full",
        jolly: false,
        effetto: "pianoRiserva",
        vantaggio: "Nella Fuga, 1 volta dopo la rivelazione delle 5 Carte, puoi rimescolare e rivelarne altre 5",
        nascosto: false,
      },
      talpa: {
        nome: '"Talpa" tra il Personale',
        descrizione: "Il nome e la parola d'ordine per un aiuto interno",
        costo: ["full", "colore"],
        costoTesto: "1 Full o 5 Carte dello stesso seme",
        jolly: false,
        effetto: "riduciGuardia",
        vantaggio: "Riduce di 1 le Guardie Allertate durante il Grande Colpo",
        nascosto: false,
      },
      carica: {
        nome: "Carica da Scasso",
        descrizione: "Un pacco di dinamite grezza con un timer",
        costo: ["full"],
        costoTesto: "1 Full",
        jolly: false,
        effetto: "scassoEsplosivo",
        vantaggio: "Supera automaticamente lo Scasso (l'esplosione allerta 1 Guardia per Ladro)",
        nascosto: false,
      },
      combinazione: {
        nome: "Combinazione del Caveau",
        descrizione: "La sequenza numerica per la cassaforte",
        costo: ["poker", "scala"],
        costoTesto: "1 Poker o una Scala",
        jolly: false,
        effetto: "scassoProfessionale",
        vantaggio: "Successo automatico nella Prova di Scasso (senza allerta)",
        nascosto: false,
      },
      ford_v8: {
        nome: 'Ford V8 "Special"',
        descrizione: "Un'auto dall'aspetto comune ma con un motore truccato",
        costo: ["poker", "scala"],
        costoTesto: "1 Poker o una Scala",
        jolly: false,
        effetto: "autoFuga",
        vantaggio: "Nella Fuga il Croupier scarta 1 Carta per Ladro dal Mazzetto delle Guardie",
        nascosto: false,
      },
    },
    accessi: {
      teatrale: {
        nome: "Ingresso Teatrale (Irruzione)",
        costo: [],
        costoTesto: "Nessuna Carta",
        guardieTipo: "perLadro",
        guardieVal: 0,
      },
      incognito: {
        nome: "Ingresso in Incognito (Ospiti)",
        costo: ["poker"],
        costoTesto: "1 Poker (0 Carte con «Abiti su Misura»)",
        gratisCon: ["abiti", "ingressoIncognitoGratis"],
        guardieTipo: "perRicercato",
        guardieVal: 0,
        azzeraCon: ["identita", "documenti", "annullaRicercato"],
      },
      secondario: {
        nome: "Ingresso Secondario (Furtivo)",
        costo: ["tris"],
        costoTesto: "1 Tris (0 Carte con Granate Fumogene)",
        richiede: "piano_fuoco",
        richiedeEffetto: "mappaGratis",
        gratisCon: ["granate", "fumogeni", "ingressoSecondarioGratis"],
        guardieTipo: "nessuna",
        guardieVal: 0,
      },
      blackout: {
        nome: "Blackout (Luci Spente)",
        costo: [],
        costoTesto: "Nessuna Carta (richiede «Luci Spente»)",
        richiede: "luci_spente",
        richiedeEffetto: "accessoBlackout",
        guardieTipo: "fisso",
        guardieVal: 2,
      },
    },
    scassi: {
      esplosivo: {
        nome: "Esplosivo",
        costo: [],
        costoTesto: "Carica da Scasso (automatico)",
        richiede: "carica",
        richiedeEffetto: "scassoEsplosivo",
        guardieTipo: "perLadro",
        guardieVal: 0,
        bottinoFinale: true,
      },
      tecnico: {
        nome: "Tecnico (Scassinatore)",
        costo: ["trisFigure"],
        costoTesto: "1 Tris di Figure (richiede Ferri del Mestiere)",
        richiede: "ferri",
        richiedeEffetto: "sbloccaScassoTecnico",
        guardieTipo: "perRicercato",
        guardieVal: 0,
        dimezzaIntellettuale: true,
        bottinoFinale: true,
      },
      professionale: {
        nome: "Professionale (Combinazione)",
        costo: [],
        costoTesto: "Nessuna Carta (richiede Combinazione del Caveau)",
        richiede: "combinazione",
        richiedeEffetto: "scassoProfessionale",
        guardieTipo: "nessuna",
        guardieVal: 0,
        bottinoFinale: true,
      },
      brutale: {
        nome: "Brutale (Generico)",
        costo: ["pokerFigure"],
        costoIntellettuale: ["pokerFigure", "doppiaCoppia"],
        costoTesto: "1 Poker di Figure (Doppia Coppia con l'Intellettuale)",
        guardieTipo: "duePerLadro",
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

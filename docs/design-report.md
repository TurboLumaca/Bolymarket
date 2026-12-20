# Bolymarket

Componenti del gruppo: **[DA COMPILARE: Nome Cognome, Nome Cognome, Nome Cognome]**

> **Come leggere questo documento.** I riquadri con la scritta **DA COMPILARE** indicano dati reali del gruppo (focus group, esiti di MAUVE++, nomi, file dei mockup) che non si possono ricavare dal codice e che non sono stati inventati. Vanno sostituiti prima della consegna. Cercare `DA COMPILARE` per trovarli tutti.

## 1. Contesto e obiettivi

Bolymarket è un'applicazione web per gli studenti del Campus di Cesena: un sito di «mercati di previsione» in cui ogni mercato è una domanda con risposta Sì o No («Il bar della sede aprirà entro marzo?», «L'esame di Tecnologie Web avrà più di 100 iscritti?»). Gli studenti comprano e vendono quote Sì o No usando **crediti finti** (1000 alla registrazione, 100 in più ogni settimana). Il prezzo di una quota Sì indica la probabilità che la comunità assegna all'evento (0,70 = 70%). Quando l'evento si verifica il gestore risolve il mercato e le quote vincenti valgono 1 credito ciascuna.

Il servizio prevede due ruoli, come richiesto dalle specifiche:

- **studenti** (fruitori): consultano i mercati, operano, seguono il proprio portafoglio e la classifica, propongono nuovi mercati, segnalano contenuti;
- **gestore del servizio**: approva o rifiuta le proposte, risolve o annulla i mercati, modera le segnalazioni, sospende utenti e consulta una dashboard statistica.

Gli obiettivi di design, dalle specifiche del corso, sono tre: **Mobile First**, **User Centered**, **Accessibile** (WCAG 2.1 livello AA). Un obiettivo ulteriore nato dal progetto è rendere chiaro che i crediti non hanno valore reale: nessuna scommessa con denaro, solo un modo di raccogliere previsioni collettive.

Scelte tecniche (vincoli del corso): server solo PHP (API REST in JSON, MySQL tramite PDO); client JavaScript con Vue 3 e Vue Router 4 caricati da CDN, senza fase di build; CSS scritto a mano in `client/css/style.css`.

## 2. Processo di design

La sequenza seguita corrisponde all'«Esempio 2» delle specifiche, con una revisione successiva mobile first:

1. **Personas e scenari** (almeno tre) per individuare esigenze e compiti principali (sezione 3).
2. **Mockup** dalle esigenze emerse, prima mobile e poi desktop (sezione 4).
3. **Focus group di controllo** che valuta i mockup a partire dagli scenari (sezione 5).
4. **Modifica del design** in base alle criticità emerse e realizzazione del client.
5. **Verifica di accessibilità** con axe-core e MAUVE++ (sezione 6).
6. **Revisione mobile first** del client, ispirata agli schermi mobile di un sito di mercati predittivi esistente, senza copiarne nomi, loghi, testi o immagini (sezione 7).

**[DA COMPILARE: indicare le date o le settimane in cui si sono svolti i passi 1-4 e chi del gruppo se n'è occupato.]**

## 3. Personas e scenari

Le tre personas rappresentano i gruppi di utenti principali. Sono **bozze coerenti con il servizio**: il gruppo deve confermarle o adattarle a quanto emerso nelle proprie interviste o osservazioni (nomi, età e dettagli possono essere cambiati senza alterare la struttura).

**[DA COMPILARE: indicare su quali basi sono state costruite le personas (conversazioni con colleghi, questionario, esperienza diretta) e, se si vuole, aggiungere una quarta persona.]**

| Persona | Scenario |
|---|---|
| **Giulia, 20 anni, studentessa pendolare.** Usa quasi solo lo smartphone, ha pochi minuti tra una lezione e l'altra, di solito in piedi e con una mano sola. È curiosa delle notizie del Campus ma non conosce i mercati di previsione. | Sull'autobus Giulia apre Bolymarket dal telefono, scorre le schede delle categorie fino a «Aule e spazi», apre un mercato sull'apertura di una nuova aula studio, legge la probabilità attuale e la regola di risoluzione e compra tre quote Sì con la barra Sì/No sempre raggiungibile col pollice. Il riepilogo del costo le dice quanti crediti spende prima di confermare. |
| **Marco, 23 anni, studente fuori sede con disabilità visiva.** Usa lo screen reader e la navigazione da tastiera, e ingrandisce il testo. Vuole partecipare come tutti, senza dipendere dal colore o dal mouse. | Marco vuole proporre un mercato sulla data di consegna di un progetto. Naviga solo da tastiera con lo screen reader: usa il link «Vai al contenuto», compila il modulo «Proponi» con etichette ed errori annunciati, legge il testo di aiuto e invia la proposta. In seguito legge le probabilità dei mercati come testo («62% Sì») e non solo come barre colorate. |
| **Sara, 26 anni, gestore del servizio.** Lavora al portatile, deve decidere in fretta cosa pubblicare e conclude i mercati quando l'evento si è verificato. Le interessa evitare contenuti inappropriati. | Sara apre l'area del gestore, consulta le proposte in attesa, ne rifiuta una che contiene un tema vietato indicando il motivo, approva un'altra correggendo il testo e infine risolve un mercato scaduto con la prova dell'esito. Poi controlla le segnalazioni e la dashboard statistica. |

Dagli scenari derivano i compiti principali, che si ritrovano nelle rotte del router (`client/js/router.js`): consultare e cercare i mercati (`/`), operare su un mercato (`/mercati/:id`), proporre un mercato (`/proponi`), seguire il portafoglio (`/portafoglio`) e la classifica (`/classifica`), gestire il servizio (`/gestore`, `/gestore/dashboard`), registrarsi e accedere (`/registrati`, `/accedi`).

## 4. Mockup e descrizione dei cambiamenti

I mockup sono stati **consegnati a parte** rispetto a questo documento, come previsto dalle specifiche.

**[DA COMPILARE: nome dello strumento usato (Figma, Balsamiq, altro) e nomi dei file dei mockup. Di seguito i segnaposto da sostituire.]**

| Versione | File | Contenuto |
|---|---|---|
| Prima versione, mobile | **[DA COMPILARE: es. `mockup/v1-mobile.pdf`]** | Home con elenco dei mercati, pagina del mercato con operazione, proposta di un mercato |
| Prima versione, desktop | **[DA COMPILARE: es. `mockup/v1-desktop.pdf`]** | Le stesse schermate a larghezza maggiore e area del gestore |
| Versione rivista dopo il focus group | **[DA COMPILARE: es. `mockup/v2.pdf`]** | Schermate modificate in base alle criticità della sezione 5 |

### Struttura delle schermate (descrizione dei mockup, da verificare sui file)

Le schermate seguono questa organizzazione, che corrisponde al client realizzato:

- **Home.** In alto il logo, la ricerca e una riga scorrevole di schede (tutte le categorie: Servizi, Eventi, Professori, Spotted, Aule e spazi, Trasporti). Sotto, un carosello dei mercati in evidenza e l'elenco di schede-mercato, ciascuna con domanda, barra della probabilità, percentuale scritta e mini grafico. Su schermi larghi compare una colonna laterale con «Più mossi di recente» e «Più scambiati».
- **Mercato.** Domanda, probabilità, grafico del prezzo con alternativa in tabella, regola di risoluzione, scadenza e pannello di operazione (compra o vendi, Sì o No, numero di quote, anteprima del costo).
- **Proponi.** Modulo con domanda, categoria, regola di risoluzione e scadenza, con testo di aiuto sulle regole dei contenuti.
- **Portafoglio e classifica.** Posizioni, valore e profitto; classifica per crediti e per accuratezza (punteggio di Brier).
- **Area del gestore.** Schede per proposte, mercati, segnalazioni e utenti; dashboard statistica.

### Cambiamenti al design

I cambiamenti nati dal focus group vanno elencati nella sezione 5. Quelli seguenti sono già documentati nel repository e sono avvenuti durante la realizzazione:

| Cambiamento | Motivo |
|---|---|
| Sì e No distinti non solo dal colore: testo, icona (spunta/croce), bordo pieno o tratteggiato, righe oblique nella barra | Accessibilità per chi non distingue i colori (Marco) |
| Colori Sì azzurro e No ambra invece di verde e rosso | Adatti anche a chi non distingue rosso e verde |
| Anteprima del costo prima di confermare un'operazione | Giulia deve sapere cosa spende prima di toccare «Conferma» |
| Tema scuro di default, chiaro o automatico a scelta | Leggibilità in condizioni diverse; contrasto AA in entrambi i temi |
| Banner «Crediti finti» sempre presente | Chiarire che non c'è denaro reale |
| Navigazione principale in basso su telefono (da PR «Client mobile first») | Raggiungibilità col pollice (vedi sezione 7) |
| Pulsante «info» di «Proponi» trasformato in vero pulsante azionabile da tastiera (da verifica axe-core) | Era raggiungibile solo col mouse (vedi sezione 6) |

## 5. Valutazione con utenti (focus group)

> **DA COMPILARE: questa sezione richiede dati reali del gruppo. Non sono stati inventati esiti.**

**Partecipanti.** **[DA COMPILARE: numero e profilo dei partecipanti (es. cinque studenti del Campus), data, durata, luogo o modalità.]**

**Materiale presentato.** **[DA COMPILARE: quale versione dei mockup (file della sezione 4) e quali scenari della sezione 3 sono stati usati come compiti.]**

**Conduzione.** **[DA COMPILARE: come si è svolta la sessione (compiti assegnati, domande poste, chi conduceva e chi prendeva appunti).]**

**Criticità emerse e modifiche al design.**

| N. | Criticità emersa (dal gruppo) | Modifica al design | Mockup/file |
|---|---|---|---|
| 1 | **[DA COMPILARE]** | **[DA COMPILARE]** | **[DA COMPILARE]** |
| 2 | **[DA COMPILARE]** | **[DA COMPILARE]** | **[DA COMPILARE]** |
| 3 | **[DA COMPILARE]** | **[DA COMPILARE]** | **[DA COMPILARE]** |

**Aspetti che hanno funzionato.** **[DA COMPILARE: osservazioni positive dei partecipanti.]**

Spunti per le domande da fare al focus group, se non già svolto: i partecipanti capiscono subito che i crediti sono finti? Riescono a leggere la probabilità di un mercato e a dire che cosa significa «62% Sì»? Trovano il pulsante per operare e capiscono quanto spenderebbero? Come cercano un mercato (ricerca o categorie)? Capiscono la differenza tra mercato aperto, chiuso e risolto?

## 6. Scelte di accessibilità e responsività

Il documento tecnico completo è `docs/accessibility.md`; qui sono riassunte le scelte di design e l'esito delle verifiche.

### Scelte di accessibilità (WCAG 2.1 AA)

- **Struttura e navigazione.** Lingua `it`, link «Vai al contenuto», landmark (`header`, `nav`, `main`, `footer`), un solo `h1` per vista. A ogni cambio di pagina il titolo del documento si aggiorna, il focus passa all'`h1` e il titolo è annunciato in una regione `aria-live="polite"` (necessario perché è un'app a pagina singola con Vue Router).
- **Non solo colore (1.4.1).** Sì e No si distinguono per testo, icona, bordo pieno o tratteggiato e righe oblique nella barra.
- **Probabilità.** Barra con `role="meter"`, valori ARIA e testo visibile.
- **Grafici.** SVG con titolo e descrizione, con alternativa in tabella.
- **Moduli.** Campi con `label`, errori collegati con `aria-describedby` e annunciati con `role="alert"`; anteprima del costo annunciata con `aria-live`.
- **Tastiera e focus.** Tutto è azionabile da tastiera, focus sempre visibile.
- **Bersagli di tocco** di almeno 44×44 px.
- **Contrasto.** Tema scuro e chiaro verificati con axe-core.
- **Movimento.** Nessun avanzamento automatico del carosello; `prefers-reduced-motion` rispettato.

### Verifica automatica con axe-core (eseguita)

Con `docs/accessibilita/genera-dom.js` il client viene avviato in locale con Chromium headless, ogni rotta del router viene aperta (home, mercato aperto/chiuso/risolto, mercato da anonimo, proponi, gestore, dashboard, portafoglio, classifica, accedi, registrati, privacy, pagina non trovata) e viene eseguito axe-core con i tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`. Ogni rotta è provata in tema scuro a 1200 px e in tema chiaro a 320 px. Le chiamate alle API sono simulate con dati di esempio (non serve MySQL).

Esito: **0 violazioni su tutte le rotte** (risultati in `docs/accessibilita/axe-report.json`). Alla prima esecuzione c'era una violazione `color-contrast` (grave) sul pulsante «info» della pagina «Proponi», raggiungibile anche solo col mouse (`mouseenter`); è stato corretto trasformandolo in un pulsante con `aria-expanded` e `aria-controls`, attivabile con click e tastiera.

Limite: axe-core copre solo una parte dei criteri WCAG; un risultato a 0 non equivale a conformità completa.

### Verifica con MAUVE++ (da eseguire a mano)

> **DA COMPILARE: MAUVE++ non è stato eseguito da chi ha scritto questa relazione e non è eseguibile in automatico dal repository. Va lanciato a mano dal gruppo, poi qui si riportano gli esiti reali.**

Procedura: aprire MAUVE++, scegliere WCAG 2.1 livello AA, incollare il contenuto di uno dei file di `docs/accessibilita/dom/` (uno per rotta, già renderizzato da Vue) e avviare la verifica. I file non contengono il foglio di stile: i controlli che dipendono dal CSS (per esempio il contrasto) non sono visibili a MAUVE++ e si verificano nel browser.

| Rotta (file in `docs/accessibilita/dom/`) | Esito MAUVE++ | Problemi trovati e correzioni |
|---|---|---|
| `home.html` | **[DA COMPILARE]** | **[DA COMPILARE]** |
| `mercati-1.html` (mercato aperto) | **[DA COMPILARE]** | **[DA COMPILARE]** |
| `proponi.html` | **[DA COMPILARE]** | **[DA COMPILARE]** |
| `accedi.html` / `registrati.html` | **[DA COMPILARE]** | **[DA COMPILARE]** |
| `portafoglio.html` | **[DA COMPILARE]** | **[DA COMPILARE]** |
| `classifica.html` | **[DA COMPILARE]** | **[DA COMPILARE]** |
| `gestore.html` / `gestore-dashboard.html` | **[DA COMPILARE]** | **[DA COMPILARE]** |
| Altre rotte (`mercati-3`, `mercati-4`, `privacy`, `pagina-che-non-esiste`) | **[DA COMPILARE]** | **[DA COMPILARE]** |

### Verifiche manuali (non ancora eseguite)

**[DA COMPILARE: segnare l'esito di ciascuna prova.]** Screen reader reale (NVDA o VoiceOver) su annunci di cambio pagina e anteprima del costo; navigazione solo da tastiera su ogni pagina, compreso il pannello di operazione su telefono; zoom al 200% e testo ingrandito.

## 7. Approccio mobile first e responsività

Il client è stato rivisto con un approccio mobile first, ispirato agli schermi mobile di Polymarket per organizzazione e gerarchia (senza copiarne elementi grafici o testi). Il CSS in `client/css/style.css` parte dal layout a 320-400 px e aggiunge le media query `min-width` a 640, 768, 1024 e 1280 px; non c'è codice che «toglie» elementi dal desktop per adattarli al telefono.

| Elemento | Telefono (base) | Da 768 px in su |
|---|---|---|
| Navigazione principale | Barra fissa in basso, raggiungibile col pollice | Nell'intestazione, in alto |
| Intestazione | Non fissa: logo e ricerca in alto, per non occupare circa un quarto dello schermo | Fissa (sticky) |
| Categorie | Riga di schede scorrevole, con pulsante di scorrimento da 44 px | Stessa riga, più larga |
| Pagina del mercato | Barra Sì/No sempre visibile in basso, che apre il pannello di operazione | Pannello di operazione in colonna laterale |
| Home | Elenco a colonna singola | Colonna laterale «Più mossi di recente» e «Più scambiati» (da 1024 px) |
| Bersagli di tocco | Almeno 44×44 px | Invariati |
| Larghezza minima | Nessuno scorrimento orizzontale a 320 px | |

Nota di progetto: l'API non prevede commenti, perciò il client non ha una sezione commenti.

**[DA COMPILARE: se il gruppo ha provato il client su telefoni reali, indicare modelli e osservazioni.]**

## 8. Utilizzo di strumenti di Intelligenza Artificiale Generativa

Come richiesto dalle specifiche, l'uso di strumenti di GenAI per design e implementazione è descritto in `docs/ai-usage.md`, con i prompt significativi e come i risultati sono stati usati. Strumento: Claude (Anthropic) tramite Claude Code. Le decisioni di design e di implementazione finali sono state prese dai componenti del gruppo.

**[DA COMPILARE: confermare o integrare questa sezione e `docs/ai-usage.md` con i prompt davvero usati dal gruppo, e indicare quali proposte sono state scartate.]**

## 9. Conclusioni

Bolymarket offre agli studenti un modo semplice e privo di rischi economici di esprimere e leggere previsioni sulla vita del Campus, e al gestore gli strumenti per moderare il servizio. Il processo ha seguito la sequenza personas e scenari, mockup, focus group, revisione del design, verifica di accessibilità e revisione mobile first. Dal punto di vista tecnico l'interfaccia supera i controlli automatici axe-core (0 violazioni) e adotta scelte pensate per non dipendere dal colore, dal mouse o da una vista ottimale.

Limiti noti: i controlli automatici non sostituiscono la verifica con MAUVE++ e con screen reader reali; il client non offre commenti perché l'API non li prevede; i crediti sono finti e non esiste un pagamento reale.

**[DA COMPILARE: lezioni apprese dal gruppo e possibili sviluppi (per esempio notifiche alla scadenza di un mercato, commenti, più categorie).]**

## Allegati

- Mockup: file consegnati a parte (vedi sezione 4).
- `docs/accessibility.md`: documento tecnico di accessibilità.
- `docs/accessibilita/`: DOM per MAUVE++ (`dom/`), report axe-core (`axe-report.json`), script `genera-dom.js`.
- `docs/ai-usage.md`: uso di strumenti di GenAI.

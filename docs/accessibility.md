# Accessibilità (WCAG 2.1 livello AA)

Questo documento descrive il codice attuale: client in `client/` con **Vue 3 e Vue Router 4 caricati da CDN** (unpkg, script globali `Vue` e `VueRouter`), router con **hash** (`createWebHashHistory`, indirizzi tipo `index.html#/mercati/1`), componenti a oggetto con template stringa, CSS in `client/css/style.css`. Nessuna fase di build.

## Cosa è implementato

- Struttura: `lang="it"`, link «Vai al contenuto», landmark (`header`, `nav`, `main`, `footer`), un solo `h1` per vista, regione `role="status"` `aria-live="polite"` per gli annunci.
- Cambio pagina (`client/js/router.js`): dopo ogni navigazione (se cambia il percorso, non solo la query) il titolo del documento diventa «<pagina> · Bolymarket», il focus passa all'`h1` e il titolo viene annunciato (`client/js/annunci.js`).
- Probabilità: barra con `role="meter"`, `aria-valuenow/min/max`, `aria-valuetext` e testo visibile.
- Sì e No non si distinguono solo per colore: testo, icona, bordo pieno o tratteggiato.
- Grafici SVG con titolo e descrizione e alternativa in tabella.
- Pannello di operazione: campi con `label`, errori collegati con `aria-describedby` e `role="alert"`, anteprima del costo annunciata con `aria-live`.
- Mobile first: il CSS parte dal layout a 320-400 px (barra in alto, schede scorrevoli, ricerca, barra di navigazione fissa in basso, barra Sì/No fissa nella pagina del mercato) e aggiunge le media query `min-width` a 640, 768, 1024 e 1280 px. Su telefono la navigazione principale è in basso; da 768 px torna nell'intestazione.
- Bersagli di tocco di almeno 44x44 px, focus visibile, tema scuro/chiaro/automatico (`client/js/tema.js`), `prefers-reduced-motion` rispettato.

## Verifica automatica con axe-core

`docs/accessibilita/genera-dom.js` avvia il client in locale con Chromium headless, apre ogni rotta del router (home, mercato aperto/chiuso/risolto, mercato da anonimo, proponi, gestore, dashboard gestore, portafoglio, classifica, accedi, registrati, privacy, pagina non trovata), esegue axe-core con i tag `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` e salva:

- `docs/accessibilita/axe-report.json`: violazioni per rotta;
- `docs/accessibilita/dom/<rotta>.html`: DOM renderizzato.

Le chiamate a `/api` sono **simulate con dati di esempio** (serve solo Node, non MySQL), quindi il DOM contiene dati finti ma la struttura reale. Ogni rotta è provata con tema scuro a 1200 px e tema chiaro a 320 px.

Per rigenerare (da `docs/accessibilita/`):

```
npm i vue@3 vue-router@4 axe-core playwright
node genera-dom.js ../../client dom
```

Risultato attuale: 0 violazioni su tutte le rotte. Alla prima esecuzione c'era una violazione `color-contrast` (serious) sul pulsante «info» di `/proponi`, che era anche azionabile solo col mouse (`mouseenter`). Ora è un pulsante con classe `pulsante pulsante-contorno`, `aria-expanded`, `aria-controls` e apertura al click (quindi anche da tastiera).

axe-core copre solo una parte dei criteri WCAG: un risultato a 0 non significa conformità completa.

## MAUVE++: da lanciare a mano

**MAUVE++ non è stato eseguito né è eseguibile in automatico da questo repository: va lanciato manualmente da chi controlla.** Procedura:

1. Apri MAUVE++ e scegli lo standard WCAG 2.1 livello AA.
2. Apri uno dei file in `docs/accessibilita/dom/` e incolla il codice HTML nel campo di input (uno per rotta).
3. Avvia la verifica e annota i risultati rotta per rotta.

I file contengono il DOM dopo il rendering di Vue, ma senza `<script>` e senza il foglio di stile: MAUVE++ non vedrà quindi i controlli che dipendono dal CSS (per esempio il contrasto dei colori). Quelli vanno controllati sulla pagina reale, per esempio con axe nel browser.

## Da verificare a mano

- Screen reader reale (NVDA o VoiceOver): annunci di cambio pagina e anteprima del costo.
- Navigazione solo da tastiera su ogni pagina, compreso il pannello di operazione su telefono.
- Zoom al 200% e testo ingrandito.
- Contrasto di eventuali colori modificati in `client/css/style.css`, in entrambi i temi.

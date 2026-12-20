import { chiamaApi } from "../data.js";
import { giorno, crediti, etichetteStato } from "../formato.js";
import { sessione } from "../autenticazione.js";
import { BarraProbabilita } from "../components/BarraProbabilita.js";
import { GraficoPrezzo } from "../components/GraficoPrezzo.js";
import { PannelloOperazioni } from "../components/PannelloOperazioni.js";
import { FormSegnalazione } from "../components/FormSegnalazione.js";
import { IconaLato } from "../components/IconaLato.js";

export const Mercato = {
    components: { BarraProbabilita, GraficoPrezzo, PannelloOperazioni, FormSegnalazione, IconaLato },
    props: ["id"],
    data() {
        return {
            mercato: null,
            errore: "",
            schermoGrande: false,
            queryMedia: null,
            regolaAperta: false,
            latoScelto: this.$route.query.side === "no" ? "no" : "yes",
            etichetteStato
        };
    },
    computed: {
        utente() {
            return sessione.utente;
        },
        segnalabile() {
            return this.utente && ["open", "closed", "resolved"].includes(this.mercato.status);
        },
        miePosizioni() {
            const p = this.mercato.myPosition;
            return this.utente && p && (p.sharesYes || p.sharesNo) ? p : null;
        }
    },
    watch: {
        id: { immediate: true, handler: "carica" },
        utente: "carica",
        schermoGrande: "aggiornaBarra",
        mercato: "aggiornaBarra"
    },
    methods: {
        giorno,
        crediti,
        indietro() {
            if (window.history.length > 1) {
                this.$router.back();
            } else {
                this.$router.push("/");
            }
        },
        // I pulsanti Sì/No della barra fissa aprono il foglio già sul lato scelto.
        apri(lato) {
            this.latoScelto = lato;
            this.$refs.foglio.showModal();
        },
        aggiornaBarra() {
            // Con la barra di acquisto fissa la navigazione in basso lascia il posto.
            document.body.classList.toggle("con-barra-acquisto", !this.schermoGrande && !!this.mercato);
        },
        async carica() {
            const id = this.id;
            this.errore = "";
            try {
                const mercato = await chiamaApi("GET", "/markets/" + id);
                if (this.id === id) {
                    this.mercato = mercato;
                }
            } catch (e) {
                console.error(e);
                if (this.id === id) {
                    this.errore = e.message;
                }
            }
        },
        async dopoOperazione() {
            await this.carica();
            if (this.$refs.foglio) {
                this.$refs.foglio.close();
            }
        },
        aggiornaSchermo(evento) {
            this.schermoGrande = evento.matches;
        }
    },
    mounted() {
        // Vero dal breakpoint md (768px) in su.
        this.queryMedia = window.matchMedia("(min-width: 768px)");
        this.schermoGrande = this.queryMedia.matches;
        this.queryMedia.addEventListener("change", this.aggiornaSchermo);
    },
    beforeUnmount() {
        this.queryMedia.removeEventListener("change", this.aggiornaSchermo);
        document.body.classList.remove("con-barra-acquisto");
    },
    template: `
        <p v-if="errore" role="alert" class="testo-errore">Errore: {{ errore }}</p>
        <template v-else-if="mercato">
            <div class="barra-indietro">
                <button type="button" class="pulsante-icona" aria-label="Indietro" @click="indietro">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
                </button>
                <p class="testo-piccolo attenuato troncato">{{ mercato.category }} · {{ etichetteStato[mercato.status] }}</p>
            </div>
            <div class="layout-mercato">
                <div class="pila">
                    <h1 class="titolo-pagina">{{ mercato.question }}</h1>
                    <barra-probabilita :prezzo-si="mercato.priceYes" grande></barra-probabilita>
                    <p v-if="mercato.status === 'resolved'" class="scheda grassetto">
                        Risolto: {{ mercato.outcome === 'yes' ? 'Sì' : 'No' }}. Prova: {{ mercato.resolutionEvidence }}
                    </p>
                    <p v-if="mercato.status === 'voided'" class="scheda grassetto">Mercato annullato: le operazioni sono state rimborsate.</p>
                    <grafico-prezzo :storico="mercato.history"></grafico-prezzo>
                    <section aria-labelledby="titoloRegola" class="pila-minima">
                        <h2 id="titoloRegola" class="titolo-sezione">Regola di risoluzione</h2>
                        <p id="testoRegola" :class="{ 'due-righe': !regolaAperta }">{{ mercato.resolutionRule }}</p>
                        <button type="button" class="pulsante-testo" :aria-expanded="regolaAperta ? 'true' : 'false'"
                            aria-controls="testoRegola" @click="regolaAperta = !regolaAperta">
                            {{ regolaAperta ? 'Mostra meno' : 'Mostra tutto' }}
                        </button>
                    </section>
                    <section aria-labelledby="titoloDati" class="pila-minima">
                        <h2 id="titoloDati" class="titolo-sezione">Dati del mercato</h2>
                        <dl class="elenco-dati">
                            <div><dt>Operazioni</dt><dd>{{ mercato.tradeCount }}</dd></div>
                            <div><dt>Chiusura</dt><dd>{{ giorno(mercato.closesAt) }}</dd></div>
                            <div><dt>Stato</dt><dd>{{ etichetteStato[mercato.status] }}</dd></div>
                            <div><dt>Categoria</dt><dd>{{ mercato.category }}</dd></div>
                        </dl>
                    </section>
                    <form-segnalazione v-if="segnalabile" :id-mercato="mercato.id"></form-segnalazione>
                    <p v-if="miePosizioni" class="testo-piccolo">
                        Le tue quote: {{ miePosizioni.sharesYes }} Sì, {{ miePosizioni.sharesNo }} No.
                    </p>
                </div>

                <aside v-if="schermoGrande" class="pannello-fisso" aria-label="Pannello operazioni">
                    <pannello-operazioni :mercato="mercato" :lato-iniziale="latoScelto" @operato="dopoOperazione"></pannello-operazioni>
                </aside>
            </div>

            <template v-if="!schermoGrande">
                <div class="barra-operazioni">
                    <template v-if="mercato.status === 'open'">
                        <button type="button" class="pillola lato-si pulsante-acquisto" @click="apri('yes')">
                            <icona-lato lato="yes"></icona-lato> Sì · {{ crediti(mercato.priceYes) }}
                        </button>
                        <button type="button" class="pillola lato-no pulsante-acquisto" @click="apri('no')">
                            <icona-lato lato="no"></icona-lato> No · {{ crediti(mercato.priceNo) }}
                        </button>
                    </template>
                    <button v-else type="button" class="pulsante pieno" @click="apri('yes')">Dettagli operazioni</button>
                </div>
                <dialog ref="foglio" class="foglio" aria-label="Operazioni">
                    <div class="contenuto-foglio pila-piccola">
                        <pannello-operazioni :mercato="mercato" :lato-iniziale="latoScelto" @operato="dopoOperazione"></pannello-operazioni>
                        <button type="button" class="pulsante pulsante-secondario pieno" @click="$refs.foglio.close()">Chiudi</button>
                    </div>
                </dialog>
            </template>
        </template>
        <p v-else role="status" class="attenuato">Caricamento…</p>
    `
};

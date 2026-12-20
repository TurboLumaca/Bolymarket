import { chiamaApi } from "../data.js";
import { crediti } from "../formato.js";
import { sessione, esci } from "../autenticazione.js";
import { Logo } from "./Logo.js";

export const IntestazioneApp = {
    components: { Logo },
    data() {
        return {
            categorie: [],
            termine: String(this.$route.query.q || ""),
            timer: null
        };
    },
    computed: {
        utente() {
            return sessione.utente;
        },
        schede() {
            return ["", ...this.categorie];
        },
        // Sul telefono sono la barra fissa in basso, da tablet in su restano nell'intestazione.
        voci() {
            const voci = [
                { to: "/", testo: "Mercati", icona: "M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" },
                { to: "/classifica", testo: "Classifica", icona: "M5 21V11M12 21V4M19 21v-7" }
            ];
            if (this.utente) {
                voci.push({ to: "/portafoglio", testo: "Portafoglio", icona: "M3 7a2 2 0 0 1 2-2h13v4M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14.5h.01" });
            }
            voci.push({ to: "/proponi", testo: "Proponi", icona: "M12 5v14M5 12h14" });
            if (this.utente && this.utente.role === "gestore") {
                voci.push({ to: "/gestore", testo: "Gestore", icona: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" });
            }
            return voci;
        }
    },
    watch: {
        // Tiene il campo di ricerca allineato all'indirizzo (tasto indietro, schede delle categorie).
        "$route.query.q"(q) {
            this.termine = String(q || "");
        }
    },
    methods: {
        crediti,
        // La ricerca vive nell'indirizzo (?q=), così la home deve solo leggerlo.
        cerca() {
            clearTimeout(this.timer);
            this.timer = setTimeout(() => {
                const query = this.$route.path === "/" ? { ...this.$route.query } : {};
                if (this.termine.trim()) {
                    query.q = this.termine.trim();
                } else {
                    delete query.q;
                }
                this.$router.replace({ path: "/", query });
            }, 300);
        },
        verso(nome) {
            return { path: "/", query: nome ? { category: nome } : {} };
        },
        attiva(nome) {
            return this.$route.path === "/" && (this.$route.query.category || "") === nome;
        },
        scorri() {
            this.$refs.riga.scrollBy({ left: 200, behavior: "smooth" });
        },
        async uscita() {
            await esci();
            this.$router.push("/");
        }
    },
    async mounted() {
        try {
            this.categorie = await chiamaApi("GET", "/categories");
        } catch (e) {
            console.error(e);
        }
    },
    template: `
        <header class="intestazione">
            <div class="contenitore griglia-intestazione">
                <router-link to="/" class="marchio"><logo></logo> Bolymarket</router-link>

                <div class="account">
                    <template v-if="utente">
                        <router-link to="/portafoglio" class="credito-alto">
                            <span class="da-tablet">{{ utente.nickname }} · </span><strong>{{ crediti(utente.credits) }}</strong> <span class="unita">crediti</span>
                        </router-link>
                        <button type="button" class="pulsante pulsante-secondario" @click="uscita">Esci</button>
                    </template>
                    <template v-else>
                        <router-link to="/accedi" class="link-alto">Accedi</router-link>
                        <router-link to="/registrati" class="pulsante">Registrati</router-link>
                    </template>
                </div>

                <div class="riga-schede">
                    <div ref="riga" class="schede-scorrevoli">
                        <nav aria-label="Categorie" class="non-si-riduce">
                            <ul class="elenco-schede">
                                <li v-for="nome in schede" :key="nome">
                                    <router-link custom :to="verso(nome)" v-slot="{ href, navigate }">
                                        <a :href="href" class="scheda-tab" :aria-current="attiva(nome) ? 'true' : undefined"
                                            @click="navigate">{{ nome || 'Tendenze' }}</a>
                                    </router-link>
                                </li>
                            </ul>
                        </nav>
                    </div>
                    <button type="button" class="freccia-schede" aria-label="Scorri le schede a destra" @click="scorri">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2"
                            stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3l5 5-5 5" /></svg>
                    </button>
                </div>

                <form role="search" class="ricerca" @submit.prevent="cerca">
                    <label for="ricerca" class="solo-lettori">Cerca mercati</label>
                    <svg class="icona-ricerca" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
                    <input id="ricerca" v-model="termine" type="search" class="campo campo-tondo"
                        placeholder="Cerca mercati" autocomplete="off" @input="cerca" />
                </form>

                <nav aria-label="Principale" class="navigazione">
                    <ul class="elenco-navigazione">
                        <li v-for="voce in voci" :key="voce.to" :class="{ 'solo-telefono': voce.to === '/' }">
                            <router-link :to="voce.to" class="voce-navigazione">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                                    stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="voce.icona" /></svg>
                                <span>{{ voce.testo }}</span>
                            </router-link>
                        </li>
                    </ul>
                </nav>
            </div>

        </header>
    `
};

import { sessione } from "../autenticazione.js";

// Nel DOM sta dove compare: nell'intestazione da 768px, dopo il contenuto (barra in basso) sotto.
export const NavigazionePrincipale = {
    computed: {
        utente() {
            return sessione.utente;
        },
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
    template: `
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
    `
};

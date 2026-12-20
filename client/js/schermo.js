// true da 768px in su: la navigazione principale sta nell'intestazione, sotto sta nella barra in fondo
export const schermo = Vue.reactive({ grande: false });

const query = window.matchMedia("(min-width: 768px)");
schermo.grande = query.matches;
query.addEventListener("change", (evento) => {
    schermo.grande = evento.matches;
});

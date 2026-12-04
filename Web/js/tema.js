/* Eventia — tema claro / oscuro compartido por el login y el panel.
   Se carga en <head> para aplicar el tema antes de pintar la página. */
(function () {
    "use strict";

    const CLAVE = "eventia_tema";
    const oscuroDelSistema = () =>
        !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);

    function temaPreferido() {
        try {
            const guardado = localStorage.getItem(CLAVE);
            if (guardado === "light" || guardado === "dark") return guardado;
        } catch { /* almacenamiento no disponible */ }
        return oscuroDelSistema() ? "dark" : "light";
    }

    function aplicar(tema) {
        const oscuro = tema === "dark";
        const raiz = document.documentElement;
        raiz.dataset.theme = oscuro ? "dark" : "light";
        // Bootstrap 5.3 usa data-bs-theme para sus propios componentes.
        raiz.dataset.bsTheme = oscuro ? "dark" : "light";
        raiz.style.colorScheme = oscuro ? "dark" : "light";

        document.querySelectorAll("[data-tema-toggle]").forEach(boton => {
            boton.setAttribute("aria-pressed", String(oscuro));
            boton.setAttribute("aria-label", oscuro ? "Activar modo claro" : "Activar modo oscuro");
            boton.setAttribute("title", oscuro ? "Modo claro" : "Modo oscuro");
            const icono = boton.querySelector("i");
            if (icono) icono.className = "bi " + (oscuro ? "bi-sun" : "bi-moon-stars");
        });

        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute("content", oscuro ? "#0e1012" : "#f6f7f8");
    }

    function alternar() {
        const nuevo = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        try { localStorage.setItem(CLAVE, nuevo); } catch { /* sin persistencia */ }
        aplicar(nuevo);
    }

    function montar() {
        document.querySelectorAll("[data-tema-toggle]").forEach(boton => {
            if (boton.dataset.temaListo === "1") return;
            boton.dataset.temaListo = "1";
            boton.addEventListener("click", alternar);
        });
        aplicar(document.documentElement.dataset.theme || temaPreferido());
    }

    window.Tema = { aplicar, alternar, montar, temaPreferido, CLAVE };

    // Aplica el tema lo antes posible (antes de que se pinte el CSS).
    aplicar(temaPreferido());

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", montar);
    } else {
        montar();
    }

    // Si el usuario no ha elegido manualmente, sigue la preferencia del sistema.
    if (window.matchMedia) {
        const consulta = window.matchMedia("(prefers-color-scheme: dark)");
        const alCambiar = evento => {
            try {
                if (localStorage.getItem(CLAVE)) return;
            } catch { /* sin almacenamiento */ }
            aplicar(evento.matches ? "dark" : "light");
        };
        if (consulta.addEventListener) consulta.addEventListener("change", alCambiar);
        else if (consulta.addListener) consulta.addListener(alCambiar);
    }
})();

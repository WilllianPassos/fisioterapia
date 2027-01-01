/*
 * Segurança e comportamento do formulário — Fisioterapia
 * ------------------------------------------------------
 * Este arquivo substitui o pequeno script inline que já existia no HTML.
 * A abertura e o fechamento do formulário continuam com o mesmo comportamento.
 *
 * Boas práticas:
 * - não usa eval() nem executa texto recebido do usuário como JavaScript;
 * - usa seletores fixos e classList para controlar a interface;
 * - não lê nem transmite parâmetros da URL;
 * - não contém senhas, tokens ou chaves privadas.
 */

"use strict";

const form = document.querySelector(".fale-conosco");
const masks = document.querySelectorAll(".mascara-form");

/**
 * Abre o formulário e a máscara visual.
 * Verifica se os elementos existem para evitar erros caso o HTML seja alterado.
 */
function showForm() {
    if (!form) return;

    form.classList.add("ativo");
    masks.forEach((mask) => mask.classList.add("ativo"));
}

/**
 * Fecha o formulário e todas as máscaras existentes no documento.
 */
function hideForm() {
    if (!form) return;

    form.classList.remove("ativo");
    masks.forEach((mask) => mask.classList.remove("ativo"));
}

/*
 * Delegação de eventos: substitui os atributos onclick do HTML.
 * Isso permite que a política CSP bloqueie JavaScript inline.
 */
document.addEventListener("click", (event) => {
    const actionElement = event.target.closest("[data-action]");
    if (!actionElement) return;

    const action = actionElement.dataset.action;

    if (action === "show-form") {
        event.preventDefault();
        showForm();
    }

    if (action === "hide-form") {
        hideForm();
    }
});

/* Permite fechar o formulário com a tecla Escape, sem alterar o fluxo existente. */
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        hideForm();
    }
});

// Revelação palavra a palavra da frase do upsell ao entrar na tela:
// cada palavra sai do tom apagado para o texto cheio, em ordem de leitura.
// Sem JS (ou com movimento reduzido) a frase fica visível por padrão.

const tagline = document.querySelector<HTMLElement>("[data-lab-upsell-tagline]");

if (
  tagline &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
  typeof IntersectionObserver !== "undefined"
) {
  tagline.classList.add("will-reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.4, rootMargin: "0px 0px -12% 0px" },
  );
  observer.observe(tagline);
}

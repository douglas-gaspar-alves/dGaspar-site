type EventData = {
  aa_demo_step: { step: string };
  aa_offer_view: Record<string, never>;
  aa_faq_open: { index: string };
  aa_whatsapp_click: { position: string };
  aa_lead_open: { position: string };
  aa_lead_submit: { position: string; resultado: string };
};

export function trackAA<K extends keyof EventData>(event: K, data: EventData[K]) {
  try {
    void Promise.resolve(window.umami?.track(event, data)).catch(() => {});
  } catch {
    // A navegação funciona mesmo quando a medição é bloqueada.
  }
}

function menu(desktop: MediaQueryList) {
  const header = document.querySelector(".aa-header")!;
  const open = header.querySelector("button")!;
  const dialog = header.querySelector("dialog")!;
  const nav = header.querySelector("nav")!;
  if (!dialog.showModal) return;
  nav.querySelectorAll("a").forEach((link, i) => {
    link.style.setProperty("--delay", `${i * 60}ms`);
  });
  const layout = () => {
    if (dialog.open) dialog.close();
    open.hidden = desktop.matches;
    if (desktop.matches) header.insertBefore(nav, header.querySelector(".aa-jump"));
    else dialog.append(nav);
  };
  layout();
  desktop.addEventListener("change", layout);
  open.onclick = () => dialog.showModal();
  dialog.querySelector("button")!.onclick = () => dialog.close();
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "Tab") return;
    const first = dialog.querySelector("button")!;
    const last = nav.querySelector<HTMLAnchorElement>("a:last-child")!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  dialog.addEventListener("close", () => {
    if (!desktop.matches && document.activeElement === document.body) open.focus();
  });
  header.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href^='#']");
    if (!link) return;
    if (dialog.open) dialog.close();
    const title = document.getElementById(link.hash.slice(1))?.querySelector<HTMLElement>("h1,h2,h3");
    requestAnimationFrame(() => title?.focus({ preventScroll: true }));
  });
}

function demo(desktop: MediaQueryList, reduced: MediaQueryList) {
  const area = document.querySelector(".aa-demo");
  if (!area) return;
  const items = Array.from(area.querySelectorAll("details"));
  const sheets = items.map((item) => item.querySelector<HTMLElement>(".aa-sheet")!);
  const list = document.createElement("div");
  list.setAttribute("role", "tablist");
  list.setAttribute("aria-label", "Bases da agência");
  list.setAttribute("aria-orientation", "vertical");
  const pages = document.createElement("div");
  pages.className = "aa-pages";
  let current = 0;
  let animation: Animation | undefined;
  const select = (index: number, user = true) => {
    const changed = index !== current;
    current = index;
    if (desktop.matches) {
      tabs.forEach((tab, i) => {
        tab.tabIndex = i === index ? 0 : -1;
        tab.setAttribute("aria-selected", String(i === index));
        sheets[i].setAttribute("aria-hidden", String(i !== index));
        sheets[i].tabIndex = i === index ? 0 : -1;
      });
    }
    if (!user || (desktop.matches && !changed)) return;
    animation?.cancel();
    if (!reduced.matches) {
      animation = sheets[index].animate?.([{ opacity: 0.6, transform: "translateY(8px)" }, {}], {
        duration: 240,
        easing: "cubic-bezier(0.22,1,0.36,1)",
      });
    }
    trackAA("aa_demo_step", { step: String(index + 1) });
  };
  const tabs = items.map((item, i) => {
    const summary = item.querySelector("summary")!;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = summary.id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", sheets[i].id);
    for (const child of summary.childNodes) tab.append(child.cloneNode(true));
    tab.onclick = () => select(i);
    tab.onkeydown = (event) => {
      const last = items.length - 1;
      const keys: Record<string, number> = {
        ArrowDown: i === last ? 0 : i + 1,
        ArrowUp: i === 0 ? last : i - 1,
        Home: 0,
        End: last,
      };
      if (!Object.hasOwn(keys, event.key)) return;
      event.preventDefault();
      const index = keys[event.key];
      tabs[index].focus();
      select(index);
    };
    summary.addEventListener("click", () => {
      if (!item.open) select(i);
    });
    return tab;
  });
  list.append(...tabs);
  // Move as mesmas folhas para a grade. As inativas continuam reservando altura.
  const layout = () => {
    animation?.cancel();
    if (desktop.matches) {
      area.replaceChildren(list, pages);
      sheets.forEach((sheet, i) => {
        sheet.setAttribute("role", "tabpanel");
        sheet.setAttribute("aria-labelledby", tabs[i].id);
        pages.append(sheet);
      });
      select(current, false);
    } else {
      area.replaceChildren(...items);
      sheets.forEach((sheet, i) => {
        for (const key of ["role", "aria-labelledby", "aria-hidden", "tabindex"]) sheet.removeAttribute(key);
        items[i].append(sheet);
        items[i].open = i === current;
      });
    }
  };
  layout();
  desktop.addEventListener("change", layout);
}

function observe(reduced: MediaQueryList) {
  if (!("IntersectionObserver" in window)) return;
  const price = document.querySelector(".aa-price");
  const phrase = document.querySelector(".aa-phrase");
  const once = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      once.unobserve(entry.target);
      if (entry.target === price) trackAA("aa_offer_view", {});
      else if (!reduced.matches) entry.target.classList.add(entry.target === phrase ? "aa-lit" : "aa-enter");
    }
  });
  if (price) once.observe(price);
  if (!reduced.matches) {
    phrase?.classList.add("aa-waiting");
    phrase?.querySelectorAll<HTMLElement>("[data-word]").forEach((word, i) => {
      word.style.setProperty("--delay", `${i * 80}ms`);
    });
    if (phrase) once.observe(phrase);
    document
      .querySelectorAll("[data-aa-reveal]")
      .forEach((el) => once.observe(el));
  }
  const rows = Array.from(document.querySelectorAll(".aa-program li"));
  const reading = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting)
          rows.forEach((row) => row.classList.toggle("aa-current", row === entry.target));
      }
    },
    { rootMargin: "-35% 0px -50% 0px" },
  );
  rows.forEach((row) => reading.observe(row));
}

export function initMentoria() {
  const desktop = matchMedia("(width > 900px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  menu(desktop);
  demo(desktop, reduced);
  document.querySelectorAll(".aa-faq details").forEach((item, i) => {
    item.addEventListener("toggle", () => {
      if (item.hasAttribute("open")) trackAA("aa_faq_open", { index: String(i + 1) });
    });
  });
  document.querySelectorAll<HTMLElement>("[data-aa-position]").forEach((link) => {
    link.addEventListener("click", () =>
      trackAA("aa_whatsapp_click", { position: link.dataset.aaPosition! }),
    );
  });
  observe(reduced);
}

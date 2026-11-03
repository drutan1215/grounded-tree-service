/* Grounded Tree Service, site behaviour */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Header: solid after scrolling, hides on scroll down, returns on scroll up */
  const header = $("[data-header]");
  let lastY = scrollY;
  const onScroll = () => {
    const y = scrollY;
    header.classList.toggle("is-solid", y > 40);
    const hide = y > 240 && y > lastY && !document.body.classList.contains("nav-open") && !$(".has-menu.is-open");
    header.classList.toggle("is-hidden", hide);
    lastY = y;
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* Desktop services dropdown (hover handled in CSS; button for keyboard/touch) */
  $$(".has-menu").forEach((item) => {
    const btn = $(".nav__toggle", item);
    const set = (open) => {
      item.classList.toggle("is-open", open);
      btn.setAttribute("aria-expanded", String(open));
    };
    btn.addEventListener("click", () => set(!item.classList.contains("is-open")));
    item.addEventListener("focusout", (e) => {
      if (!item.contains(e.relatedTarget)) set(false);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        set(false);
        btn.focus();
      }
    });
  });

  /* Mobile navigation */
  const menuBtn = $("[data-menu-btn]");
  const mobileNav = $("[data-mobile-nav]");
  const setNav = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    mobileNav.hidden = !open;
    document.body.classList.toggle("nav-open", open);
    if (open) $("a", mobileNav)?.focus({ preventScroll: true });
  };
  menuBtn?.addEventListener("click", () => setNav(menuBtn.getAttribute("aria-expanded") !== "true"));
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
      setNav(false);
      menuBtn.focus();
    }
  });
  matchMedia("(min-width: 1181px)").addEventListener("change", (e) => e.matches && setNav(false));

  /* Reveal on scroll */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("is-in");
            io.unobserve(en.target);
          }
        }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("is-in"));
  }

  /* Home: service index swaps the image on hover / focus */
  const index = $("[data-svc-index]");
  if (index) {
    const rows = $$("[data-svc]", index);
    const imgs = $$("[data-svc-img]", index);
    const activate = (slug) => {
      rows.forEach((r) => r.classList.toggle("is-active", r.dataset.svc === slug));
      imgs.forEach((i) => i.classList.toggle("is-active", i.dataset.svcImg === slug));
    };
    rows.forEach((r) => {
      r.addEventListener("mouseenter", () => activate(r.dataset.svc));
      r.addEventListener("focusin", () => activate(r.dataset.svc));
    });
    activate(rows[0]?.dataset.svc);
  }

  /* Our Work: filters + lightbox */
  const grid = $("[data-gallery]");
  if (grid) {
    const filters = $$("[data-filter]");
    filters.forEach((btn) =>
      btn.addEventListener("click", () => {
        const cat = btn.dataset.filter;
        filters.forEach((b) => {
          const on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        $$(".gallery__item", grid).forEach((item) => {
          item.hidden = cat !== "All" && item.dataset.cat !== cat;
          item.classList.add("is-in");
        });
      })
    );

    const dialog = $("[data-lightbox-dialog]");
    const data = JSON.parse($("#lightbox-data").textContent);
    const lbImg = $("[data-lightbox-img]", dialog);
    const lbCap = $("[data-lightbox-cap]", dialog);
    let pos = 0;
    const visible = () => data.filter((d) => !$(`[data-lightbox="${d.i}"]`).closest(".gallery__item").hidden);
    const show = (p) => {
      const list = visible();
      pos = (p + list.length) % list.length;
      lbImg.src = list[pos].src;
      lbImg.alt = list[pos].caption;
      lbCap.textContent = list[pos].caption;
    };
    $$("[data-lightbox]").forEach((btn) =>
      btn.addEventListener("click", () => {
        const i = +btn.dataset.lightbox;
        show(visible().findIndex((d) => d.i === i));
        dialog.showModal();
      })
    );
    $("[data-lightbox-close]", dialog).addEventListener("click", () => dialog.close());
    $("[data-lightbox-prev]", dialog).addEventListener("click", () => show(pos - 1));
    $("[data-lightbox-next]", dialog).addEventListener("click", () => show(pos + 1));
    dialog.addEventListener("click", (e) => e.target === dialog && dialog.close());
    dialog.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") show(pos - 1);
      if (e.key === "ArrowRight") show(pos + 1);
    });
  }

  /* Contact form: validates, then posts to the configured endpoint or opens a pre-filled email */
  const form = $("[data-contact-form]");
  if (form) {
    const status = $("[data-form-status]", form);
    const clearError = (field) => {
      field.classList.remove("is-invalid");
      $(".field__error", field)?.remove();
      $("input, textarea", field)?.removeAttribute("aria-invalid");
    };
    form.addEventListener("input", (e) => {
      const field = e.target.closest(".field");
      if (field) clearError(field);
    });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      let firstBad = null;
      $$("[required]", form).forEach((input) => {
        const field = input.closest(".field");
        clearError(field);
        if (!input.checkValidity() || !input.value.trim()) {
          field.classList.add("is-invalid");
          input.setAttribute("aria-invalid", "true");
          const msg = document.createElement("p");
          msg.className = "field__error";
          msg.id = `${input.id}-error`;
          msg.textContent = input.type === "email" && input.value ? "Please enter a valid email address." : "This field is required.";
          input.setAttribute("aria-describedby", msg.id);
          field.append(msg);
          firstBad ||= input;
        }
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }
      const fd = new FormData(form);
      if (fd.get("_gotcha")) return;
      const endpoint = form.dataset.endpoint;
      const btn = $("button[type=submit]", form);
      if (endpoint) {
        btn.disabled = true;
        status.textContent = "Sending…";
        try {
          const res = await fetch(endpoint, { method: "POST", body: fd, headers: { Accept: "application/json" } });
          if (!res.ok) throw new Error(res.statusText);
          form.reset();
          status.textContent = "Thank you. Your message has been sent and we’ll be in touch shortly.";
          window.gtag?.("event", "generate_lead", { method: "contact_form" });
        } catch {
          status.textContent = "Sorry, something went wrong. Please call (330) 704-1610 or email clarissa@groundedtreeservices.com.";
        } finally {
          btn.disabled = false;
        }
        return;
      }
      const lines = [
        `Name: ${fd.get("name")}`,
        `Phone: ${fd.get("phone")}`,
        `Email: ${fd.get("email")}`,
        fd.get("location") && `Location: ${fd.get("location")}`,
        `Service: ${fd.get("service") || "Not sure yet"}`,
        "",
        fd.get("message"),
      ].filter((l) => l !== null && l !== "" && l !== false);
      const subject = `Website enquiry${fd.get("service") ? `: ${fd.get("service")}` : ""}`;
      location.href = `mailto:clarissa@groundedtreeservices.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
      status.textContent = "Your email app should open with your message ready to send. If it doesn’t, call (330) 704-1610.";
      window.gtag?.("event", "generate_lead", { method: "contact_form_email" });
    });
  }

  /* Track estimate-portal clicks */
  $$("[data-estimate]").forEach((a) =>
    a.addEventListener("click", () => window.gtag?.("event", "generate_lead", { method: "jobber_request" }))
  );

  /* Mobile sticky CTA: appears after the first screen, steps aside for the CTA band + footer */
  const sticky = $("[data-sticky-cta]");
  if (sticky && "IntersectionObserver" in window) {
    const blockers = new Set();
    let pastFold = false;
    const update = () => sticky.classList.toggle("is-visible", pastFold && blockers.size === 0);
    addEventListener(
      "scroll",
      () => {
        pastFold = scrollY > innerHeight * 0.6;
        update();
      },
      { passive: true }
    );
    const bo = new IntersectionObserver((entries) => {
      entries.forEach((en) => (en.isIntersecting ? blockers.add(en.target) : blockers.delete(en.target)));
      update();
    });
    $$(".cta-band, .site-footer, .contact__card--primary, .form").forEach((el) => bo.observe(el));
  }
})();

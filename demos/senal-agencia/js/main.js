// =========================================================
// SEÑAL, AGENCIA DE MARKETING — main.js
// Un solo archivo para todo el sitio. Cada función revisa si
// su sección existe en la página antes de hacer algo, así el
// mismo script funciona en index.html y en pages/*.html.
//
// 1. Menú mobile y header              (todas las páginas)
// 2. Onda del hero: de ruido a señal   (inicio)
// 3. Galería con visor                 (inicio)
// 4. Diagnóstico en tres preguntas     (diagnóstico)
// 5. Formulario de contacto            (contacto)
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initWave();
  initGallery();
  initQuiz();
  initContactForm();
});

/* ---------- 1. Menú mobile y header ---------- */
function initNav() {
  const header = document.getElementById("header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  if (!header || !toggle || !nav) return;

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- 2. Onda: ruido a la izquierda, señal limpia a la derecha ---------- */
function initWave() {
  const svg = document.querySelector(".wave");
  const path = document.getElementById("wave-path");
  if (!svg || !path) return;
  const WIDTH = 1200;
  const MID = 80;

  // Generador pseudoaleatorio con semilla: la onda sale igual en cada visita
  let seed = 7;
  const random = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };

  const points = [];
  for (let x = 0; x <= WIDTH; x += 5) {
    const t = x / WIDTH;
    const clean = t * t * (3 - 2 * t); // suaviza la transición (smoothstep)
    const noise = (random() - 0.5) * 2 * 62 * (1 - clean);
    const signal = Math.sin(x / 26) * 46 * clean;
    points.push(`${x} ${(MID + noise + signal).toFixed(1)}`);
  }
  path.setAttribute("d", `M${points.join(" L")}`);

  // Animación de trazo, solo si la persona no pidió reducir movimiento
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const length = Math.ceil(path.getTotalLength());
  svg.style.setProperty("--len", length);
  svg.classList.add("is-ready");
  requestAnimationFrame(() => requestAnimationFrame(() => svg.classList.add("is-drawn")));
}

/* ---------- 3. Galería con visor ---------- */
function initGallery() {
  const gallery = document.querySelector("[data-gallery]");
  const dialog = document.getElementById("lightbox");
  if (!gallery || !dialog) return;

  const items = [...gallery.querySelectorAll(".gallery__open")];
  const image = dialog.querySelector(".lightbox__img");
  const caption = dialog.querySelector("[data-lightbox-caption]");
  let current = 0;
  let opener = null;

  const show = (index) => {
    // El índice da la vuelta: después de la última viene la primera
    current = (index + items.length) % items.length;
    const item = items[current];
    image.src = item.dataset.full;
    image.alt = item.querySelector("img").alt;
    caption.textContent = `${item.querySelector(".gallery__caption").textContent} (${current + 1} de ${items.length})`;
  };

  items.forEach((item, i) => {
    item.addEventListener("click", () => {
      opener = item;
      show(i);
      dialog.showModal();
    });
  });

  dialog.addEventListener("click", (e) => {
    const action = e.target.closest("[data-lightbox]")?.dataset.lightbox;
    if (action === "prev") show(current - 1);
    if (action === "next") show(current + 1);
    if (action === "close" || e.target === dialog) dialog.close(); // clic afuera también cierra
  });

  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") show(current - 1);
    if (e.key === "ArrowRight") show(current + 1);
  });

  // Al cerrar, el foco vuelve a la foto que se abrió
  dialog.addEventListener("close", () => opener?.focus());
}

/* ---------- 4. Diagnóstico ---------- */
const PLANS = {
  find: {
    plan: "Plan Alcance",
    why: "Tu prioridad es que te conozca más gente que ya busca lo que vendés.",
    includes: ["Campañas en Meta y Google por etapa", "SEO local y perfil de negocio", "Reporte mensual con costo por cliente"],
  },
  convert: {
    plan: "Plan Conversión",
    why: "Ya tenés visitas: el trabajo está en que más de esas personas compren.",
    includes: ["Landing page nueva o rediseñada", "Pruebas A/B de mensajes y ofertas", "Optimización de las campañas que ya tenés"],
  },
  retain: {
    plan: "Plan Recompra",
    why: "Conseguir un cliente nuevo cuesta más que hacer volver a uno que ya te compró.",
    includes: ["Flujos de email y WhatsApp automáticos", "Segmentación de clientes en tu CRM", "Campañas para fechas clave"],
  },
};

// Precio mensual según la inversión actual en publicidad
const PRICES = ["$480.000", "$690.000", "$950.000"];

const TEAM_NOTES = {
  me: "Nos ocupamos de todo y vos solo aprobás.",
  inhouse: "Trabajamos junto a tu equipo y le dejamos todo documentado.",
  agency: "Arrancamos con una auditoría de lo que ya está funcionando, antes de cambiar nada.",
};

function initQuiz() {
  const form = document.getElementById("quiz-form");
  if (!form) return;
  const steps = [...form.querySelectorAll(".quiz__step")];
  const bar = document.getElementById("quiz-bar");
  const count = document.getElementById("quiz-count");
  const back = document.getElementById("quiz-back");
  const hint = document.getElementById("quiz-hint");
  const result = document.getElementById("quiz-result");
  const restart = document.getElementById("quiz-restart");
  const field = (key) => result.querySelector(`[data-result="${key}"]`);
  let current = 0;

  const showStep = (index) => {
    current = index;
    steps.forEach((step, i) => (step.hidden = i !== index));
    bar.style.width = `${((index + 1) / steps.length) * 100}%`;
    count.textContent = `Pregunta ${index + 1} de ${steps.length}`;
    back.hidden = index === 0;
    hint.textContent = index === 0 ? "Elegí una opción para seguir." : "";
  };

  const showResult = () => {
    const data = Object.fromEntries(new FormData(form));
    const plan = PLANS[data.goal];

    field("plan").textContent = plan.plan;
    field("why").textContent = `${plan.why} ${TEAM_NOTES[data.team]}`;
    field("includes").innerHTML = plan.includes.map((item) => `<li>${item}</li>`).join("");
    field("price").textContent = PRICES[Number(data.budget)];

    form.hidden = true;
    count.textContent = "Listo";
    bar.style.width = "100%";
    result.hidden = false;
    result.focus();
  };

  // Al elegir una opción se avanza solo
  form.addEventListener("change", () => {
    if (current < steps.length - 1) {
      showStep(current + 1);
      steps[current].querySelector("input").focus();
    } else {
      showResult();
    }
  });

  back.addEventListener("click", () => {
    showStep(current - 1);
    steps[current].querySelector("input:checked, input").focus();
  });

  restart.addEventListener("click", () => {
    form.reset();
    form.hidden = false;
    result.hidden = true;
    showStep(0);
    steps[0].querySelector("input").focus();
  });

  form.addEventListener("submit", (e) => e.preventDefault());
  showStep(0);
}

/* ---------- 5. Formulario de contacto ---------- */
const CONTACT_RULES = {
  name: (v) => (v.trim().length >= 2 ? "" : "Escribí tu nombre."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Revisá el email: falta la @ o el dominio."),
  company: (v) => (v.trim().length >= 2 ? "" : "Escribí el nombre de tu empresa o marca."),
  need: (v) => (v ? "" : "Elegí qué necesitás resolver."),
};

function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const success = document.getElementById("form-success");

  const validateField = (name) => {
    const input = form.elements[name];
    const message = CONTACT_RULES[name](input.value);
    const error = document.getElementById(`${name}-error`);
    error.textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
    if (message) input.setAttribute("aria-describedby", error.id);
    else input.removeAttribute("aria-describedby");
    return !message;
  };

  // Valida al salir de cada campo
  Object.keys(CONTACT_RULES).forEach((name) => {
    form.elements[name].addEventListener("blur", () => validateField(name));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(CONTACT_RULES).map(validateField);
    if (results.includes(false)) {
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    // Guardamos la consulta (simulación de envío)
    const request = Object.fromEntries(new FormData(form));
    request.date = new Date().toISOString();
    try {
      const list = JSON.parse(localStorage.getItem("senal-consultas")) || [];
      list.push(request);
      localStorage.setItem("senal-consultas", JSON.stringify(list));
    } catch {
      /* sin almacenamiento disponible */
    }

    const firstName = request.name.trim().split(" ")[0];
    success.textContent = `Gracias, ${firstName}. Te escribimos a ${request.email} en el día para coordinar la llamada.`;
    success.hidden = false;
    success.focus();
    form.reset();
  });
}
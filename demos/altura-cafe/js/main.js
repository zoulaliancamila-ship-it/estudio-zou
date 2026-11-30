// =========================================================
// ALTURA, CAFÉ DE ESPECIALIDAD — main.js
// Un solo archivo para todo el sitio. Cada función revisa si
// su sección existe en la página antes de hacer algo, así el
// mismo script funciona en index.html y en pages/*.html.
//
// 1. Menú mobile y header          (todas las páginas)
// 2. Reservas de café en grano     (inicio y café en grano)
// 3. Galería con visor             (inicio)
// 4. Calculador de receta          (receta en casa)
// 5. Pestañas de la carta          (carta)
// 6. Horarios: "abierto ahora"     (visitanos)
// =========================================================

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initReservations();
  initGallery();
  initRecipe();
  initTabs();
  initOpenStatus();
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
  nav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 10);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
}

/* ---------- 2. Reservas (localStorage) ---------- */
const STORAGE_KEY = "altura-reservas";

function getReservations() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveReservations(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* sin almacenamiento disponible: la reserva vale solo para esta visita */
  }
}

function initReservations() {
  const counter = document.querySelector("[data-reserved-count]");
  const buttons = document.querySelectorAll("[data-reserve]");
  let reservations = getReservations();

  const render = () => {
    // El contador del header está en todas las páginas
    if (counter) counter.textContent = reservations.length;
    buttons.forEach((btn) => {
      const done = reservations.includes(btn.dataset.reserve);
      if (!btn.dataset.label) btn.dataset.label = btn.textContent;
      btn.classList.toggle("is-done", done);
      btn.setAttribute("aria-pressed", String(done));
      btn.textContent = done ? "Reservado" : btn.dataset.label;
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const origin = btn.dataset.reserve;
      if (reservations.includes(origin)) {
        reservations = reservations.filter((item) => item !== origin);
        showToast(`Quitaste ${origin} de tus reservas.`);
      } else {
        reservations.push(origin);
        showToast(`Reservaste 250 g de ${origin}. Lo retirás en el local.`);
      }
      saveReservations(reservations);
      render();
    });
  });

  render();
}

let toastTimer;
function showToast(message) {
  const toast = document.querySelector("[data-toast]");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3200);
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
    const thumb = item.querySelector("img");
    image.src = item.dataset.full;
    image.alt = thumb.alt;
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

/* ---------- 4. Calculador de receta ---------- */
const METHODS = {
  v60: { ratio: 16, grind: "Media fina", temp: 94, time: "2:45" },
  chemex: { ratio: 15, grind: "Media gruesa", temp: 94, time: "4:00" },
  prensa: { ratio: 12, grind: "Gruesa", temp: 95, time: "4:00" },
  aeropress: { ratio: 14, grind: "Fina", temp: 88, time: "1:45" },
};
const ML_PER_CUP = 200;

function initRecipe() {
  const form = document.getElementById("calc");
  if (!form) return;
  const cupsOut = document.getElementById("cups-out");
  const out = (key) => form.querySelector(`[data-out="${key}"]`);

  const update = () => {
    const data = new FormData(form);
    const method = METHODS[data.get("method")];
    const cups = Number(data.get("cups"));
    const water = cups * ML_PER_CUP;
    // Redondeo a medio gramo, como en una balanza de barra
    const coffee = Math.round((water / method.ratio) * 2) / 2;

    cupsOut.textContent = cups;
    out("coffee").textContent = coffee.toLocaleString("es-AR");
    out("water").textContent = water;
    out("grind").textContent = method.grind;
    out("temp").textContent = method.temp;
    out("time").textContent = method.time;
  };

  form.addEventListener("input", update);
  form.addEventListener("submit", (e) => e.preventDefault());
  update();
}

/* ---------- 5. Pestañas accesibles ---------- */
function initTabs() {
  const tabs = [...document.querySelectorAll('[role="tab"]')];
  if (!tabs.length) return;

  const select = (tab) => {
    tabs.forEach((t) => {
      const active = t === tab;
      t.setAttribute("aria-selected", String(active));
      t.tabIndex = active ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !active;
    });
    tab.focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") select(tabs[(i + 1) % tabs.length]);
      if (e.key === "ArrowLeft") select(tabs[(i - 1 + tabs.length) % tabs.length]);
    });
  });
}

/* ---------- 6. Abierto ahora ---------- */
// Horarios por día de la semana (0 = domingo). [apertura, cierre] en horas.
const HOURS = {
  0: [9, 14],
  1: [8, 19],
  2: [8, 19],
  3: [8, 19],
  4: [8, 19],
  5: [8, 19],
  6: [9, 20],
};

function initOpenStatus() {
  const status = document.querySelector("[data-open-status]");
  if (!status) return;

  const now = new Date();
  const day = now.getDay();
  const hour = now.getHours() + now.getMinutes() / 60;
  const [open, close] = HOURS[day];

  // Marcar la fila de hoy en la tabla
  document.querySelectorAll(".hours tr").forEach((row) => {
    const days = row.dataset.days.split(",").map(Number);
    row.classList.toggle("is-today", days.includes(day));
  });

  if (hour >= open && hour < close) {
    status.textContent = `Abierto ahora. Hoy cerramos a las ${close} h.`;
    status.classList.add("is-open");
  } else {
    const nextOpen = hour < open ? `Hoy abrimos a las ${open} h.` : `Mañana abrimos a las ${HOURS[(day + 1) % 7][0]} h.`;
    status.textContent = `Ahora estamos cerrados. ${nextOpen}`;
    status.classList.add("is-closed");
  }
}

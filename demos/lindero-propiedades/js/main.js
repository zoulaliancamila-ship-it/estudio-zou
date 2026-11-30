// =========================================================
// LINDERO, PROPIEDADES DE AUTOR — main.js
// Un solo archivo para todo el sitio. Cada función revisa si
// su sección existe en la página antes de hacer algo, así el
// mismo script funciona en index.html y en pages/*.html.
//
// 1. Menú mobile y header          (todas las páginas)
// 2. Galería con visor             (inicio)
// 3. Propiedades: filtros, render  (propiedades)
//    y guardadas en localStorage
// 4. Formulario de tasación        (vender)
// =========================================================

/* ---------- Datos ---------- */
// Cada propiedad es un objeto; el listado se genera desde este array.
const PROPERTIES = [
  { id: "los-ceibos", title: "Casa Los Ceibos", zone: "San Isidro", type: "casa", m2: 620, bedrooms: 4, price: 1450000, img: "1600596542815-ffad4c1539a9", alt: "Casa moderna con jardín iluminada al atardecer" },
  { id: "el-golf", title: "Casa El Golf", zone: "Nordelta", type: "casa", m2: 480, bedrooms: 4, price: 980000, img: "1600585154340-be6161a56a0c", alt: "Fachada contemporánea con piscina y deck de madera" },
  { id: "medanos", title: "Casa Médanos", zone: "José Ignacio", type: "casa", m2: 540, bedrooms: 4, price: 2300000, img: "1512917774080-9991f1c4c750", alt: "Casa blanca de líneas puras con piscina" },
  { id: "piso-alvear", title: "Piso Alvear", zone: "Palermo Chico", type: "departamento", m2: 310, bedrooms: 3, price: 1180000, img: "1600566753190-17f0baa2a6c3", alt: "Living luminoso con sillones claros" },
  { id: "del-lago", title: "Casa del Lago", zone: "Nordelta", type: "casa", m2: 410, bedrooms: 4, price: 870000, img: "1580587771525-78b9dba3b914", alt: "Casa de dos plantas con fachada clara" },
  { id: "libertador", title: "Dúplex Libertador", zone: "Palermo Chico", type: "departamento", m2: 260, bedrooms: 3, price: 940000, img: "1600210492486-724fe5c67fb0", alt: "Ambiente principal con ventanales y madera" },
  { id: "barranca", title: "Casa Barranca", zone: "San Isidro", type: "casa", m2: 700, bedrooms: 5, price: 1890000, img: "1564013799919-ab600027ffc6", alt: "Casa con techo a dos aguas y jardín al frente" },
  { id: "bahia", title: "Penthouse Bahía", zone: "Nordelta", type: "departamento", m2: 220, bedrooms: 3, price: 690000, img: "1600047509807-ba8f99d2cdde", alt: "Interior de diseño con cocina integrada" },
];

const imgUrl = (id, w = 800) => `https://images.unsplash.com/photo-${id}?w=${w}&q=70&auto=format&fit=crop`;
const formatUSD = (n) => `USD ${n.toLocaleString("es-AR")}`;

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initGallery();
  initListings();
  initAppraisalForm();
});

/* ---------- 1. Menú mobile y header ---------- */
function initNav() {
  const header = document.getElementById("header");
  const toggle = document.querySelector(".nav-toggle");
  const label = toggle.querySelector(".nav-toggle__label");
  const nav = document.getElementById("nav");
  const hero = document.querySelector(".hero");
  if (!header || !toggle || !nav) return;

  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    header.classList.toggle("menu-open", open);
    label.textContent = open ? "Cerrar" : "Menú";
  };

  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));

  // Solo en el inicio: el header pasa a sólido cuando el hero sale de la pantalla.
  // Las páginas internas ya traen el header sólido (.header--solid) desde el HTML.
  if (!hero) return;
  const observer = new IntersectionObserver(
    ([entry]) => header.classList.toggle("is-scrolled", !entry.isIntersecting),
    { rootMargin: "-80px 0px 0px 0px" }
  );
  observer.observe(hero);
}

/* ---------- 2. Galería con visor ---------- */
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

/* ---------- 3. Propiedades + guardadas ---------- */
const SAVED_KEY = "lindero-guardadas";

const loadSaved = () => {
  try {
    return new Set(JSON.parse(localStorage.getItem(SAVED_KEY)) || []);
  } catch {
    return new Set();
  }
};

const storeSaved = (set) => {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify([...set]));
  } catch {
    /* sin almacenamiento: se guarda solo durante esta visita */
  }
};

function initListings() {
  const form = document.getElementById("filters");
  if (!form) return;
  const grid = document.getElementById("listings");
  const empty = document.getElementById("empty");
  const count = document.getElementById("results-count");
  const priceOut = document.getElementById("f-price-out");
  const savedCount = document.querySelector("[data-saved-count]");
  const saved = loadSaved();

  const cardTemplate = (p) => `
    <li class="card">
      <div class="card__media">
        <img src="${imgUrl(p.img)}" alt="${p.alt}" width="800" height="1000" loading="lazy">
        <button class="card__save" type="button" data-save="${p.id}" aria-pressed="${saved.has(p.id)}" aria-label="Guardar ${p.title}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>
        </button>
      </div>
      <div>
        <p class="card__zone">${p.zone}</p>
        <h3 class="card__title">${p.title}</h3>
      </div>
      <p class="card__specs">
        <span>${p.m2} m²</span>
        <span>${p.bedrooms} dormitorios</span>
        <span>${p.type === "casa" ? "Casa" : "Departamento"}</span>
      </p>
      <p class="card__price">${formatUSD(p.price)}</p>
    </li>`;

  const render = () => {
    const data = new FormData(form);
    const zone = data.get("zone");
    const type = data.get("type");
    const maxPrice = Number(data.get("price"));
    const onlySaved = data.get("saved") === "on";

    priceOut.textContent = formatUSD(maxPrice);
    savedCount.textContent = saved.size;

    const results = PROPERTIES.filter(
      (p) =>
        (zone === "todas" || p.zone === zone) &&
        (type === "todos" || p.type === type) &&
        p.price <= maxPrice &&
        (!onlySaved || saved.has(p.id))
    );

    grid.innerHTML = results.map(cardTemplate).join("");
    empty.hidden = results.length > 0;
    count.textContent = results.length === 1 ? "1 propiedad" : `${results.length} propiedades`;
  };

  // Delegación de eventos: un solo listener para todos los botones "guardar"
  grid.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-save]");
    if (!btn) return;
    const id = btn.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    storeSaved(saved);
    btn.setAttribute("aria-pressed", String(saved.has(id)));
    savedCount.textContent = saved.size;
    // Si está activo "solo guardadas", al quitar una hay que volver a filtrar
    if (form.elements.saved.checked) render();
  });

  document.querySelector("[data-reset]").addEventListener("click", () => {
    form.reset();
    render();
  });

  form.addEventListener("input", render);
  form.addEventListener("submit", (e) => e.preventDefault());
  render();
}

/* ---------- 4. Formulario de tasación ---------- */
const RULES = {
  name: (v) => (v.trim().length >= 3 ? "" : "Escribí tu nombre y apellido."),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Revisá el email: falta la @ o el dominio."),
  phone: (v) => (v.replace(/\D/g, "").length >= 8 ? "" : "El teléfono necesita al menos 8 números."),
  zone: (v) => (v ? "" : "Elegí la zona de la propiedad."),
};

function initAppraisalForm() {
  const form = document.getElementById("appraisal-form");
  if (!form) return;
  const success = document.getElementById("form-success");

  const validateField = (name) => {
    const input = form.elements[name];
    const message = RULES[name](input.value);
    const error = document.getElementById(`${name}-error`);
    error.textContent = message;
    input.setAttribute("aria-invalid", String(Boolean(message)));
    if (message) input.setAttribute("aria-describedby", error.id);
    else input.removeAttribute("aria-describedby");
    return !message;
  };

  // Valida al salir de cada campo
  Object.keys(RULES).forEach((name) => {
    form.elements[name].addEventListener("blur", () => validateField(name));
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const results = Object.keys(RULES).map(validateField);
    if (results.includes(false)) {
      form.querySelector('[aria-invalid="true"]').focus();
      return;
    }

    // Guardamos la solicitud (simulación de envío)
    const request = Object.fromEntries(new FormData(form));
    request.date = new Date().toISOString();
    try {
      const list = JSON.parse(localStorage.getItem("lindero-solicitudes")) || [];
      list.push(request);
      localStorage.setItem("lindero-solicitudes", JSON.stringify(list));
    } catch {
      /* sin almacenamiento disponible */
    }

    const firstName = request.name.trim().split(" ")[0];
    success.textContent = `Gracias, ${firstName}. Recibimos tu pedido de tasación en ${request.zone}. Un asesor te escribe a ${request.email} dentro de las próximas 48 h.`;
    success.hidden = false;
    success.focus();
    form.reset();
  });
}

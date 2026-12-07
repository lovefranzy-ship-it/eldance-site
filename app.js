const byId = (id) => document.getElementById(id);
const toast = document.querySelector(".toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
}

// Hero photo slider
const heroSlider = byId("hero-slider");
const heroSlides = [...(heroSlider?.querySelectorAll("[data-hero-slide]") || [])];
const heroDots = [...(heroSlider?.querySelectorAll("[data-hero-dot]") || [])];
let heroIndex = 0;
let heroTimer;
function showHeroSlide(index) {
  if (!heroSlides.length) return;
  heroIndex = (index + heroSlides.length) % heroSlides.length;
  heroSlides.forEach((slide, i) => {
    const active = i === heroIndex;
    slide.classList.toggle("is-active", active);
    slide.setAttribute("aria-hidden", String(!active));
  });
  heroDots.forEach((dot, i) => {
    const active = i === heroIndex;
    dot.classList.toggle("is-active", active);
    if (active) dot.setAttribute("aria-current", "true");
    else dot.removeAttribute("aria-current");
  });
}
heroDots.forEach((dot) => dot.addEventListener("click", () => showHeroSlide(Number(dot.dataset.heroDot))));
if (heroSlides.length > 1 && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroTimer = window.setInterval(() => {
    if (!document.hidden && !heroSlider.matches(":hover") && !heroSlider.contains(document.activeElement)) showHeroSlide(heroIndex + 1);
  }, 6200);
}
heroSlider?.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") { event.preventDefault(); showHeroSlide(heroIndex + 1); }
  if (event.key === "ArrowLeft") { event.preventDefault(); showHeroSlide(heroIndex - 1); }
});
let heroTouchStart = null;
heroSlider?.addEventListener("pointerdown", (event) => {
  heroTouchStart = event.pointerType === "touch" ? event.clientX : null;
}, { passive: true });
heroSlider?.addEventListener("pointerup", (event) => {
  if (heroTouchStart === null) return;
  const distance = event.clientX - heroTouchStart;
  if (Math.abs(distance) > 48) showHeroSlide(heroIndex + (distance < 0 ? 1 : -1));
  heroTouchStart = null;
}, { passive: true });

// Mobile navigation
const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle?.addEventListener("click", () => {
  const opened = document.body.classList.toggle("menu-open");
  menuToggle.setAttribute("aria-expanded", String(opened));
  menuToggle.setAttribute("aria-label", opened ? "Закрыть меню" : "Открыть меню");
});
mainNav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
  document.body.classList.remove("menu-open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

// Photo / video switcher
const mediaTabs = [...document.querySelectorAll("[data-media-tab]")];
const photoPanel = byId("photo-panel");
const videoPanel = byId("video-panel");
function selectMediaTab(name) {
  mediaTabs.forEach((button) => {
    const active = button.dataset.mediaTab === name;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-selected", String(active));
  });
  photoPanel.hidden = name !== "photos";
  videoPanel.hidden = name !== "videos";
  photoPanel.classList.toggle("is-active", name === "photos");
  videoPanel.classList.toggle("is-active", name === "videos");
}
mediaTabs.forEach((button) => button.addEventListener("click", () => selectMediaTab(button.dataset.mediaTab)));
document.querySelectorAll("[data-open-video]").forEach((link) => link.addEventListener("click", () => selectMediaTab("videos")));

// Category filters
const galleryCards = [...document.querySelectorAll(".gallery-card")];
const filterButtons = [...document.querySelectorAll("[data-photo-filter]")];
filterButtons.forEach((button) => button.addEventListener("click", () => {
  const category = button.dataset.photoFilter;
  filterButtons.forEach((item) => item.classList.toggle("is-active", item === button));
  galleryCards.forEach((card) => {
    const visible = category === "all" || card.dataset.category.split(" ").includes(category);
    card.hidden = !visible;
  });
}));

// Horizontal carousel indicators
function connectDots(track, selector, indexAttribute) {
  if (!track) return;
  const dots = [...document.querySelectorAll(selector)];
  const cards = [...track.children];
  const update = () => {
    if (!cards.length || !dots.length) return;
    const current = Math.round(track.scrollLeft / Math.max(1, cards[0].getBoundingClientRect().width + 16));
    dots.forEach((dot, index) => dot.classList.toggle("is-active", index === Math.min(current, dots.length - 1)));
  };
  track.addEventListener("scroll", () => window.requestAnimationFrame(update), { passive: true });
  dots.forEach((dot) => dot.addEventListener("click", () => {
    const index = Number(dot.getAttribute(indexAttribute));
    cards[index]?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "start" });
  }));
  window.addEventListener("resize", update);
}
connectDots(byId("gallery"), "[data-photo-dot]", "data-photo-dot");
connectDots(byId("events-track"), "[data-event-dot]", "data-event-dot");
connectDots(byId("reviews-track"), "[data-review-dot]", "data-review-dot");

// Full-size photo viewer
const lightbox = byId("lightbox");
const lightboxImage = lightbox?.querySelector("img");
const lightboxCaption = lightbox?.querySelector("p");
let currentPhoto = 0;
function visiblePhotoCards() { return galleryCards.filter((card) => !card.hidden); }
function showLightboxPhoto(index) {
  const cards = visiblePhotoCards();
  if (!cards.length || !lightboxImage) return;
  currentPhoto = (index + cards.length) % cards.length;
  const card = cards[currentPhoto];
  lightboxImage.src = `assets/${card.dataset.photo}`;
  lightboxImage.alt = card.querySelector("img")?.alt || "Фотография ансамбля «Эльданс»";
  lightboxCaption.textContent = card.querySelector(".gallery-caption")?.textContent || "";
}
galleryCards.forEach((card) => card.addEventListener("click", () => {
  const cards = visiblePhotoCards();
  showLightboxPhoto(cards.indexOf(card));
  lightbox?.showModal();
}));
lightbox?.querySelector(".lightbox-close")?.addEventListener("click", () => lightbox.close());
lightbox?.querySelector(".lightbox-prev")?.addEventListener("click", () => showLightboxPhoto(currentPhoto - 1));
lightbox?.querySelector(".lightbox-next")?.addEventListener("click", () => showLightboxPhoto(currentPhoto + 1));
lightbox?.addEventListener("click", (event) => { if (event.target === lightbox) lightbox.close(); });

// Schedule age filters
const scheduleFilters = [...document.querySelectorAll("[data-age]")];
const scheduleRows = [...document.querySelectorAll("[data-age-group]")];
scheduleFilters.forEach((button) => button.addEventListener("click", () => {
  scheduleFilters.forEach((item) => item.classList.toggle("is-active", item === button));
  const age = button.dataset.age;
  scheduleRows.forEach((row) => {
    row.hidden = age !== "all" && !row.dataset.ageGroup.split(" ").includes(age);
  });
}));

// Sign-up form: a visual prototype, no data is sent to a server.
byId("signup-form")?.addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("Спасибо! Форма готова к подключению к отправке заявок.");
  event.currentTarget.reset();
});

// Payment choice and total
const paymentChecks = {
  tuition: document.querySelector('[name="tuition-check"]'),
  donation: document.querySelector('[name="donation-check"]'),
};
const paymentDialog = byId("payment-dialog");
const paymentTotal = byId("payment-total");
const paymentForm = byId("payment-form");
const studentInput = paymentForm?.elements.namedItem("student");
const formatRubles = (amount) => `${new Intl.NumberFormat("ru-RU").format(amount)} ₽`;

function updateStudentRequirement() {
  if (studentInput) studentInput.required = Boolean(paymentChecks.tuition?.checked);
}

function selectedAmount(kind) {
  const choice = document.querySelector(`[data-choice="${kind}"]`);
  const active = choice?.querySelector(".amount-chip.is-active");
  if (!active) return 0;
  if (active.dataset.value === "custom") {
    return Number(choice.querySelector(`[data-custom="${kind}"]`)?.value || 0);
  }
  return Number(active.dataset.value || 0);
}

function updatePaymentTotal() {
  const total = Object.entries(paymentChecks).reduce((sum, [kind, input]) => sum + (input.checked ? selectedAmount(kind) : 0), 0);
  paymentTotal.textContent = formatRubles(total);
}

document.querySelectorAll(".amount-chip").forEach((button) => button.addEventListener("click", () => {
  const kind = button.dataset.amount;
  const choice = document.querySelector(`[data-choice="${kind}"]`);
  choice.querySelectorAll(".amount-chip").forEach((chip) => chip.classList.toggle("is-active", chip === button));
  const custom = choice.querySelector(`[data-custom="${kind}"]`);
  const isCustom = button.dataset.value === "custom";
  custom.hidden = !isCustom;
  if (isCustom) custom.focus();
  updatePaymentTotal();
}));
Object.values(paymentChecks).forEach((input) => input.addEventListener("change", () => {
  updateStudentRequirement();
  updatePaymentTotal();
}));
document.querySelectorAll(".amount-custom").forEach((input) => input.addEventListener("input", updatePaymentTotal));

paymentForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const selected = Object.entries(paymentChecks).filter(([, input]) => input.checked);
  if (!selected.length) {
    showToast("Выберите оплату занятий, пожертвование или оба варианта.");
    return;
  }
  const summary = paymentDialog.querySelector(".dialog-summary");
  summary.replaceChildren();
  const payer = document.createElement("div");
  payer.className = "dialog-payer";
  const payerTitle = document.createElement("strong");
  payerTitle.textContent = "Данные плательщика";
  payer.append(payerTitle);
  [
    ["ФИО ученика и группа", studentInput?.value.trim() || "—"],
    ["Телефон", paymentForm.elements.namedItem("payer-phone")?.value.trim() || "—"],
    ["Почта для чека", paymentForm.elements.namedItem("payer-email")?.value.trim() || "—"],
  ].forEach(([label, value]) => {
    const line = document.createElement("div");
    line.className = "dialog-payer-line";
    const name = document.createElement("span");
    const content = document.createElement("strong");
    name.textContent = label;
    content.textContent = value;
    line.append(name, content);
    payer.append(line);
  });
  summary.append(payer);
  selected.forEach(([kind]) => {
    const row = document.createElement("div");
    row.className = "dialog-payment-row";
    const details = document.createElement("div");
    details.className = "dialog-payment-meta";
    const title = document.createElement("strong");
    const commentLabel = document.createElement("span");
    const description = document.createElement("small");
    const amount = document.createElement("strong");
    title.textContent = kind === "tuition" ? "Оплата занятий" : "Пожертвование";
    commentLabel.textContent = "Комментарий к платежу";
    description.textContent = "ПОЖЕРТВОВАНИЕ";
    amount.textContent = formatRubles(selectedAmount(kind));
    details.append(title, commentLabel, description);
    row.append(details, amount);
    summary.append(row);
  });
  const totalRow = document.createElement("div");
  totalRow.className = "summary-total";
  const totalLabel = document.createElement("strong");
  const totalAmount = document.createElement("strong");
  totalLabel.textContent = "Итого";
  totalAmount.textContent = paymentTotal.textContent;
  totalRow.append(totalLabel, totalAmount);
  summary.append(totalRow);
  paymentDialog.showModal();
});
paymentDialog?.querySelector(".dialog-close")?.addEventListener("click", () => paymentDialog.close());
paymentDialog?.querySelector(".dialog-ok")?.addEventListener("click", () => paymentDialog.close());
updatePaymentTotal();
updateStudentRequirement();

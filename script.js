/* EdgeLit Studio contact channels and email-draft form. No form data is sent to this site. */
const CONTACT_DETAILS = Object.freeze({
  phoneDisplay: "+40 748 679 324",
  phoneE164: "+40748679324",
  whatsappUrl: "https://wa.me/40748679324",
  email: "vladmonolite@gmail.com",
  facebookUrl: "https://www.facebook.com/profile.php?id=61562894305373"
});

function applyContactDetails() {
  document.querySelectorAll('[data-contact="phone"]').forEach((element) => {
    element.textContent = CONTACT_DETAILS.phoneDisplay;
    element.href = `tel:${CONTACT_DETAILS.phoneE164}`;
  });

  document.querySelectorAll('[data-contact="email"]').forEach((element) => {
    element.textContent = CONTACT_DETAILS.email;
    element.href = `mailto:${CONTACT_DETAILS.email}`;
  });

  document.querySelectorAll('[data-contact="whatsapp"]').forEach((element) => {
    element.href = CONTACT_DETAILS.whatsappUrl;
  });

  document.querySelectorAll('[data-contact="facebook"]').forEach((element) => {
    element.href = CONTACT_DETAILS.facebookUrl;
  });
}

function setupContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const status = form.querySelector("[data-form-status]");
  const gmailButton = form.querySelector("[data-open-gmail]");
  const params = new URLSearchParams(window.location.search);
  const selectedModel = params.get("model");
  const requestedSubject = params.get("subject");
  const subjectField = form.querySelector('[name="subject"]');

  if (subjectField && selectedModel) {
    subjectField.value = `Enquiry about ${selectedModel}`;
  } else if (subjectField && requestedSubject) {
    subjectField.value = requestedSubject;
  }

  const getDraft = () => {
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const senderEmail = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const subject = String(data.get("subject") || "New EdgeLit Studio enquiry").trim();
    const message = String(data.get("message") || "").trim();
    const body = [
      `Name: ${name}`,
      `Reply email: ${senderEmail}`,
      phone ? `Phone: ${phone}` : null,
      "",
      message
    ].filter((line) => line !== null).join("\n");
    return { subject, body };
  };

  const validate = () => {
    if (!form.reportValidity()) return false;
    return true;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!validate()) return;

    const { subject, body } = getDraft();
    const mailto = `mailto:${CONTACT_DETAILS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    if (status) status.textContent = "Your email app should open with the draft ready. Review it and press Send in that app. If nothing opens, use the Gmail button instead.";
    window.location.href = mailto;
  });

  gmailButton?.addEventListener("click", () => {
    if (!validate()) return;
    const { subject, body } = getDraft();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_DETAILS.email)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank", "noopener,noreferrer");
    if (status) status.textContent = "Gmail is opening in a new tab with your message prepared. Review it and press Send in Gmail.";
  });
}

async function setupProductGallery() {
  const grid = document.querySelector(".product-grid");
  if (!grid) return;

  const fileExists = async (url) => {
    try {
      const response = await fetch(url, { method: "HEAD", cache: "no-cache" });
      if (response.ok) return true;
      if (response.status !== 405 && response.status !== 501) return false;
    } catch (error) {
      // Some static hosts do not implement HEAD. Fall back to a lightweight image check.
    }

    return new Promise((resolve) => {
      const probe = new Image();
      probe.onload = () => resolve(true);
      probe.onerror = () => resolve(false);
      probe.src = url;
    });
  };

  const makeCard = (product) => {
    const modelNumber = Number(product.id);
    const filename = String(product.image || "");
    if (!Number.isInteger(modelNumber) || modelNumber < 1 || !/^model_\d+\.webp$/i.test(filename)) {
      return null;
    }

    const label = `MODEL ${String(modelNumber).padStart(2, "0")}`;
    const card = document.createElement("article");
    card.className = "product-card";

    const preview = document.createElement("button");
    preview.className = "product-image";
    preview.type = "button";
    preview.dataset.productPreview = "";
    preview.setAttribute("aria-label", `View ${label.toLowerCase()} image`);

    const image = document.createElement("img");
    image.alt = `Edge-lit acrylic ${label.toLowerCase()}`;
    image.loading = "lazy";
    image.decoding = "async";
    image.addEventListener("error", () => card.remove(), { once: true });
    preview.append(image);

    const info = document.createElement("div");
    info.className = "product-info";

    const number = document.createElement("span");
    number.className = "product-number";
    number.textContent = label;

    const enquire = document.createElement("a");
    enquire.className = "product-action";
    enquire.href = `./contact.html?model=${encodeURIComponent(`Model ${String(modelNumber).padStart(2, "0")}`)}#contact-form`;
    enquire.textContent = "Enquire";

    info.append(number, enquire);
    card.append(preview, info);
    return { card, image, url: `./products/${filename}` };
  };

  try {
    const response = await fetch("./products.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(`Could not load products.json (${response.status})`);

    const products = await response.json();
    if (!Array.isArray(products)) throw new TypeError("products.json must contain an array");

    const orderedProducts = [...products]
      .filter((product) => product && Number.isInteger(Number(product.id)))
      .sort((a, b) => Number(a.id) - Number(b.id));

    const candidates = orderedProducts.map(makeCard).filter(Boolean);
    const availableProducts = await Promise.all(candidates.map(async (candidate) => {
      const exists = await fileExists(candidate.url);
      if (exists) candidate.image.src = candidate.url;
      return exists ? candidate : null;
    }));

    const fragment = document.createDocumentFragment();
    availableProducts.filter(Boolean).forEach(({ card }) => fragment.append(card));
    grid.replaceChildren(fragment);
    grid.setAttribute("aria-busy", "false");

    if (!grid.children.length) {
      const empty = document.createElement("p");
      empty.className = "product-grid-status";
      empty.textContent = "Our product collection is being updated. Please contact us for current designs.";
      grid.append(empty);
    }
  } catch (error) {
    console.error("EdgeLit Studio: product gallery could not be loaded.", error);
    grid.setAttribute("aria-busy", "false");
    const message = document.createElement("p");
    message.className = "product-grid-status";
    message.textContent = "The product gallery could not be loaded. Please refresh the page or contact us.";
    grid.replaceChildren(message);
  }
}

function setupProductLightbox() {
  const gallery = document.querySelector(".product-grid");
  const dialog = document.querySelector("#product-lightbox");
  const dialogImage = dialog?.querySelector(".product-lightbox-image");
  const closeButton = dialog?.querySelector(".product-lightbox-close");
  if (!gallery || !dialog || !dialogImage || typeof dialog.showModal !== "function") return;

  let lastTrigger = null;
  let previousOverflow = null;

  const lockPageScroll = () => {
    if (previousOverflow) return;
    previousOverflow = {
      html: document.documentElement.style.overflow,
      body: document.body.style.overflow
    };
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
  };

  const unlockPageScroll = () => {
    if (!previousOverflow) return;
    document.documentElement.style.overflow = previousOverflow.html;
    document.body.style.overflow = previousOverflow.body;
    previousOverflow = null;
  };

  const closePreview = () => {
    if (dialog.open) dialog.close();
  };

  gallery.addEventListener("click", (event) => {
    const button = event.target.closest("[data-product-preview]");
    if (!button || !gallery.contains(button)) return;

    const image = button.querySelector("img");
    if (!image) return;

    lastTrigger = button;
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = image.alt || "Enlarged acrylic product preview";
    dialog.showModal();
    lockPageScroll();
    closeButton?.focus({ preventScroll: true });
  });

  closeButton?.addEventListener("click", closePreview);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closePreview();
  });
  dialog.addEventListener("close", () => {
    unlockPageScroll();
    dialogImage.removeAttribute("src");
    lastTrigger?.focus({ preventScroll: true });
    lastTrigger = null;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyContactDetails();
  setupContactForm();
  setupProductGallery();
  setupProductLightbox();
});

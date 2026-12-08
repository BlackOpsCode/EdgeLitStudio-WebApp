/* EdgeLit Studio contact channels and email-draft form. No form data is sent to this site. */
const CONTACT_DETAILS = Object.freeze({
  phoneDisplay: "0748 679 324",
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


function setupProductLightbox() {
  const galleryButtons = document.querySelectorAll("[data-product-preview]");
  const dialog = document.querySelector("#product-lightbox");
  const dialogImage = dialog?.querySelector(".product-lightbox-image");
  const closeButton = dialog?.querySelector(".product-lightbox-close");
  if (!galleryButtons.length || !dialog || !dialogImage || typeof dialog.showModal !== "function") return;

  let lastTrigger = null;

  const closePreview = () => {
    if (dialog.open) dialog.close();
  };

  galleryButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const image = button.querySelector("img");
      if (!image) return;

      lastTrigger = button;
      dialogImage.src = image.currentSrc || image.src;
      dialogImage.alt = image.alt || "Enlarged acrylic product preview";
      dialog.showModal();
      closeButton?.focus({ preventScroll: true });
    });
  });

  closeButton?.addEventListener("click", closePreview);
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closePreview();
  });
  dialog.addEventListener("close", () => {
    dialogImage.removeAttribute("src");
    lastTrigger?.focus({ preventScroll: true });
    lastTrigger = null;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyContactDetails();
  setupContactForm();
  setupProductLightbox();
});

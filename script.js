/*
 * EdgeLit Studio contact settings.
 * Replace the two values below with the studio's real details.
 */
const CONTACT_DETAILS = {
  phone: "ADD PHONE NUMBER",
  email: "ADD EMAIL ADDRESS"
};

const isConfigured = (value) => {
  const clean = String(value || "").trim();
  return clean.length > 0 && !/^ADD\s/i.test(clean);
};

function applyContactDetails() {
  document.querySelectorAll('[data-contact="phone"]').forEach((element) => {
    if (isConfigured(CONTACT_DETAILS.phone)) {
      element.textContent = CONTACT_DETAILS.phone;
      element.href = `tel:${CONTACT_DETAILS.phone.replace(/[^+\d]/g, "")}`;
      element.removeAttribute("aria-disabled");
    } else {
      element.textContent = "Phone details to be added";
      element.href = "./contact.html";
      element.setAttribute("aria-disabled", "true");
    }
  });

  document.querySelectorAll('[data-contact="email"]').forEach((element) => {
    if (isConfigured(CONTACT_DETAILS.email)) {
      element.textContent = CONTACT_DETAILS.email;
      element.href = `mailto:${CONTACT_DETAILS.email}`;
      element.removeAttribute("aria-disabled");
    } else {
      element.textContent = "Email details to be added";
      element.href = "./contact.html";
      element.setAttribute("aria-disabled", "true");
    }
  });
}

function setupContactForm() {
  const form = document.querySelector("#contact-form");
  if (!form) return;

  const status = form.querySelector("[data-form-status]");
  const emailIsReady = isConfigured(CONTACT_DETAILS.email) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(CONTACT_DETAILS.email);
  const params = new URLSearchParams(window.location.search);
  const selectedModel = params.get("model");
  const requestedSubject = params.get("subject");
  const subjectField = form.querySelector('[name="subject"]');
  if (subjectField && selectedModel) {
    subjectField.value = `Enquiry about ${selectedModel}`;
  } else if (subjectField && requestedSubject) {
    subjectField.value = requestedSubject;
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!emailIsReady) {
      if (status) status.textContent = "The studio email address has not been added yet. Please contact us once the contact details are available.";
      return;
    }
    if (!form.reportValidity()) return;

    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const senderEmail = String(data.get("email") || "").trim();
    const subject = String(data.get("subject") || "New EdgeLit Studio enquiry").trim();
    const message = String(data.get("message") || "").trim();
    const body = [`Name: ${name}`, `Reply email: ${senderEmail}`, "", message].join("\n");
    const mailto = `mailto:${CONTACT_DETAILS.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = mailto;
    if (status) status.textContent = "Your email application should open with the enquiry details ready to send.";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyContactDetails();
  setupContactForm();
});

document.documentElement.classList.add("has-js");

const navToggle = document.getElementById("nav-toggle");
const siteNav = document.getElementById("site-nav");
const currentYear = document.getElementById("current-year");
const contactForm = document.getElementById("contact-form");
const contactStatus = document.getElementById("contact-form-status");
const emailFallback = document.getElementById("email-fallback");
const enquiryPreview = document.getElementById("enquiry-preview");
const copyEnquiryDetails = document.getElementById("copy-enquiry-details");

if (currentYear) {
  currentYear.textContent = String(new Date().getFullYear());
}

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Node)) {
      return;
    }

    if (!siteNav.contains(event.target) && !navToggle.contains(event.target)) {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
    }
  });
}

function getFieldValue(form, name) {
  const field = form.elements.namedItem(name);
  if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement) {
    return field.value.trim();
  }

  return "";
}

function setFormStatus(message, isError = false) {
  if (!contactStatus) {
    return;
  }

  contactStatus.textContent = message;
  contactStatus.style.color = isError ? "#a22828" : "";
}

if (contactForm instanceof HTMLFormElement) {
  contactForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      setFormStatus("Please complete the required fields before sending your enquiry.", true);
      return;
    }

    const name = getFieldValue(contactForm, "name");
    const email = getFieldValue(contactForm, "email");
    const phone = getFieldValue(contactForm, "phone");
    const service = getFieldValue(contactForm, "service");
    const message = getFieldValue(contactForm, "message");
    const preferred = getFieldValue(contactForm, "preferredContact");
    const recipient = contactForm.dataset.contactRecipient || "xuyuelian@gmail.com";

    const subject = `Website enquiry from ${name}`;
    const body = [
      "We Care website enquiry",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || "Not provided"}`,
      `Service needed: ${service || "Not selected"}`,
      `Preferred contact method: ${preferred || "Not selected"}`,
      "",
      "Message",
      message || "No additional details provided."
    ].join("\n");

    if (emailFallback instanceof HTMLDetailsElement) {
      emailFallback.hidden = false;
      emailFallback.open = true;
    }

    if (enquiryPreview instanceof HTMLTextAreaElement) {
      enquiryPreview.value = `Subject: ${subject}\n\n${body}`;
    }

    setFormStatus("Opening your email app now. If nothing opens, use the fallback box below.", false);
    window.location.href = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    if (typeof window.weCareTrackEvent === "function") {
      window.weCareTrackEvent("contact_form_submit", {
        page_path: window.location.pathname,
        service_interest: service || "unspecified"
      });
    }
  });
}

if (copyEnquiryDetails instanceof HTMLButtonElement && enquiryPreview instanceof HTMLTextAreaElement) {
  copyEnquiryDetails.addEventListener("click", async () => {
    const text = enquiryPreview.value.trim();
    if (!text) {
      return;
    }

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        enquiryPreview.focus();
        enquiryPreview.select();
        document.execCommand("copy");
      }

      setFormStatus("Enquiry details copied. You can paste them into an email.", false);
    } catch (error) {
      enquiryPreview.focus();
      enquiryPreview.select();
      setFormStatus("Automatic copy was unavailable. Please copy the text manually.", true);
    }
  });
}

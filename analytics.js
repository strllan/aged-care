(() => {
  const analytics = window.WECARE_ANALYTICS || {};
  const ga4MeasurementId = typeof analytics.ga4MeasurementId === "string" ? analytics.ga4MeasurementId.trim() : "";
  const clarityProjectId = typeof analytics.clarityProjectId === "string" ? analytics.clarityProjectId.trim() : "";
  const cloudflareToken = typeof analytics.cloudflareToken === "string" ? analytics.cloudflareToken.trim() : "";
  const debug = Boolean(analytics.debug);

  function log(...args) {
    if (debug) {
      console.log("[wecare-analytics]", ...args);
    }
  }

  function loadScript(src, marker, attributes = {}) {
    if (!src || document.querySelector(`script[data-wecare-marker="${marker}"]`)) {
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.setAttribute("data-wecare-marker", marker);

    Object.entries(attributes).forEach(([key, value]) => {
      script.setAttribute(key, String(value));
    });

    (document.head || document.body || document.documentElement).appendChild(script);
  }

  function loadProviders() {
    if (ga4MeasurementId) {
      loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4MeasurementId)}`, "ga4");
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function gtag() {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", ga4MeasurementId, {
        transport_type: "beacon",
        anonymize_ip: true
      });
      log("GA4 enabled");
    }

    if (clarityProjectId) {
      loadScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarityProjectId)}`, "clarity");
      window.clarity = window.clarity || function clarity() {
        (window.clarity.q = window.clarity.q || []).push(arguments);
      };
      log("Clarity enabled");
    }

    if (cloudflareToken) {
      loadScript("https://static.cloudflareinsights.com/beacon.min.js", "cloudflare", {
        defer: true,
        "data-cf-beacon": JSON.stringify({ token: cloudflareToken })
      });
      log("Cloudflare Web Analytics enabled");
    }
  }

  function trackEvent(name, payload = {}) {
    const eventName = typeof name === "string" ? name.trim() : "";
    if (!eventName) {
      return;
    }

    const safePayload = {};
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        safePayload[key] = String(value).slice(0, 120);
      }
    });

    if (ga4MeasurementId && typeof window.gtag === "function") {
      window.gtag("event", eventName, safePayload);
    }

    if (clarityProjectId && typeof window.clarity === "function") {
      window.clarity("event", eventName);
    }

    log("event", eventName, safePayload);
  }

  function bindEvents() {
    document.addEventListener(
      "click",
      (event) => {
        const target = event.target;
        if (!(target instanceof Element)) {
          return;
        }

        const link = target.closest("a");
        if (!(link instanceof HTMLAnchorElement)) {
          return;
        }

        const href = (link.getAttribute("href") || "").trim();
        if (!href) {
          return;
        }

        if (href.startsWith("tel:")) {
          trackEvent("phone_click", { page_path: window.location.pathname });
        }

        if (href.startsWith("mailto:")) {
          trackEvent("email_click", { page_path: window.location.pathname });
        }

        if (link.classList.contains("site-nav__cta") || link.dataset.cta === "primary") {
          trackEvent("primary_cta_click", {
            page_path: window.location.pathname,
            link_text: (link.textContent || "").trim()
          });
        }
      },
      { passive: true }
    );
  }

  window.weCareTrackEvent = trackEvent;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bindEvents();
      window.requestIdleCallback ? window.requestIdleCallback(loadProviders, { timeout: 1800 }) : window.setTimeout(loadProviders, 1200);
    });
  } else {
    bindEvents();
    window.requestIdleCallback ? window.requestIdleCallback(loadProviders, { timeout: 1800 }) : window.setTimeout(loadProviders, 1200);
  }
})();

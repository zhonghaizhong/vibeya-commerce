(() => {
  const supportedLocales = new Set(["en-US", "en-CA", "ja-JP", "es-MX"])
  const marketDefaults = { us: "en-US", ca: "en-CA", jp: "ja-JP", mx: "es-MX" }
  const copyFallbacks = new WeakMap()
  const imageFallbacks = new WeakMap()

  document.querySelectorAll("[data-site-copy]").forEach((element) => copyFallbacks.set(element, element.textContent ?? ""))
  document.querySelectorAll("[data-site-image]").forEach((image) => imageFallbacks.set(image, {
    src: image.getAttribute("src"),
    alt: image.getAttribute("alt"),
  }))

  const getContext = () => {
    const params = new URLSearchParams(location.search)
    const countryCode = (params.get("country") || params.get("country_code") || location.pathname.match(/^\/(us|ca|jp|mx)(?:\/|$)/i)?.[1] || "us").toLowerCase()
    const selectedLocale = document.querySelector("#navLanguage")?.value
    const requestedLocale = params.get("locale") || selectedLocale
    return { countryCode, locale: supportedLocales.has(requestedLocale) ? requestedLocale : marketDefaults[countryCode] }
  }

  const applyContent = (content) => {
    if (!content || typeof content !== "object") return
    document.querySelectorAll("[data-site-copy]").forEach((element) => {
      element.removeAttribute("data-locale-ignore")
      element.textContent = copyFallbacks.get(element) ?? ""
      const value = content[element.dataset.siteCopy]
      if (typeof value === "string" && value.trim()) {
        element.textContent = value
        element.setAttribute("data-locale-ignore", "")
      }
    })
    document.querySelectorAll("[data-site-image]").forEach((image) => {
      const fallback = imageFallbacks.get(image)
      image.removeAttribute("data-locale-ignore")
      if (fallback?.src) image.setAttribute("src", fallback.src)
      if (fallback?.alt) image.setAttribute("alt", fallback.alt)
      const source = content[image.dataset.siteImage]
      if (typeof source === "string" && (/^https:\/\//i.test(source) || source.startsWith("/"))) image.src = source
      const alt = content[image.dataset.siteImageDescription]
      if (typeof alt === "string" && alt.trim()) {
        image.alt = alt
        image.setAttribute("data-locale-ignore", "")
      }
    })
  }

  let requestSequence = 0
  const load = async () => {
    const { countryCode, locale } = getContext()
    const currentRequest = ++requestSequence
    try {
      const query = new URLSearchParams({ country_code: countryCode, locale })
      const response = await fetch(`/api/vibeya/site-content?${query}`, { credentials: "same-origin", cache: "no-store" })
      if (!response.ok) return
      const data = await response.json()
      const currentContext = getContext()
      if (currentRequest === requestSequence && data?.locale === locale && currentContext.countryCode === countryCode && currentContext.locale === locale) {
        applyContent(data.content)
      }
    } catch {
      // Keep the built-in template copy when the content service is unavailable.
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", load, { once: true })
  else void load()
  document.querySelector("#navLanguage")?.addEventListener("change", () => { void load() })
  window.addEventListener("popstate", () => { void load() })
  window.addEventListener("pageshow", () => { void load() })
  for (const method of ["pushState", "replaceState"]) {
    const originalMethod = history[method].bind(history)
    history[method] = (...args) => {
      const result = originalMethod(...args)
      queueMicrotask(load)
      return result
    }
  }
})()

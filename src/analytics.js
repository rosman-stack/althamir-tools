// Envía eventos propios a Google Analytics (los que no son clics a la tienda o a WhatsApp: esos ya los registra el sitio solo).
// No hace nada si Analytics no está activo (sin VITE_GA_ID) o si la persona rechazó las cookies.
export function track(nombre, datos) {
  try {
    if (typeof window !== "undefined" && typeof window.gtag === "function") window.gtag("event", nombre, datos || {});
  } catch (_) {}
}

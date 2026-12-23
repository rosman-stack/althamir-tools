// Catálogo real de la tienda (precios de decant, botella bajo pedido, enlaces y perfiles olfativos).
// Viene de https://althamirgt.com/api/catalogo, el mismo Sheet que usa la tienda. Si no responde, las
// herramientas siguen funcionando igual: simplemente no muestran la parte de "disponibles".
import { useEffect, useState } from "react";

const API = "https://althamirgt.com/api/catalogo";
const CLAVE = "alt_catalogo_v1";
const TTL = 10 * 60 * 1000;
let promesa = null;

const esUrlTienda = (u) => /^https:\/\/althamirgt\.com\/p\/[a-z0-9-]+$/.test(String(u || ""));
const precio = (v) => (Number.isFinite(v) && v > 0 ? v : null);

function limpiar(lista) {
  return (Array.isArray(lista) ? lista : [])
    .filter((p) => p && typeof p.nombre === "string" && esUrlTienda(p.url))
    .map((p) => ({
      slug: String(p.slug || ""),
      marca: String(p.marca || ""),
      nombre: p.nombre,
      ml5: precio(p.ml5),
      ml10: precio(p.ml10),
      botella: precio(p.botella),
      mlBotella: precio(p.mlBotella),
      imagen: /^https:\/\//.test(p.imagen || "") ? p.imagen : "",
      perfiles: Array.isArray(p.perfiles) ? p.perfiles.filter((x) => typeof x === "string") : [],
      url: p.url,
    }))
    .filter((p) => p.ml5 || p.ml10);
}

async function leer() {
  try {
    const guardado = JSON.parse(sessionStorage.getItem(CLAVE) || "null");
    if (guardado && Date.now() - guardado.t < TTL && Array.isArray(guardado.p)) return guardado.p;
  } catch (_) {}
  const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
  const reloj = ctl ? setTimeout(() => ctl.abort(), 6000) : 0;
  try {
    const r = await fetch(API, ctl ? { signal: ctl.signal } : {});
    if (!r.ok) return null;
    const p = limpiar((await r.json()).productos);
    try { sessionStorage.setItem(CLAVE, JSON.stringify({ t: Date.now(), p })); } catch (_) {}
    return p;
  } catch (_) {
    return null;
  } finally {
    clearTimeout(reloj);
  }
}

export async function cargarCatalogo() {
  if (!promesa) promesa = leer();
  const p = await promesa;
  if (p === null) { promesa = null; return []; }   // falló: se reintentará la próxima vez
  return p;
}

// Devuelve [] mientras carga o si no hay datos. `activo` evita pedir el catálogo hasta que haga falta.
export function useCatalogo(activo = true) {
  const [productos, setProductos] = useState([]);
  useEffect(() => {
    if (!activo) return undefined;
    let vivo = true;
    cargarCatalogo().then((p) => { if (vivo) setProductos(p); });
    return () => { vivo = false; };
  }, [activo]);
  return productos;
}

export const precioQ = (n) => "Q" + (Number.isInteger(n) ? n : n.toFixed(2));

// Enlace a la tienda con los UTM de la herramienta y un utm_content propio (sin duplicar el que ya traiga el UTM)
export function enlaceTienda(url, utm, contenido) {
  const u = new URL(url);
  const base = new URLSearchParams(String(utm || "").replace(/^\?/, ""));
  base.forEach((v, k) => u.searchParams.set(k, v));
  const previo = base.get("utm_content");
  u.searchParams.set("utm_content", previo ? `${previo}-${contenido}` : contenido);
  return u.toString();
}

import React, { useState } from "react";
import { track } from "./analytics";

const BOT_URL = "https://althamir-bot.onrender.com";

const T = {
  es: {
    titulo: "Recibe ofertas por WhatsApp",
    sub: "Te escribimos solo cuando hay una oferta o un lanzamiento. Sin spam.",
    nombre: "Tu nombre (opcional)",
    tel: "Tu WhatsApp (8 dígitos)",
    acepto: "Acepto recibir ofertas de Althamir GT por WhatsApp. Puedo darme de baja respondiendo BAJA.",
    boton: "Quiero recibirlas",
    guardando: "Guardando…",
    ok: "¡Listo! Te avisaremos por WhatsApp cuando haya una oferta. 🖤",
    errTel: "Escribe tu número de WhatsApp de 8 dígitos.",
    errAcepto: "Marca la casilla para confirmar que quieres recibir las ofertas.",
    errRed: "No pudimos guardarlo ahora. Intenta de nuevo en un momento.",
  },
  en: {
    titulo: "Get offers on WhatsApp",
    sub: "We only message you when there is an offer or a new launch. No spam.",
    nombre: "Your name (optional)",
    tel: "Your WhatsApp (8 digits, Guatemala)",
    acepto: "I agree to receive Althamir GT offers on WhatsApp. I can opt out by replying BAJA.",
    boton: "Send me offers",
    guardando: "Saving…",
    ok: "Done! We will message you on WhatsApp when there is an offer. 🖤",
    errTel: "Enter your 8-digit Guatemalan WhatsApp number.",
    errAcepto: "Tick the box to confirm you want to receive the offers.",
    errRed: "We couldn't save it right now. Please try again in a moment.",
  },
};

export default function OfertasForm({ lang = "es", origen = "" }) {
  const t = T[lang] || T.es;
  const [nombre, setNombre] = useState("");
  const [tel, setTel] = useState("");
  const [acepta, setAcepta] = useState(false);
  const [trampa, setTrampa] = useState("");
  const [estado, setEstado] = useState(""); // "" | "enviando" | "ok" | "err"
  const [msg, setMsg] = useState("");

  const enviar = async (ev) => {
    ev.preventDefault();
    let d = tel.replace(/\D/g, "");
    if (d.length === 11 && d.startsWith("502")) d = d.slice(3);
    if (!/^[2-7]\d{7}$/.test(d)) { setEstado("err"); setMsg(t.errTel); return; }
    if (!acepta) { setEstado("err"); setMsg(t.errAcepto); return; }
    setEstado("enviando"); setMsg(t.guardando);
    const ctl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const reloj = ctl ? setTimeout(() => ctl.abort(), 30000) : 0;   // el bot puede tardar si estaba dormido
    try {
      const r = await fetch(`${BOT_URL}/ofertas-lista`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ telefono: d, nombre: nombre.trim(), acepta: true, web: trampa, origen: `${origen}${lang === "en" ? "-en" : ""}` }),
        ...(ctl ? { signal: ctl.signal } : {}),
      });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) { setEstado("ok"); setMsg(t.ok); track("oferta_lista_suscrito", { origen }); setNombre(""); setTel(""); setAcepta(false); }
      else { setEstado("err"); setMsg(j.error === "telefono" ? t.errTel : t.errRed); }
    } catch (_) {
      setEstado("err"); setMsg(t.errRed);
    } finally {
      clearTimeout(reloj);
    }
  };

  const campo = "min-w-0 flex-1 basis-40 rounded-xl border border-[#3a2e29] bg-[#17110f] px-4 py-3 text-base text-[#efe6d2] placeholder-[#6d6250] outline-none transition focus:border-[#c9a14a]";
  return (
    <section className="mt-8 rounded-2xl border border-[#3a2e29] bg-[#211916] p-5" aria-label={t.titulo}>
      <h3 className="text-base font-semibold text-[#efe6d2]">{t.titulo}</h3>
      <p className="mt-1 text-sm text-[#b9ab8f]">{t.sub}</p>
      <form onSubmit={enviar} noValidate className="mt-4">
        <input type="text" name="web" value={trampa} onChange={(e) => setTrampa(e.target.value)} tabIndex={-1} autoComplete="off" aria-hidden="true"
          style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }} />
        <div className="flex flex-wrap gap-3">
          <input type="text" value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder={t.nombre} aria-label={t.nombre} maxLength={60} autoComplete="given-name" className={campo} />
          <input type="tel" value={tel} onChange={(e) => setTel(e.target.value)} placeholder={t.tel} aria-label={t.tel} inputMode="numeric" maxLength={20} autoComplete="tel-national" className={campo} />
        </div>
        <label className="mt-3 flex cursor-pointer items-start gap-2 text-xs leading-relaxed text-[#8a7d66]">
          <input type="checkbox" checked={acepta} onChange={(e) => setAcepta(e.target.checked)} className="mt-0.5 accent-[#c9a14a]" />
          <span>{t.acepto}</span>
        </label>
        <button type="submit" disabled={estado === "enviando"}
          className="mt-4 w-full rounded-full bg-[#c9a14a] px-6 py-3.5 text-base font-semibold text-[#17110f] transition hover:bg-[#d8b25c] disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a14a]">
          {t.boton}
        </button>
        <p role="status" aria-live="polite" className={`mt-3 min-h-[1.25rem] text-sm ${estado === "ok" ? "text-[#c9a14a]" : estado === "err" ? "text-[#e07a7a]" : "text-[#b9ab8f]"}`}>{msg}</p>
      </form>
    </section>
  );
}

import React from "react";
import { WHATSAPP_NUMBER } from "./config";
import { precioQ, enlaceTienda } from "./catalogo";

const T = {
  es: {
    titulo: "Disponibles ahora en Althamir",
    sub: "Según tu perfil. El stock cambia: confirma por WhatsApp antes de decidir.",
    decant: "Decant",
    botella: "Botella completa: bajo pedido",
    ver: "Ver en la tienda",
    wa: "Pedir por WhatsApp",
    msg: (n) => `Hola Althamir, hice el test de perfil olfativo y me interesa ${n}. ¿Lo tienen disponible en decant de 5 ml o 10 ml?`,
  },
  en: {
    titulo: "Available now at Althamir",
    sub: "Based on your profile. Stock changes: confirm on WhatsApp before you decide.",
    decant: "Decant",
    botella: "Full bottle: made to order",
    ver: "View in the shop",
    wa: "Order on WhatsApp",
    msg: (n) => `Hi Althamir, I took the fragrance quiz and I'm interested in ${n}. Is it available as a 5 ml or 10 ml decant?`,
  },
};

// Perfumes reales en stock que corresponden al perfil del resultado (máx. 3; primero los que lo tienen como perfil principal).
export default function Disponibles({ productos, perfil, lang = "es", utm = "" }) {
  const t = T[lang] || T.es;
  const lista = (productos || [])
    .filter((p) => p.perfiles.includes(perfil))
    .sort((a, b) => a.perfiles.indexOf(perfil) - b.perfiles.indexOf(perfil))
    .slice(0, 3);
  if (!lista.length) return null;

  return (
    <div className="mt-6" aria-label={t.titulo}>
      <h3 className="text-sm font-semibold">{t.titulo}</h3>
      <p className="mt-1 text-xs text-[#8a7d66]">{t.sub}</p>
      <ul className="mt-3 grid gap-3">
        {lista.map((p) => {
          const nombre = `${p.marca ? p.marca.split(" · ")[0] + " " : ""}${p.nombre}`.trim();
          const precios = [p.ml5 && `${t.decant} 5 ml ${precioQ(p.ml5)}`, p.ml10 && `10 ml ${precioQ(p.ml10)}`].filter(Boolean).join(" · ");
          return (
            <li key={p.url} className="flex gap-3 rounded-2xl border border-[#3a2e29] bg-[#211916] p-3">
              {p.imagen && (
                <img src={p.imagen} alt="" width="56" height="56" loading="lazy" decoding="async"
                  className="h-14 w-14 shrink-0 rounded-lg bg-[#17110f] object-cover" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#efe6d2]">{nombre}</p>
                <p className="mt-0.5 text-xs text-[#d9ccb2]">{precios}</p>
                {p.botella && <p className="mt-0.5 text-xs text-[#8a7d66]">{t.botella}</p>}
                <div className="mt-2 flex flex-wrap gap-2">
                  <a href={enlaceTienda(p.url, utm, `disponible-${perfil}`)} target="_blank" rel="noopener noreferrer"
                    className="rounded-full border border-[#3a2e29] px-3 py-1.5 text-xs text-[#c9a14a] transition hover:border-[#c9a14a]">
                    {t.ver}
                  </a>
                  <a href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(t.msg(nombre))}`} target="_blank" rel="noopener noreferrer"
                    className="rounded-full border border-[#25a55f] px-3 py-1.5 text-xs text-[#6fdc9e] transition hover:bg-[#25a55f]/10">
                    {t.wa}
                  </a>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

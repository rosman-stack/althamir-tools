import React, { useState } from "react";
import { precioQ } from "./catalogo";

const T = {
  es: {
    titulo: "Precargar un perfume de Althamir",
    opcional: "Opcional",
    elegir: "Elige un perfume…",
    ayuda: "Toca una presentación para llenar el precio y el tamaño. Así comparas cuánto cuesta cada spray.",
    decant: (ml) => `Decant ${ml} ml`,
    botella: (ml) => `Botella ${ml} ml · bajo pedido`,
    spray: "por spray",
  },
  en: {
    titulo: "Preload an Althamir perfume",
    opcional: "Optional",
    elegir: "Choose a perfume…",
    ayuda: "Tap a size to fill in the price and size. That way you can compare the cost of each spray.",
    decant: (ml) => `${ml} ml decant`,
    botella: (ml) => `${ml} ml bottle · made to order`,
    spray: "per spray",
  },
};

export default function Precargar({ productos, lang = "es", spraysPorMl = 10, onPick }) {
  const t = T[lang] || T.es;
  const [sel, setSel] = useState("");
  const [elegido, setElegido] = useState("");
  if (!productos || !productos.length) return null;
  const lista = [...productos].sort((a, b) => (a.marca + a.nombre).localeCompare(b.marca + b.nombre));
  const p = lista.find((x) => x.url === sel);
  const opciones = p
    ? [
        p.ml5 && { id: "d5", etiqueta: t.decant(5), ml: 5, precio: p.ml5 },
        p.ml10 && { id: "d10", etiqueta: t.decant(10), ml: 10, precio: p.ml10 },
        p.botella && p.mlBotella && { id: "b", etiqueta: t.botella(p.mlBotella), ml: p.mlBotella, precio: p.botella },
      ].filter(Boolean)
    : [];

  return (
    <div className="rounded-2xl border border-[#3a2e29] bg-[#211916] p-5">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor="precargar" className="text-sm font-semibold">{t.titulo}</label>
        <span className="text-xs text-[#8a7d66]">{t.opcional}</span>
      </div>
      <select
        id="precargar"
        value={sel}
        onChange={(e) => { setSel(e.target.value); setElegido(""); }}
        className="mt-3 w-full rounded-xl border border-[#3a2e29] bg-[#17110f] px-4 py-3 text-base text-[#efe6d2] outline-none transition focus:border-[#c9a14a]"
      >
        <option value="">{t.elegir}</option>
        {lista.map((x) => (
          <option key={x.url} value={x.url}>{`${x.marca ? x.marca.split(" · ")[0] + " · " : ""}${x.nombre}`}</option>
        ))}
      </select>
      {p && (
        <>
          <p className="mt-3 text-xs text-[#8a7d66]">{t.ayuda}</p>
          <div className="mt-2 grid gap-2">
            {opciones.map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={elegido === o.id}
                onClick={() => { setElegido(o.id); onPick({ price: o.precio, ml: o.ml }); }}
                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a14a] ${
                  elegido === o.id ? "border-[#c9a14a] bg-[#c9a14a]/10 text-[#efe6d2]" : "border-[#3a2e29] bg-[#17110f] text-[#b9ab8f] hover:border-[#c9a14a]/60"
                }`}
              >
                <span>{o.etiqueta}</span>
                <span className="text-right">
                  <span className="font-semibold text-[#efe6d2]">{precioQ(o.precio)}</span>
                  <span className="block text-xs text-[#8a7d66]">≈ {precioQ(Math.round((o.precio / (o.ml * spraysPorMl)) * 100) / 100)} {t.spray}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

"use client";

import React, { useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { EditorialTruckPreview } from "@/components/canvas/EditorialTruckPreview";
import { useScrollProgress } from "./ScrollProvider";

type CatalogFilter = "all" | "maquinaria" | "proyecto";

interface FleetOrProjectItem {
  code: string;
  type: "maquinaria" | "proyecto";
  tag: string;
  title: string;
  spec: string;
  metric: string;
  description: string;
}

const ITEMS: FleetOrProjectItem[] = [
  {
    code: "MAQ-01",
    type: "maquinaria",
    tag: "MAQUINARIA NARANJA",
    title: "Grúa Torre 280 EC-H",
    spec: "Alcance 65 m · Carga máx. 12 t",
    metric: "FLOTA ACTIVA",
    description:
      "Izaje vertical de alta precisión para vigas de acero, núcleos de hormigón y montaje de fachadas.",
  },
  {
    code: "MAQ-02",
    type: "maquinaria",
    tag: "FLOTA PROPIA",
    title: "Camiones 8×4 Hormigón & Acero",
    spec: "Capacidad 10 m³ · Logística Directa",
    metric: "100% PROPIO",
    description:
      "Unidades propias de gran porte para transporte estructural y abastecimiento continuo sin terceros.",
  },
  {
    code: "MAQ-03",
    type: "maquinaria",
    tag: "INGENIERÍA",
    title: "Encofrado Trepante Hidráulico",
    spec: "Ciclo 7 días / planta · ±2 mm",
    metric: "PRECISIÓN",
    description:
      "Sistema industrializado de núcleos de hormigón visto de terminación limpia y alta velocidad.",
  },
  {
    code: "PRJ-01",
    type: "proyecto",
    tag: "PROYECTO",
    title: "Torre Nivel 15 Plantas",
    spec: "Buenos Aires · 14.200 m²",
    metric: "640 DÍAS",
    description:
      "Torre residencial de hormigón y acero con plantas abiertas, balcones terraza y vistas 360°.",
  },
  {
    code: "PRJ-02",
    type: "proyecto",
    tag: "PROYECTO",
    title: "Distrito Costero Sur",
    spec: "Puerto Madero · 28.500 m²",
    metric: "ENTREGADO",
    description:
      "Complejo corporativo con estructura metálica vista, losas postensadas y eficiencia energética.",
  },
  {
    code: "PRJ-03",
    type: "proyecto",
    tag: "PROYECTO",
    title: "Pabellón Carrasco",
    spec: "Montevideo · 9.400 m²",
    metric: "EN OBRA",
    description:
      "Residencias minimalistas de baja densidad con carpinterías DVH piso-techo y patios verdes.",
  },
];

export function EditorialClosingSection() {
  const { scrollToTop } = useScrollProgress();
  const [filter, setFilter] = useState<CatalogFilter>("all");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [inquiryType, setInquiryType] = useState("Obra Corporativa / Acero");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const visibleItems =
    filter === "all" ? ITEMS : ITEMS.filter((item) => item.type === filter);

  const handleFilter = (next: CatalogFilter) => {
    setFilter(next);
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setName("");
    setEmail("");
    setInquiryType("Obra Corporativa / Acero");
    setMessage("");
    setSubmitted(false);
  };

  return (
    <section
      id="acto-5-cierre-editorial"
      className="pointer-events-auto relative z-20 w-full select-text border-t-8 border-[#ff3d00] bg-[#e8ecef] text-[#111827]"
    >
      {/* BLOCK 1: TRABAJO PESADO. + ORANGE MACHINERY SPECS + B&W CONSTRUCTION PHOTO */}
      <div className="mx-auto max-w-7xl px-6 pt-20 pb-16 sm:px-12 sm:pt-28 sm:pb-24">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#111827] pb-4 font-mono text-[11px] font-bold tracking-[0.22em] uppercase">
          <span className="flex items-center gap-2 text-[#ff3d00]">
            <span className="h-2.5 w-2.5 bg-[#ff3d00]" />
            05 · CAPACIDAD CONSTRUCTIVA
          </span>
          <span className="text-slate-600">
            ESTRUCTURAS DE ACERO · HORMIGÓN ARQUITECTÓNICO
          </span>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left split: Giant bold typography + orange machinery highlight card */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-6">
            <div>
              <h2 className="text-6xl leading-[0.86] font-black tracking-[-0.05em] text-[#111827] uppercase sm:text-7xl xl:text-[6.2rem]">
                TRABAJO
                <span className="block text-[#ff3d00]">PESADO.</span>
              </h2>
              <p className="mt-6 max-w-lg text-base leading-relaxed font-medium text-slate-700">
                Ejecutamos desarrollos de alta complejidad técnica con grúas
                torre, ingeniería metálica y logística propia de principio a
                fin. Sin intermediarios, con plazos garantizados.
              </p>
            </div>

            {/* Bold orange machinery feature block */}
            <div className="grid grid-cols-3 border-2 border-[#111827] bg-[#ff3d00] text-white">
              <div className="border-r-2 border-[#111827] p-4 sm:p-5">
                <p className="font-mono text-[9px] font-bold tracking-[0.2em] uppercase opacity-85">
                  Ejecutados
                </p>
                <p className="mt-1 font-mono text-xl font-black sm:text-2xl">
                  185K m²
                </p>
              </div>
              <div className="border-r-2 border-[#111827] p-4 sm:p-5">
                <p className="font-mono text-[9px] font-bold tracking-[0.2em] uppercase opacity-85">
                  Grúas Torre
                </p>
                <p className="mt-1 font-mono text-xl font-black sm:text-2xl">
                  14 UN.
                </p>
              </div>
              <div className="p-4 sm:p-5">
                <p className="font-mono text-[9px] font-bold tracking-[0.2em] uppercase opacity-85">
                  Ciclo Torre
                </p>
                <p className="mt-1 font-mono text-xl font-black sm:text-2xl">
                  640 DÍAS
                </p>
              </div>
            </div>
          </div>

          {/* Right split: High-contrast Black & White Editorial Construction Photograph */}
          <div className="relative overflow-hidden border-2 border-[#111827] bg-[#111827] lg:col-span-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/obra-bw.jpg"
              alt="Fotografía en blanco y negro de obra estructural en acero y hormigón de Nivel Grupo Constructor"
              className="h-full min-h-[320px] w-full object-cover grayscale contrast-125 transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="absolute right-4 bottom-4 bg-[#ff3d00] px-3.5 py-1.5 font-mono text-[10px] font-bold tracking-[0.2em] text-white uppercase">
              OBRA EN CURSO · ACERO H-38
            </div>
          </div>
        </div>

        {/* FILTERABLE MACHINERY & PROJECTS ARCHITECTURAL GRID */}
        <div className="mt-20 border-t-2 border-[#111827] pt-12">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#ff3d00] uppercase">
                INVENTARIO OPERATIVO & PORTFOLIO
              </p>
              <h3 className="mt-1.5 text-3xl font-black tracking-[-0.03em] text-[#111827] uppercase sm:text-4xl">
                Maquinaria y Proyectos
              </h3>
            </div>

            <div
              role="tablist"
              aria-label="Filtrar maquinaria y proyectos"
              className="flex flex-wrap gap-2"
            >
              {(
                [
                  { id: "all", label: "Todos (06)" },
                  { id: "maquinaria", label: "Maquinaria (03)" },
                  { id: "proyecto", label: "Proyectos (03)" },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleFilter(tab.id)}
                    className={`border-2 border-[#111827] px-4 py-2 font-mono text-[10px] font-bold tracking-[0.18em] uppercase transition-colors ${
                      active
                        ? "bg-[#111827] text-white"
                        : "bg-white text-[#111827] hover:bg-[#ff3d00] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 border-t-2 border-l-2 border-[#111827] md:grid-cols-2 lg:grid-cols-3">
            {visibleItems.map((item) => (
              <article
                key={item.code}
                className="flex flex-col justify-between border-r-2 border-b-2 border-[#111827] bg-white p-6 transition-colors duration-200 hover:bg-[#f8fafc]"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
                    <span className="text-slate-500">{item.code}</span>
                    <span
                      className={`px-2 py-0.5 text-[9px] text-white ${
                        item.type === "maquinaria"
                          ? "bg-[#ff3d00]"
                          : "bg-[#111827]"
                      }`}
                    >
                      {item.tag}
                    </span>
                  </div>
                  <h4 className="mt-4 text-xl font-black tracking-[-0.02em] text-[#111827] uppercase">
                    {item.title}
                  </h4>
                  <p className="mt-1 font-mono text-[10px] font-bold tracking-[0.14em] text-slate-500 uppercase">
                    {item.spec}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-700">
                    {item.description}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-3 font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
                  <span className="text-[#ff3d00]">{item.metric}</span>
                  <span className="text-[#111827]">NIVEL →</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* BLOCK 2: FLOTA PROPIA. EQUIPOS PROPIOS. + 3D TRUCK SHOWCASE */}
      <div className="border-y-2 border-[#111827] bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 py-20 sm:px-12 sm:py-24 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-6">
            <span className="inline-block bg-[#111827] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.24em] text-white uppercase">
              06 · AUTONOMÍA TOTAL EN OBRA
            </span>
            <h2 className="mt-5 text-5xl leading-[0.88] font-black tracking-[-0.05em] text-[#111827] uppercase sm:text-6xl xl:text-[5.25rem]">
              FLOTA PROPIA.
              <span className="block text-[#ff3d00]">EQUIPOS PROPIOS.</span>
            </h2>
            <p className="mt-6 max-w-lg text-base leading-relaxed font-medium text-slate-700">
              Controlamos cada eslabón de la construcción: desde la fabricación
              de vigas de acero hasta el transporte pesado y la elevación en
              torre. Menor riesgo, máxima velocidad y calidad auditable.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 font-mono text-[10px] font-bold tracking-[0.18em] uppercase">
              <span className="border-2 border-[#111827] bg-[#e8ecef] px-3.5 py-2 text-[#111827]">
                +42 UNIDADES PESADAS
              </span>
              <span className="border-2 border-[#ff3d00] bg-[#ff3d00] px-3.5 py-2 text-white">
                TALLER METALÚRGICO PROPIO
              </span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <EditorialTruckPreview />
          </div>
        </div>
      </div>

      {/* BLOCK 3: CORPORATE CONTACT FORM + DARK FOOTER */}
      <div className="mx-auto max-w-7xl px-6 py-20 pb-36 sm:px-12 sm:py-24 sm:pb-28">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <div>
              <p className="font-mono text-[10px] font-bold tracking-[0.24em] text-[#ff3d00] uppercase">
                CONTACTO DIRECTO
              </p>
              <h3 className="mt-3 text-4xl leading-[0.95] font-black tracking-[-0.04em] text-[#111827] uppercase sm:text-5xl">
                Hablemos de tu próxima obra.
              </h3>
              <p className="mt-4 text-sm leading-relaxed font-medium text-slate-700">
                Solicitá presupuesto estructural, dossier de inversión o una
                visita guiada a nuestras obras activas.
              </p>
            </div>

            <div className="space-y-3 border-t-2 border-[#111827] pt-6 font-mono text-xs font-bold text-[#111827]">
              <p>BUENOS AIRES · Av. del Libertador 4980, Piso 14</p>
              <p>MONTEVIDEO · Rambla Rep. de México 6120</p>
              <p className="text-[#ff3d00]">proyectos@nivelconstructor.com</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {submitted ? (
              <div className="border-2 border-[#111827] bg-white p-8 sm:p-10">
                <span className="inline-block bg-[#ff3d00] px-3 py-1 font-mono text-[10px] font-bold tracking-[0.22em] text-white uppercase">
                  SOLICITUD RECIBIDA
                </span>
                <h4 className="mt-4 text-3xl font-black tracking-tight text-[#111827] uppercase">
                  Gracias, {name}.
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-slate-700">
                  Recibimos tu consulta sobre{" "}
                  <strong className="text-[#111827]">{inquiryType}</strong>.
                  Nuestro equipo técnico responderá a{" "}
                  <span className="font-mono font-bold text-[#ff3d00]">
                    {email}
                  </span>{" "}
                  en menos de 24 hs hábiles.
                </p>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-8 border-2 border-[#111827] bg-[#111827] px-6 py-3 font-mono text-xs font-bold tracking-[0.2em] text-white uppercase transition-colors hover:border-[#ff3d00] hover:bg-[#ff3d00]"
                >
                  Enviar otra consulta
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-5 border-2 border-[#111827] bg-white p-6 shadow-[8px_8px_0px_#111827] sm:p-9"
              >
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="nivel-name"
                      className="block font-mono text-[10px] font-bold tracking-[0.2em] text-[#111827] uppercase"
                    >
                      Nombre y Apellido
                    </label>
                    <input
                      id="nivel-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ej. Arq. Martín Quiroga"
                      className="mt-2 w-full border-2 border-slate-300 bg-[#e8ecef]/50 px-3.5 py-2.5 text-sm font-medium text-[#111827] placeholder-slate-400 focus:border-[#ff3d00] focus:bg-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nivel-email"
                      className="block font-mono text-[10px] font-bold tracking-[0.2em] text-[#111827] uppercase"
                    >
                      Email Corporativo
                    </label>
                    <input
                      id="nivel-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="nombre@estudio.com"
                      className="mt-2 w-full border-2 border-slate-300 bg-[#e8ecef]/50 px-3.5 py-2.5 text-sm font-medium text-[#111827] placeholder-slate-400 focus:border-[#ff3d00] focus:bg-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="nivel-type"
                    className="block font-mono text-[10px] font-bold tracking-[0.2em] text-[#111827] uppercase"
                  >
                    Tipo de Proyecto
                  </label>
                  <select
                    id="nivel-type"
                    value={inquiryType}
                    onChange={(e) => setInquiryType(e.target.value)}
                    className="mt-2 w-full border-2 border-slate-300 bg-[#e8ecef]/50 px-3.5 py-2.5 text-sm font-medium text-[#111827] focus:border-[#ff3d00] focus:bg-white focus:outline-none"
                  >
                    <option value="Obra Corporativa / Acero">
                      Obra Corporativa / Estructuras de Acero
                    </option>
                    <option value="Desarrollo Residencial en Altura">
                      Desarrollo Residencial en Altura
                    </option>
                    <option value="Inversión Inmobiliaria">
                      Inversión Inmobiliaria · Torre 15 Plantas
                    </option>
                    <option value="Alquiler / Logística Flota Propia">
                      Alquiler y Logística de Flota Propia
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="nivel-message"
                    className="block font-mono text-[10px] font-bold tracking-[0.2em] text-[#111827] uppercase"
                  >
                    Detalle del Requerimiento
                  </label>
                  <textarea
                    id="nivel-message"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Indicá ubicación, superficie estimada o consulta técnica..."
                    className="mt-2 w-full resize-none border-2 border-slate-300 bg-[#e8ecef]/50 px-3.5 py-2.5 text-sm font-medium text-[#111827] placeholder-slate-400 focus:border-[#ff3d00] focus:bg-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col items-start justify-between gap-4 pt-2 sm:flex-row sm:items-center">
                  <span className="font-mono text-[10px] font-bold tracking-[0.16em] text-slate-500 uppercase">
                    RESPUESTA EN 24 HS HÁBILES
                  </span>
                  <button
                    type="submit"
                    className="w-full border-2 border-[#111827] bg-[#ff3d00] px-7 py-3.5 font-mono text-xs font-black tracking-[0.22em] text-white uppercase transition-colors hover:bg-[#111827] sm:w-auto"
                  >
                    Enviar consulta →
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Bottom copyright bar */}
        <footer className="mt-16 flex flex-col items-start justify-between gap-4 border-t-2 border-[#111827] pt-6 font-mono text-[10px] font-bold tracking-[0.2em] uppercase sm:flex-row sm:items-center md:pr-72">
          <span>© 2026 NIVEL GRUPO CONSTRUCTOR · TODOS LOS DERECHOS RESERVADOS</span>
          <button
            type="button"
            onClick={scrollToTop}
            className="bg-[#111827] px-4 py-2 text-white transition-colors hover:bg-[#ff3d00]"
          >
            Volver al inicio ↑
          </button>
        </footer>
      </div>
    </section>
  );
}

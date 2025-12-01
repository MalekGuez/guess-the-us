"use client";

import { useState } from "react";

const RULES = [
  "Le Pokémon Ultra Shiny affiché sera fortement pixelisé au début, puis se dévoilera petit à petit.",
  "Vous devez envoyer votre proposition dans le salon textuel lié à la conférence.",
  "Le premier à donner le bon nom du Pokémon remporte 1 point.",
  "Les fautes d'orthographe sont acceptées, tant que la réponse reste compréhensible (ex. : \"Dracaufeu\" → \"Dracofeu\" ; \"Drcf\" → non).",
  "Le spam sera modéré.",
  "Ne modifiez pas vos messages : les réponses éditées ne seront pas comptées.",
  "Il y a un total de 59 Pokémon Ultra Shiny à deviner durant l'événement.",
  "Le classement final sera publié à la fin de l'événement.",
  "En bonus, chacun du Top 5 gagnera un Pokémon Ultra Shiny aléatoire parmi les 59 utilisés (hors légendaires et fabuleux).",
];

export default function RulesModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      {/* Bouton en bas à droite */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-30 flex items-center gap-2 rounded-full border border-[#3395ff]/60 bg-[#3395ff]/15 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_24px_rgba(51,149,255,0.25)] transition hover:bg-[#3395ff]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3395ff]/70 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-900 cursor-pointer"
      >
        <svg
          className="h-5 w-5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <span>Règlement</span>
      </button>

      {/* Overlay et Modal */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl border border-white/10 bg-zinc-950/95 p-6 shadow-[0_20px_40px_rgba(0,0,0,0.5)] backdrop-blur-xl md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Gradient overlay */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(51,149,255,0.15),_transparent_70%)]" />
            
            {/* Bouton de fermeture */}
            <button
              onClick={() => setIsOpen(false)}
              className="absolute right-4 top-4 z-10 rounded-full p-2 text-zinc-400 transition-colors hover:bg-[#3395ff]/20 hover:text-[#86c3ff] focus:outline-none focus:ring-2 focus:ring-[#3395ff]/50 focus:ring-offset-2 focus:ring-offset-zinc-950 cursor-pointer"
              aria-label="Fermer"
            >
              <svg
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>

            {/* Contenu */}
            <div className="relative">
              {/* Titre */}
              <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-[#3395ff]/20 p-2">
                  <svg
                    className="h-6 w-6 text-[#86c3ff]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h2 className="text-3xl font-semibold tracking-tight text-zinc-50">
                  Règlement
                </h2>
              </div>

              {/* Contenu du règlement */}
              <div className="overflow-y-auto pr-2">
                <ol className="space-y-3 text-base leading-7 text-zinc-300">
                  {RULES.map((rule, index) => (
                    <li key={index} className="flex gap-3">
                      <span className="flex-shrink-0 font-semibold text-[#86c3ff]">
                        {index + 1}.
                      </span>
                      <span>{rule}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}


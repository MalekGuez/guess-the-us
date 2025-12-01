import QuizGame from "@/components/QuizGame";
import RulesModal from "@/components/RulesModal";

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif"];

const MANUAL_ORDER: string[] = [
  "gardevoir.png",
  "milobellus.png",
  "dracolosse.png",
  "mewtwo_mega_y.png",
  "charibari.png",
  "kyurem.png",
  "lunala.png",
  "giratina_origin.png",
  "dialga_origin.png",
  "cosmog.png",
  "marshadow.png",
  "zarude.png",
  "zygarde.png",
  "regigigas.png",
  "regieleki.png",
  "melmetal.png",
  "diancie.png",
  "mew.png",
  "ethernatos.png",
  "bekaglacon.png",
  "dimocles.png",
  "clamiral.png",
  "ekaiser.png",
  "archeduc.png",
  "croaporal.png",
  "electrode.png",
  "chochodile.png",
  "clamiral_hisui.png",
  "dialga.png",
  "cliticlic.png",
  "roigada.png",
  "craparoi.png",
  "chelours.png",
  "elekid.png",
  "embrochet.png",
  "feuforeve.png",
  "kirlia.png",
  "floette.png",
  "fouinar.png",
  "trioxhydre.png",
  "hexagel.png",
  "moumouflon.png",
  "sorcilence.png",
  "patachiot.png",
  "germeclat.png",
  "lokhlass.png",
  "nigosier.png",
  "moustillon.png",
  "ponchiot.png",
  "lezargus.png",
  "strassie.png",
  "nostenfer.png",
  "sarmurai.png",
  "goupelin.png",
  "malosse.png",
  "pyronille.png",
  "trousselin.png",
  "tygnon.png",
  "zarbi.png",
];

async function getImageNamesFromPublicFolder() {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");

  const imagesDir = path.join(process.cwd(), "public", "images");

  try {
    const files = await fs.readdir(imagesDir, { withFileTypes: true });

    const allImageNames = files
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .filter((name) =>
        IMAGE_EXTENSIONS.some((extension) =>
          name.toLowerCase().endsWith(extension),
        ),
      );

    // Utiliser l'ordre manuel fixe, puis ajouter les images non listées à la fin
    const orderedNames: string[] = [];
    const usedNames = new Set<string>();

    // Ajouter les images dans l'ordre manuel
    for (const name of MANUAL_ORDER) {
      if (allImageNames.includes(name)) {
        orderedNames.push(name);
        usedNames.add(name);
      }
    }

    // Ajouter les images non listées dans l'ordre manuel à la fin
    for (const name of allImageNames) {
      if (!usedNames.has(name)) {
        orderedNames.push(name);
      }
    }

    return orderedNames;
  } catch (error) {
    console.warn(
      `[quiz] Impossible de lire le dossier public/images : ${
        (error as Error).message
      }`,
    );
    return [];
  }
}

export default async function Home() {
  const imageNames = await getImageNamesFromPublicFolder();

  return (
    <div className="relative min-h-screen text-zinc-50">
      <header className="pointer-events-none fixed left-0 top-0 z-20 flex w-full items-start justify-start px-6 py-6">
        <img
          src="/logo.png"
          alt="Cobblegems logo"
          className="pointer-events-auto h-20 w-auto drop-shadow-[0_16px_35px_rgba(0,0,0,0.45)]"
        />
      </header>
      <main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col items-center justify-center gap-8 px-6 pb-16 pt-12">
        <h1 className="text-center text-2xl font-semibold tracking-tight whitespace-nowrap sm:text-3xl md:text-4xl">
          Devinez le Pokémon UltraShiny avant la révélation finale !
        </h1>

        <QuizGame imageNames={imageNames} />
      </main>
      <RulesModal />
    </div>
  );
}

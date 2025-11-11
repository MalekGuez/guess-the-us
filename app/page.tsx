import QuizGame from "@/components/QuizGame";

const IMAGE_EXTENSIONS = [".png", ".jpg", ".jpeg", ".gif", ".webp", ".avif"];

async function getImageNamesFromPublicFolder() {
  const fs = await import("node:fs/promises");
  const path = await import("node:path");

  const imagesDir = path.join(process.cwd(), "public", "images");

  try {
    const files = await fs.readdir(imagesDir, { withFileTypes: true });

    return files
      .filter((entry) => entry.isFile())
      .map((entry) => entry.name)
      .filter((name) =>
        IMAGE_EXTENSIONS.some((extension) =>
          name.toLowerCase().endsWith(extension),
        ),
      )
      .sort((a, b) => a.localeCompare(b));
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
          Devinez le Pokémon Ultra-Shiny avant la révélation finale !
        </h1>

        <QuizGame imageNames={imageNames} />
      </main>
    </div>
  );
}

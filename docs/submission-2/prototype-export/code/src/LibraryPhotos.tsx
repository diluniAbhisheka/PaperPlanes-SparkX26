import { useEffect, useRef, useState } from "react";
import { defaultIngredients, defaultRecipes } from "./library-data";

const base = `${import.meta.env.BASE_URL}food-photos/`;
const assets: Record<string, string> = {
  "ingredient-chips-original": "chocolate-chips",
  "ingredient-chips-new": "chocolate-chips",
  "ingredient-butter": "butter",
  "ingredient-cashew": "cashew-paste",
  "ingredient-flour": "plain-flour",
  "ingredient-oat": "oat-flour",
  "ingredient-eggs": "eggs",
  "ingredient-margarine": "margarine",
  "recipe-cookies": "chocolate-chip-cookies",
  "recipe-cupcakes": "vanilla-cupcakes",
  "recipe-butter-cake": "butter-cake",
  "recipe-brownies": "brownies",
  "recipe-oat-cookies": "oat-cookies",
};

const samples = new Map([...defaultIngredients, ...defaultRecipes].map((record) => [
  record.id, record.name.toLowerCase(),
]));

export function samplePhoto(id: string, name: string) {
  const asset = assets[id];
  return asset && samples.get(id) === name.trim().toLowerCase() ? `${base}${asset}.webp` : undefined;
}

export const photoCredits = `${base}credits.txt`;

export function LibraryPhoto({ src, wide = false }: { src?: string; wide?: boolean }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className={`relative grid shrink-0 place-items-center overflow-hidden rounded-xl bg-[#f8efdf] ring-1 ring-inset ring-[#ead9bd] ${
      wide ? "aspect-[2.4] max-h-44 w-full" : "size-[72px]"
    }`}>
      {src && !broken ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <span className="px-1 text-center text-sm leading-tight font-semibold text-[#704c26]">
          No photo
        </span>
      )}
    </div>
  );
}

async function resizePhoto(file: File, wide: boolean) {
  if (file.size > 15 * 1024 * 1024) throw new Error("Choose a photo smaller than 15 MB.");
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
    throw new Error("Choose a JPEG, PNG, WebP or AVIF photo.");
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    const maxSide = wide ? 800 : 256;
    const scale = Math.min(1, maxSide / Math.max(image.naturalWidth, image.naturalHeight));
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("This browser cannot resize the photo.");
    context.fillStyle = "#fffaf0";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const webp = canvas.toDataURL("image/webp", 0.78);
    return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.78);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function DisplayPhotoField({ sample, value, onChange, onBusy, recipe = false }: {
  sample?: string;
  value?: string;
  onChange: (value: string | undefined) => void;
  onBusy: (busy: boolean) => void;
  recipe?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const active = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const src = value ?? sample;

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  const choose = async (file: File) => {
    setBusy(true);
    onBusy(true);
    setError("");
    try {
      const photo = await resizePhoto(file, recipe);
      if (active.current) onChange(photo);
    } catch {
      if (active.current) setError("Could not prepare that photo. Choose a JPEG, PNG, WebP or AVIF under 15 MB.");
    } finally {
      if (active.current) {
        setBusy(false);
        onBusy(false);
      }
    }
  };

  return (
    <fieldset className="grid min-w-0 gap-2 rounded-xl border border-[#e2d4bb] bg-[#fffbf5] px-3 pb-3">
      <legend className="px-1 text-sm font-bold">Display photo (optional)</legend>
      <div className="flex flex-wrap items-start gap-3">
        <LibraryPhoto key={src} src={src} />
        <div className="min-w-0 flex-1 basis-48 text-sm text-[#62482e]">
          <p>{recipe ? "Show the finished bake." : "Illustration only — not a package label or allergen evidence."} Photos stay in this browser.</p>
          <input
            ref={input}
            type="file"
            hidden
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (file) void choose(file);
            }}
          />
          <div className="flex flex-wrap gap-x-3">
            <button type="button" className="text-button min-h-11" disabled={busy} onClick={() => input.current?.click()}>
              {value ? "Replace display photo" : "Upload display photo"}
            </button>
            {src && (
              <button type="button" className="text-button danger-text min-h-11" disabled={busy} onClick={() => {
                setError("");
                onChange("");
              }}>Remove photo</button>
            )}
            {sample && value !== undefined && (
              <button type="button" className="text-button min-h-11" disabled={busy} onClick={() => {
                setError("");
                onChange(undefined);
              }}>Use sample photo</button>
            )}
          </div>
          {busy && <p role="status">Preparing photo…</p>}
          {error && <p className="text-[#9b2c25]" role="alert">{error}</p>}
        </div>
      </div>
    </fieldset>
  );
}

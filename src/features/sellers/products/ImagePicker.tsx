import { useState } from "react";
import { X } from "lucide-react";
import { ProductCover } from "@/components/marketplace/ProductPreview";
import { validateFile } from "./listing-form";

export type Picture = File | string;

type Props = {
  label: string;
  pictures: Picture[];
  onChange: (pictures: Picture[]) => void;
  multiple?: boolean;
};

export const fileStyle = "mt-3 block w-full min-w-0 cursor-pointer truncate rounded-xl border border-dashed border-white/25 p-3 text-sm text-zinc-300 file:mr-3 file:cursor-pointer file:rounded-full file:bg-white file:px-3 file:py-2 file:font-semibold file:text-black";

export function ImagePicker({ label, pictures, onChange, multiple }: Props) {
  const [error, setError] = useState("");

  function select(files: File[]) {
    if (!files.length) return;
    try {
      files.forEach(file => validateFile(file, "image"));
      const next = multiple ? [...pictures, ...files] : files;
      if (next.length > 20) throw new Error("Use up to 20 previews.");
      onChange(next);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Check the selected images.");
    }
  }

  return (
    <div className="min-w-0">
      <label className="block text-sm font-semibold">{label}
        <input type="file" accept="image/jpeg,image/png,image/webp" multiple={multiple}
          className={fileStyle} onChange={event => {
            select(Array.from(event.target.files ?? []));
            event.target.value = "";
          }} />
      </label>
      {error && <p role="alert" className="mt-2 text-sm text-red-200 wrap-anywhere">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        {pictures.map((picture, index) => (
          <div key={index} className="relative grid h-20 w-24 place-items-center overflow-hidden rounded-xl bg-black/40">
            {typeof picture === "string" ? <ProductCover src={picture} sizes="96px" /> : (
              // Local previews never leave the browser until the form is submitted.
              // eslint-disable-next-line @next/next/no-img-element
              <img alt={picture.name} className="absolute inset-0 size-full object-cover" ref={node => {
                if (!node) return;
                const url = URL.createObjectURL(picture);
                node.src = url;
                return () => URL.revokeObjectURL(url);
              }} />
            )}
            <button type="button" aria-label={"Remove " + label + " " + (index + 1)}
              className="absolute top-1 right-1 grid size-9 cursor-pointer place-items-center rounded-full bg-black/80 hover:bg-red-700"
              onClick={() => { onChange(pictures.filter((_, i) => i !== index)); setError(""); }}><X size={16} /></button>
          </div>
        ))}
      </div>
    </div>
  );
}

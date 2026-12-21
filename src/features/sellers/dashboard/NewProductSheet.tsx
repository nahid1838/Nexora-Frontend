"use client";

import { useState } from "react";
import { FileArchive, Images, Tags, ClipboardCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";

const requirements = [
  { icon: Tags, title: "Listing details", text: "Prepare a title, category, tags, description and price in BDT." },
  { icon: Images, title: "Thumbnail and previews", text: "Use JPEG, PNG or WebP images up to 2 MiB each. Include at least one preview." },
  { icon: FileArchive, title: "Private download", text: "Package your digital product in one ZIP file up to 5 MiB." },
  { icon: ClipboardCheck, title: "Review before publishing", text: "Check that you own the content and have permission to sell it." },
];

export function NewProductSheet() {
  const [checked, setChecked] = useState<string[]>([]);
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button className="gap-1.5 px-3 text-xs sm:px-5 sm:text-sm"><ClipboardCheck />Listing checklist</Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="pr-12 text-xl font-bold">New product checklist</SheetTitle>
        <SheetDescription className="mt-3 text-sm leading-relaxed text-[#b4b4be]">
          Check off each item as you prepare your listing. This checklist does not upload files or submit a product.
        </SheetDescription>
        <p role="status" className="mt-5 text-sm font-medium">{checked.length} of {requirements.length} ready</p>
        <div className="mb-6 mt-3 grid gap-3">
          {requirements.map(({ icon: Icon, title, text }) => (
            <label key={title} className="flex cursor-pointer items-start gap-3 rounded-2xl border border-white/10 bg-[#26262b] p-4 has-checked:border-[#ff5258]">
              <Icon size={20} className="shrink-0 text-[#ff777c]" />
              <span className="flex-1 text-sm font-semibold">{title}
                <span className="mt-1 block font-normal text-[#b4b4be]">{text}</span>
              </span>
              <input type="checkbox" checked={checked.includes(title)} className="size-5 shrink-0 accent-[#d91c22]"
                onChange={event => setChecked(event.target.checked ? [...checked, title] : checked.filter(item => item !== title))} />
            </label>
          ))}
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!checked.length} onClick={() => setChecked([])}>Reset</Button>
          <SheetClose asChild><Button variant="secondary" className="flex-1">Done</Button></SheetClose>
        </div>
      </SheetContent>
    </Sheet>
  );
}

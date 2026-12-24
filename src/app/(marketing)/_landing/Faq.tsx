"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

/** Pertanyaan yang tampil sebelum "Tampilkan … lainnya" (sisanya tetap di DOM untuk SEO). */
const FIRST = 5;

/** FAQ (shadcn Accordion) — kolom kanan; judul di kolom kiri (page.tsx). */
export function Faq({ items }: { items: { q: string; a: string }[] }) {
  const [all, setAll] = useState(false);
  const rest = items.length - FIRST;
  return (
    <div>
      <Accordion type="single" collapsible className="border-y" data-reveal>
        {items.map((f, i) => (
          <AccordionItem
            key={f.q}
            value={`faq-${i}`}
            className={cn(!all && i >= FIRST && "hidden")}
          >
            <AccordionTrigger className="py-3.5 text-[15px] sm:py-5 sm:text-base">
              {f.q}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground text-[15px] leading-relaxed">
              {f.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      {rest > 0 && !all && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="text-foreground mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
          data-faq-more
        >
          Tampilkan {rest} pertanyaan lainnya <ChevronDown className="size-4" aria-hidden />
        </button>
      )}
    </div>
  );
}

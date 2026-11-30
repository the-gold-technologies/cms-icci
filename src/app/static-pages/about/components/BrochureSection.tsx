"use client";

import React from "react";
import { SectionShell } from "@/components/SectionShell";
import { InputField } from "@/components/InputField";
import { TextAreaField } from "@/components/TextAreaField";
import { PdfFileField } from "@/components/PdfFileField";
import { useSectionEditor, str } from "@/lib/useSectionEditor";

const normalize = (d: any = {}) => ({
  tagline: str(d.tagline),
  headline: str(d.headline),
  text: str(d.text),
  buttonLabel: str(d.buttonLabel),
  meta: str(d.meta),
  file: str(d.file),
});

export function BrochureSection({ initialData }: { initialData?: any }) {
  const {
    isOpen,
    setIsOpen,
    content: c,
    set,
    loading,
    saved,
    handleSave,
  } = useSectionEditor({
    slug: "about",
    section: "BrochureSection",
    label: "Brochure download",
    initialData,
    normalize,
  });

  return (
    <SectionShell
      title="5. Brochure Download (#brochure)"
      description="Dark call-to-action band after Mission & Vision with a button that downloads the ICCI brochure PDF."
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
      onSave={handleSave}
      loading={loading}
      saved={saved}
    >
      <InputField
        label="Eyebrow Tag"
        value={c.tagline}
        onChange={(e) => set("tagline", e.target.value)}
        placeholder="e.g. ICCI Brochure"
      />
      <InputField
        label="Headline"
        value={c.headline}
        onChange={(e) => set("headline", e.target.value)}
        placeholder="e.g. Everything about ICCI, in one brochure"
      />
      <TextAreaField
        label="Text"
        value={c.text}
        onChange={(e) => set("text", e.target.value)}
        rows={3}
        placeholder="e.g. What the brochure covers"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          label="Button Label"
          value={c.buttonLabel}
          onChange={(e) => set("buttonLabel", e.target.value)}
          placeholder="e.g. Download Brochure"
        />
        <InputField
          label="File Info"
          value={c.meta}
          onChange={(e) => set("meta", e.target.value)}
          placeholder="e.g. PDF · 8 pages"
        />
      </div>
      <PdfFileField
        label="Brochure PDF"
        value={c.file}
        onChange={(v) => set("file", v)}
        helperText="Leave empty to use the brochure bundled with the website."
      />
    </SectionShell>
  );
}

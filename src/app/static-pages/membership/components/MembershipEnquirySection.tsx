"use client";

import React from "react";
import { Mail } from "lucide-react";
import { SectionShell } from "@/components/SectionShell";
import { HeadingFields } from "@/components/HeadingFields";
import { InputField } from "@/components/InputField";
import { TextAreaField } from "@/components/TextAreaField";
import { PdfFileField } from "@/components/PdfFileField";
import { ManagedElsewhereBanner } from "@/components/ManagedElsewhereBanner";
import { EnquiryFormFields, normalizeFormCopy } from "@/components/EnquiryFormFields";
import { useSectionEditor, str } from "@/lib/useSectionEditor";

// components/Forms.tsx MembershipForm, in website order
const FIELD_NAMES = ["name", "organisation", "email", "phone", "category", "state", "message"];

const normalize = (d: any = {}) => ({
  tagline: str(d.tagline),
  headline: str(d.headline),
  intro: str(d.intro),
  eligibilityTitle: str(d.eligibilityTitle),
  eligibilityText: str(d.eligibilityText),
  downloadTitle: str(d.downloadTitle),
  downloadText: str(d.downloadText),
  downloadLabel: str(d.downloadLabel),
  downloadFile: str(d.downloadFile),
  ...normalizeFormCopy(d, FIELD_NAMES),
});

export function MembershipEnquirySection({ initialData }: { initialData?: any }) {
  const {
    isOpen,
    setIsOpen,
    content: c,
    set,
    loading,
    saved,
    handleSave,
  } = useSectionEditor({
    slug: "membership",
    section: "MembershipEnquirySection",
    label: "Membership enquiry",
    initialData,
    normalize,
  });

  return (
    <SectionShell
      title="5. Membership Application & Enquiry Form (#join)"
      description="Eligibility requirements note, downloadable application form (PDF), application form headings, input labels, and confirmation message (also shown on Home)."
      isOpen={isOpen}
      onToggle={() => setIsOpen(!isOpen)}
      onSave={handleSave}
      loading={loading}
      saved={saved}
    >
      <ManagedElsewhereBanner
        icon={Mail}
        title="Membership Enquiries inbox"
        text="Applications sent through this form are collected under Submissions. Category options come from Membership Categories."
        href="/submissions/membership"
        linkLabel="View Enquiries"
      />
      <HeadingFields value={c} onChange={(k, v) => set(k as "tagline" | "headline", v)} />
      <TextAreaField
        label="Intro Paragraph"
        value={c.intro}
        onChange={(e) => set("intro", e.target.value)}
        rows={2}
        placeholder="e.g. What happens after applying"
      />
      <div className="border-t border-gray-100 pt-5 space-y-4">
        <InputField
          label="Eligibility Box Title"
          value={c.eligibilityTitle}
          onChange={(e) => set("eligibilityTitle", e.target.value)}
          placeholder="e.g. Heading of the grey box"
        />
        <TextAreaField
          label="Eligibility Text"
          value={c.eligibilityText}
          onChange={(e) => set("eligibilityText", e.target.value)}
          rows={3}
          placeholder="e.g. Who can apply"
        />
      </div>
      <div className="border-t border-gray-100 pt-5 space-y-4">
        <InputField
          label="Download Box Title"
          value={c.downloadTitle}
          onChange={(e) => set("downloadTitle", e.target.value)}
          placeholder="e.g. Membership Application Form"
        />
        <TextAreaField
          label="Download Box Text"
          value={c.downloadText}
          onChange={(e) => set("downloadText", e.target.value)}
          rows={2}
          placeholder="e.g. Prefer to apply on paper? Download the form..."
        />
        <InputField
          label="Download Button Label"
          value={c.downloadLabel}
          onChange={(e) => set("downloadLabel", e.target.value)}
          placeholder="e.g. Download Form (PDF)"
        />
        <PdfFileField
          label="Application Form PDF"
          value={c.downloadFile}
          onChange={(v) => set("downloadFile", v)}
          helperText="Leave empty to use the form bundled with the website."
        />
      </div>
      <div className="border-t border-gray-100 pt-5">
        <EnquiryFormFields
          value={c}
          onChange={(next) =>
            (Object.keys(next) as (keyof typeof next)[]).forEach((k) => set(k, next[k] as never))
          }
        />
      </div>
    </SectionShell>
  );
}

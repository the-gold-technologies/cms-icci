"use client";

import React from "react";
import { ListSectionEditor } from "@/components/ListSectionEditor";

export function CategoriesSection({ initialData }: { initialData?: any }) {
  return (
    <ListSectionEditor
      slug="membership"
      section="CategoriesSection"
      title="3. Membership Categories"
      description="Membership tier cards with their fees, a fee note and the enquiry prompt (also shown on Home)."
      label="Membership Categories"
      initialData={initialData}
      listKey="categories"
      listTitle="Categories"
      listHelper="Shown in this order, four across on desktop; the first card is highlighted. Titles feed the enquiry form's category select."
      addLabel="Add Category"
      itemFields={[
        { key: "title", label: "Title", placeholder: "e.g. Patron Member" },
        { key: "fee", label: "Fee", placeholder: "e.g. Rs. 10,00,000" },
        { key: "billing", label: "Fee Terms", placeholder: "e.g. + GST · One-time" },
        { key: "text", label: "Text", placeholder: "e.g. One or two sentences", multiline: true },
      ]}
      fieldsAfterList={[
        {
          key: "footnote",
          label: "Fee Note",
          placeholder: "e.g. All fees are plus applicable GST…",
          multiline: true,
        },
        {
          key: "fallbackTitle",
          label: "Enquiry Prompt",
          placeholder: "e.g. Not sure which category fits?",
        },
        {
          key: "fallbackCtaLabel",
          label: "Enquiry Link Label",
          placeholder: "e.g. Send an enquiry",
        },
        { key: "fallbackCtaLink", label: "Enquiry Link URL", placeholder: "e.g. #join" },
      ]}
    />
  );
}

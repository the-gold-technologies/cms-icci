"use client";

import React, { useRef, useState } from "react";
import { FileText, Loader2, RefreshCw, CloudUpload, X, ExternalLink } from "lucide-react";
import toast from "react-hot-toast";

interface PdfFileFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helperText?: string;
  folder?: string;
}

/** Upload (or paste a URL for) a single PDF via /api/upload. */
export function PdfFileField({
  label,
  value,
  onChange,
  helperText,
  folder = "icci",
}: PdfFileFieldProps) {
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasFile = Boolean(value && value.trim());

  const upload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      toast.error("Please choose a PDF file");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      toast.error("File size too large (maximum 15MB)");
      return;
    }
    setUploading(true);
    const toastId = toast.loading(`Uploading ${file.name}...`);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      // Only clean up a previous file this CMS uploaded, never the site's built-in default.
      if (hasFile && !value.startsWith("/forms/")) fd.append("previousUrl", value);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        onChange(json.url);
        const sizeMsg =
          json.originalSizeKb && json.sizeKb < json.originalSizeKb
            ? ` (${json.originalSizeKb} KB → ${json.sizeKb} KB)`
            : "";
        toast.success(`PDF compressed & uploaded${sizeMsg}`, { id: toastId });
      } else {
        toast.error(json.error || "Failed to upload PDF", { id: toastId });
      }
    } catch (err: any) {
      toast.error(err?.message || "Network error uploading PDF", { id: toastId });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-xs font-bold text-slate-800 tracking-wide">{label}</label>
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,.pdf"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) upload(f);
        }}
      />
      {hasFile ? (
        <div className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-red-500">
              <FileText className="w-5 h-5" />
            </div>
            <a
              href={value}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] text-slate-600 font-mono truncate hover:text-[#002B5C] flex items-center gap-1"
              title={value}
            >
              <span className="truncate">{value}</span>
              <ExternalLink className="w-3 h-3 shrink-0" />
            </a>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="px-3.5 py-2 bg-white border border-slate-200 hover:bg-slate-100/80 text-slate-700 text-xs font-semibold rounded-xl transition-all cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              {uploading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{uploading ? "Uploading..." : "Replace"}</span>
            </button>
            <button
              type="button"
              onClick={() => onChange("")}
              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              title="Remove (the website falls back to the built-in form)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="w-full py-6 px-4 border-2 border-dashed border-slate-200 hover:border-[#002B5C] bg-slate-50/70 rounded-2xl flex flex-col items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <Loader2 className="w-6 h-6 animate-spin text-[#002B5C]" />
          ) : (
            <CloudUpload className="w-5 h-5 text-slate-500" />
          )}
          <span className="text-xs font-bold text-slate-800">
            {uploading ? "Uploading PDF..." : "Click to upload a PDF"}
          </span>
          <span className="text-[11px] text-slate-400">PDF up to 15MB</span>
        </button>
      )}
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="/forms/ICCI_Membership_Application_Form.pdf or https://..."
        className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#002B5C]"
      />
      {helperText && <span className="text-[11px] text-slate-500">{helperText}</span>}
    </div>
  );
}

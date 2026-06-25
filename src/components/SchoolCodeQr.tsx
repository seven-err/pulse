import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Check, Download } from "lucide-react";
import { buildSchoolAccessUrl } from "../utils/schoolAccessUrl";

interface SchoolCodeQrProps {
  accessCode: string;
  schoolName?: string;
}

export function SchoolCodeQr({ accessCode, schoolName }: SchoolCodeQrProps) {
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const joinUrl = buildSchoolAccessUrl(accessCode);

  const copy = async (text: string, kind: "code" | "link") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      // ignore
    }
  };

  const downloadQr = () => {
    const svg = document.getElementById("school-code-qr");
    if (!svg || !(svg instanceof SVGElement)) return;

    const blob = new Blob([new XMLSerializer().serializeToString(svg)], {
      type: "image/svg+xml",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pulse-${accessCode.toLowerCase()}-qr.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white rounded-2xl border border-pink-50 shadow-sm p-5">
      <div className="text-center mb-4">
        <p className="text-stone-700 text-sm font-medium">School access QR</p>
        {schoolName && <p className="text-stone-400 text-xs mt-0.5">{schoolName}</p>}
      </div>

      <div className="flex justify-center mb-4">
        <div className="p-3 bg-white rounded-2xl border border-violet-100 shadow-sm">
          <QRCodeSVG
            id="school-code-qr"
            value={joinUrl}
            size={180}
            level="M"
            includeMargin
            fgColor="#44403c"
          />
        </div>
      </div>

      <div className="text-center mb-4">
        <p className="text-stone-400 text-xs mb-1">School code</p>
        <p className="text-stone-800 text-lg tracking-widest font-medium">{accessCode}</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => copy(accessCode, "code")}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-violet-50 text-violet-600 text-xs hover:bg-violet-100 transition-colors"
        >
          {copied === "code" ? <Check size={13} /> : <Copy size={13} />}
          {copied === "code" ? "Copied" : "Copy code"}
        </button>
        <button
          type="button"
          onClick={() => copy(joinUrl, "link")}
          className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-violet-50 text-violet-600 text-xs hover:bg-violet-100 transition-colors"
        >
          {copied === "link" ? <Check size={13} /> : <Copy size={13} />}
          {copied === "link" ? "Copied" : "Copy link"}
        </button>
        <button
          type="button"
          onClick={downloadQr}
          className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-stone-50 text-stone-500 text-xs hover:bg-stone-100 transition-colors"
          aria-label="Download QR code"
        >
          <Download size={13} />
        </button>
      </div>

      <p className="text-stone-400 text-[11px] text-center mt-3 leading-relaxed">
        Students scan this QR to open Pulse with the school code pre-filled.
      </p>
    </div>
  );
}

import { QrCode } from "lucide-react";
import { Emblem } from "@/components/brand/Logo";
import { formatDate } from "@/lib/format";

/**
 * Branded certificate render. Also the reference layout the server PDF generator
 * (issueCertificate Cloud Function) reproduces deterministically. Navy + gold,
 * serif, with seal, QR and a unique verifiable id.
 */
export function Certificate({ cert }) {
  return (
    <div className="mx-auto w-full max-w-3xl">
      <div className="relative overflow-hidden rounded-lg bg-[#fbfcfe] p-2 shadow-lg ring-1 ring-black/5">
        {/* Gold frame */}
        <div className="relative border-2 border-gold/70 p-8 sm:p-10">
          <div className="pointer-events-none absolute inset-1 border border-gold/30" />

          {/* Header */}
          <div className="relative flex flex-col items-center text-center">
            <Emblem size={52} />
            <p className="mt-3 font-display text-xl font-semibold tracking-wide text-[#1E3A5F]">
              NATIONAL FORENSIC SCIENCES UNIVERSITY
            </p>
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#a16207]">{cert.campus}</p>
            <div className="mt-4 h-px w-24 bg-gold/60" />
            <p className="mt-4 font-display text-2xl font-semibold text-[#1E3A5F]">Certificate of Completion</p>
          </div>

          {/* Body */}
          <div className="relative mt-7 text-center">
            <p className="text-sm text-[#5a6b82]">This is to certify that</p>
            <p className="mt-2 font-display text-4xl font-semibold text-[#0f1b2d]">{cert.holder}</p>
            <p className="mt-3 text-sm text-[#5a6b82]">has successfully completed the examination for</p>
            <p className="mt-1 font-display text-xl font-medium text-[#1E3A5F]">{cert.courseTitle}</p>

            <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#fbf3e0] px-4 py-1.5">
              <span className="text-sm font-semibold text-[#7a4a05]">{cert.grade}</span>
              <span className="text-sm text-[#7a4a05]/70">·</span>
              <span className="text-sm font-medium text-[#7a4a05] tabular-nums">{cert.score}%</span>
            </div>
          </div>

          {/* Footer */}
          <div className="relative mt-9 flex items-end justify-between gap-4">
            <div className="text-left">
              <div className="h-8 w-36 border-b border-[#0f1b2d]/30" />
              <p className="mt-1 text-xs font-medium text-[#0f1b2d]">Director</p>
              <p className="text-[10px] text-[#5a6b82]">NFSU Pune Campus</p>
            </div>

            {/* Seal */}
            <div className="flex flex-col items-center">
              <div className="flex size-16 items-center justify-center rounded-full border-2 border-gold/70 bg-[#fbf3e0]">
                <div className="flex size-12 items-center justify-center rounded-full border border-gold/50">
                  <Emblem size={26} />
                </div>
              </div>
              <p className="mt-1 text-[9px] uppercase tracking-wider text-[#a16207]">Official Seal</p>
            </div>

            <div className="text-right">
              <div className="ml-auto h-8 w-36 border-b border-[#0f1b2d]/30" />
              <p className="mt-1 text-xs font-medium text-[#0f1b2d]">Controller of Examinations</p>
              <p className="text-[10px] text-[#5a6b82]">Issued {formatDate(cert.issuedAt)}</p>
            </div>
          </div>

          {/* Verification strip */}
          <div className="relative mt-8 flex items-center justify-between border-t border-[#dee5ef] pt-4">
            <div className="text-left">
              <p className="text-[10px] uppercase tracking-wider text-[#5a6b82]">Certificate ID</p>
              <p className="font-mono text-xs text-[#0f1b2d]">{cert.id}</p>
              <p className="mt-1 text-[10px] text-[#5a6b82]">Verify at nfsu-lms · /verify/{cert.id}</p>
            </div>
            <div className="flex size-14 items-center justify-center rounded-md border border-[#dee5ef] bg-white">
              <QrCode className="size-10 text-[#1E3A5F]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

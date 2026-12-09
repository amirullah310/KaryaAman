import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { ContractPdf } from "./ContractPdf";
import { buildContractArticles } from "./articles";
import { ContractTermsSchema } from "./schema";
import { verificationCode } from "./verification";
import type { Tables } from "@/lib/supabase/database.types";

/**
 * Membuat respons PDF kontrak dari satu baris `contracts`.
 * Dipakai oleh DUA route yang otorisasinya berbeda (freelancer via sesi,
 * klien via token). Otorisasi dilakukan di route masing-masing SEBELUM
 * memanggil fungsi ini; fungsi ini sendiri tidak memeriksa akses.
 */
export async function contractPdfResponse(
  contract: Tables<"contracts">,
  appOrigin: string,
): Promise<Response> {
  const parsed = ContractTermsSchema.safeParse(contract.terms);
  if (!parsed.success) {
    console.error("[pdf] snapshot kontrak tidak valid", contract.id);
    return new Response("Kontrak tidak dapat dibuat.", { status: 500 });
  }
  const terms = parsed.data;
  const accepted = contract.status === "accepted" && !!contract.accepted_at && !!contract.accepted_name;

  const articles = buildContractArticles(terms, {
    termsHash: contract.terms_hash,
    acceptance: accepted
      ? { name: contract.accepted_name!, acceptedAt: contract.accepted_at!, ip: contract.accepted_ip }
      : null,
  });

  const buffer = await renderToBuffer(
    <ContractPdf
      articles={articles}
      projectCode={terms.project.code}
      version={contract.version}
      accepted={accepted}
      verificationCode={verificationCode(contract.terms_hash)}
      verifyUrl={`${appOrigin}/verifikasi`}
    />,
  );

  const filename = `Kontrak-${terms.project.code}-v${contract.version}.pdf`;
  return new Response(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${filename}"`,
      // Dokumen pribadi: jangan disimpan cache bersama (CDN/proxy).
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

/** Origin aplikasi untuk URL verifikasi di PDF. */
export function appOriginFrom(request: Request): string {
  return process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") || new URL(request.url).origin;
}

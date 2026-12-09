import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  BadgeCheck,
  CalendarDays,
  Download,
  Hammer,
  Lock,
  MessageCircle,
  RefreshCcw,
  Wallet,
} from "lucide-react";
import {
  getCurrentContract,
  getFreelancerPublicProfile,
  resolveClientToken,
} from "@/lib/client-access";
import { createAdminClient } from "@/lib/supabase/admin";
import { ContractTermsSchema } from "@/lib/contract/schema";
import { buildContractArticles } from "@/lib/contract/articles";
import { verificationCode } from "@/lib/contract/verification";
import { formatDate, formatDateTime, formatRupiah } from "@/lib/format";
import { formatWhatsappLocal } from "@/lib/phone";
import { logEvent } from "@/lib/events";
import { Button } from "@/components/ui/button";
import { FlowStepper } from "@/components/shared/flow-stepper";
import { StatusBadge } from "@/components/shared/status-badge";
import { Timeline } from "@/components/shared/timeline";
import { ContractArticles } from "@/components/shared/contract-articles";
import { AcceptContractForm } from "@/components/client/accept-contract-form";

/**
 * Halaman klien (tanpa login). URL berisi token rahasia, jadi:
 * - noindex: jangan sampai terindeks mesin pencari;
 * - referrer no-referrer: saat klien mengklik link keluar (mis. WhatsApp),
 *   browser TIDAK mengirim URL ini (beserta token) di header Referer.
 *   Header HTTP yang sama juga dipasang di next.config.ts.
 */
export const metadata: Metadata = {
  title: "Proyek untuk Anda",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Event yang hanya relevan untuk freelancer tidak ditampilkan ke klien.
const HIDDEN_FROM_CLIENT = new Set(["client_link_rotated"]);

export default async function ClientProjectPage({ params }: PageProps<"/p/[token]">) {
  const { token } = await params;

  // Satu-satunya gerbang otorisasi klien: token → hash → proyek.
  const project = await resolveClientToken(token);
  if (!project) notFound();

  const admin = createAdminClient();
  const [contract, freelancer, { data: events }] = await Promise.all([
    getCurrentContract(project.id),
    getFreelancerPublicProfile(project.freelancer_id),
    admin
      .from("project_events")
      .select("id, actor, type, created_at")
      .eq("project_id", project.id)
      .order("created_at", { ascending: false }),
  ]);

  const parsedTerms = contract ? ContractTermsSchema.safeParse(contract.terms) : null;
  const terms = parsedTerms?.success ? parsedTerms.data : null;

  // Catat "klien membuka kontrak" sekali per versi kontrak, agar freelancer
  // tahu link sudah dibuka. Tidak mencatat ulang setiap kali halaman dimuat.
  if (contract && project.status === "awaiting_agreement") {
    const alreadyViewed = (events ?? []).some(
      (e) => e.type === "contract_viewed" && e.created_at >= contract.created_at,
    );
    if (!alreadyViewed) {
      await logEvent(project.id, "client", "contract_viewed", { version: contract.version });
    }
  }

  const accepted = contract?.status === "accepted" && !!contract.accepted_at && !!contract.accepted_name;
  const articles =
    terms && contract
      ? buildContractArticles(terms, {
          termsHash: contract.terms_hash,
          acceptance: accepted
            ? { name: contract.accepted_name!, acceptedAt: contract.accepted_at!, ip: contract.accepted_ip }
            : null,
        })
      : [];

  const freelancerName = freelancer?.full_name || "Freelancer";
  const pdfHref = `/api/client/${token}/contract/pdf`;
  const visibleEvents = (events ?? []).filter((e) => !HIDDEN_FROM_CLIENT.has(e.type));

  const highlights = terms
    ? [
        { icon: Wallet, label: "Nilai pekerjaan", value: formatRupiah(terms.fee.price) },
        { icon: RefreshCcw, label: "Revisi gratis", value: `${terms.revisions.max_revisions} kali` },
        {
          icon: CalendarDays,
          label: "Tenggat",
          value: terms.timeline.deadline ? formatDate(terms.timeline.deadline) : "Disepakati bersama",
        },
        { icon: Lock, label: "File asli", value: "Terbuka setelah lunas" },
      ]
    : [];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b bg-surface">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center justify-between px-4">
          <span className="font-bold tracking-tight text-ink">KaryaAman</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            <Lock className="size-3.5" aria-hidden />
            Halaman pribadi klien
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-5 px-4 py-6 sm:py-10">
        {/* Identitas proyek & freelancer */}
        <section className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-muted-foreground">
              {project.code}
            </span>
            <StatusBadge status={project.status} />
          </div>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-ink">{project.title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Untuk {project.client_name}</p>

          <div className="mt-5 flex items-center gap-3 rounded-xl bg-muted/60 p-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-primary-foreground">
              {freelancerName.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-ink">{freelancerName}</p>
              <p className="truncate text-xs text-muted-foreground">{freelancer?.profession ?? "Freelancer kreatif"}</p>
            </div>
            {freelancer?.whatsapp && (
              <Button asChild variant="outline" size="sm">
                <a
                  href={`https://wa.me/${freelancer.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Hubungi ${freelancerName} via WhatsApp ${formatWhatsappLocal(freelancer.whatsapp)}`}
                >
                  <MessageCircle aria-hidden />
                  <span className="hidden sm:inline">WhatsApp</span>
                </a>
              </Button>
            )}
          </div>

          <div className="mt-5">
            <FlowStepper status={project.status} />
          </div>
        </section>

        {/* Langkah 1: Kontrak */}
        {project.status === "awaiting_agreement" && contract && terms && (
          <>
            <section className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-6">
              <p className="text-xs font-semibold tracking-wide text-primary uppercase">Langkah 1 · Kontrak</p>
              <h2 className="mt-1 text-lg font-bold text-ink">Baca dan setujui kontrak kerja</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Kontrak ini mengatur harga, jumlah revisi, dan kapan file asli diserahkan. Setelah kamu setuju,{" "}
                {freelancerName} mulai bekerja.
              </p>
              <dl className="mt-4 grid grid-cols-2 gap-3">
                {highlights.map(({ icon: Icon, label, value }) => (
                  <div key={label} className="rounded-xl bg-muted/60 p-3">
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Icon className="size-3.5" aria-hidden />
                      {label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-ink">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-8">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-muted-foreground">Versi {contract.version}</p>
                <Button asChild variant="outline" size="sm">
                  <a href={pdfHref} target="_blank" rel="noopener noreferrer">
                    <Download aria-hidden />
                    Unduh PDF
                  </a>
                </Button>
              </div>
              <ContractArticles articles={articles} heading="Perjanjian Kerja Jasa Kreatif" />
            </section>

            <section className="rounded-2xl bg-surface p-5 shadow-soft ring-2 ring-coral/40 sm:p-6">
              <h2 className="mb-4 text-lg font-bold text-ink">Persetujuan</h2>
              <AcceptContractForm
                token={token}
                contractId={contract.id}
                termsHash={contract.terms_hash}
                version={contract.version}
              />
            </section>
          </>
        )}

        {/* Kontrak sudah disetujui: ringkasan persetujuan */}
        {accepted && contract && (
          <section className="rounded-2xl bg-success/10 p-5 ring-1 ring-success/30 sm:p-6">
            <div className="flex items-start gap-3">
              <BadgeCheck className="mt-0.5 size-6 shrink-0 text-success-strong" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-ink">Kontrak disetujui oleh {contract.accepted_name}</p>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {formatDateTime(contract.accepted_at!)} WIB · kode verifikasi {verificationCode(contract.terms_hash)}
                </p>
                <Button asChild variant="outline" size="sm" className="mt-3">
                  <a href={pdfHref} target="_blank" rel="noopener noreferrer">
                    <Download aria-hidden />
                    Unduh kontrak (PDF)
                  </a>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Langkah 2: menunggu karya (fitur unggah & preview di Fase 3–4) */}
        {project.status === "active" && (
          <section className="flex flex-col items-center rounded-2xl border border-dashed bg-surface px-6 py-10 text-center">
            <Hammer className="size-9 text-primary" aria-hidden />
            <p className="mt-3 font-semibold text-ink">{freelancerName} sedang mengerjakan proyekmu</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Preview hasil karya akan muncul di halaman ini. Simpan link ini untuk membukanya kembali.
            </p>
          </section>
        )}

        {project.status === "cancelled" && (
          <section className="rounded-2xl bg-danger/10 p-5 text-sm text-danger-strong ring-1 ring-danger/30">
            Proyek ini sudah dibatalkan.
          </section>
        )}

        <section className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-6">
          <h2 className="mb-4 font-bold text-ink">Riwayat proyek</h2>
          <Timeline events={visibleEvents} />
        </section>
      </main>

      <footer className="py-6 text-center text-xs text-muted-foreground">
        Dilindungi KaryaAman · File asli hanya terbuka setelah pembayaran lunas
      </footer>
    </div>
  );
}

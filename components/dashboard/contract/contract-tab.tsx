"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  BadgeCheck,
  Clock3,
  Download,
  Eye,
  EyeOff,
  Link2,
  Loader2,
  PencilLine,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ContractArticles } from "@/components/shared/contract-articles";
import { ContractEditor, type FreelancerIdentity } from "./contract-editor";
import { ShareLinkDialog } from "./share-link-dialog";
import { buildContractArticles, type ContractAcceptance } from "@/lib/contract/articles";
import { verificationCode } from "@/lib/contract/verification";
import type { ContractFormInput, ContractTerms } from "@/lib/contract/schema";
import type { ProjectStatus } from "@/lib/project-status";
import { formatDateTime } from "@/lib/format";
import { rotateClientLink } from "@/app/dashboard/proyek/contract-actions";

export type CurrentContract = {
  id: string;
  version: number;
  status: "sent" | "accepted";
  terms: ContractTerms;
  termsHash: string;
  createdAt: string;
  acceptance: ContractAcceptance | null;
};

type Props = {
  projectId: string;
  projectCode: string;
  projectStatus: ProjectStatus;
  freelancer: FreelancerIdentity;
  defaultFormValues: ContractFormInput;
  contract: CurrentContract | null;
  viewedAt: string | null;
};

/**
 * Isi tab Kontrak. Komponen ini tetap ter-mount saat server me-refresh data
 * setelah kontrak dikirim, sehingga dialog link (yang hanya muncul sekali)
 * tidak hilang ketika tampilan berganti dari editor ke ringkasan.
 */
export function ContractTab(props: Props) {
  const { projectId, projectCode, projectStatus, freelancer, defaultFormValues, contract, viewedAt } = props;
  const [token, setToken] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const canSend = projectStatus === "draft";
  const canRevise = projectStatus === "awaiting_agreement" && contract?.status === "sent";
  const showEditor = canSend || (canRevise && editing);

  return (
    <>
      <ShareLinkDialog
        token={token}
        onClose={() => setToken(null)}
        clientName={contract?.terms.client.name ?? String(defaultFormValues.clientName)}
        clientContact={contract?.terms.client.contact ?? null}
        projectTitle={contract?.terms.project.title ?? String(defaultFormValues.title)}
      />

      {showEditor ? (
        <ContractEditor
          projectId={projectId}
          projectCode={projectCode}
          mode={canSend ? "send" : "revise"}
          defaultValues={defaultFormValues}
          freelancer={freelancer}
          onCancel={canRevise ? () => setEditing(false) : undefined}
          onSent={({ token: newToken }) => {
            setEditing(false);
            if (newToken) setToken(newToken);
          }}
        />
      ) : contract ? (
        <ContractSummary
          projectId={projectId}
          contract={contract}
          viewedAt={viewedAt}
          canRevise={canRevise}
          onEdit={() => setEditing(true)}
          onNewToken={setToken}
          linkAvailable={projectStatus !== "cancelled"}
        />
      ) : (
        <p className="text-sm text-muted-foreground">Kontrak tidak tersedia.</p>
      )}
    </>
  );
}

function ContractSummary({
  projectId,
  contract,
  viewedAt,
  canRevise,
  onEdit,
  onNewToken,
  linkAvailable,
}: {
  projectId: string;
  contract: CurrentContract;
  viewedAt: string | null;
  canRevise: boolean;
  onEdit: () => void;
  onNewToken: (token: string) => void;
  linkAvailable: boolean;
}) {
  const accepted = contract.status === "accepted" && contract.acceptance;
  const articles = buildContractArticles(contract.terms, {
    termsHash: contract.termsHash,
    acceptance: contract.acceptance,
  });

  return (
    <div className="flex flex-col gap-4">
      <div
        className={
          accepted
            ? "rounded-2xl bg-success/10 p-4 ring-1 ring-success/30 sm:p-5"
            : "rounded-2xl bg-warning/10 p-4 ring-1 ring-warning/30 sm:p-5"
        }
      >
        <div className="flex items-start gap-3">
          {accepted ? (
            <BadgeCheck className="mt-0.5 size-6 shrink-0 text-success-strong" aria-hidden />
          ) : (
            <Clock3 className="mt-0.5 size-6 shrink-0 text-warning-strong" aria-hidden />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-ink">
              {accepted
                ? `Disetujui oleh ${contract.acceptance!.name}`
                : "Menunggu persetujuan klien"}
            </p>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Versi {contract.version} ·{" "}
              {accepted
                ? `${formatDateTime(contract.acceptance!.acceptedAt)} WIB`
                : `dikirim ${formatDateTime(contract.createdAt)} WIB`}
            </p>
            {!accepted && (
              <p className="mt-2 inline-flex items-center gap-1.5 text-sm">
                {viewedAt ? (
                  <>
                    <Eye className="size-4 text-primary" aria-hidden />
                    <span>Klien sudah membuka link ({formatDateTime(viewedAt)} WIB)</span>
                  </>
                ) : (
                  <>
                    <EyeOff className="size-4 text-muted-foreground" aria-hidden />
                    <span className="text-muted-foreground">Klien belum membuka link</span>
                  </>
                )}
              </p>
            )}
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-surface px-2 py-0.5 font-mono text-xs text-ink ring-1 ring-border">
              <ShieldCheck className="size-3.5 text-primary" aria-hidden />
              Kode verifikasi {verificationCode(contract.termsHash)}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            {/* Route handler membuat PDF on-demand dari snapshot kontrak. */}
            <a href={`/api/contracts/${contract.id}/pdf`} target="_blank" rel="noopener">
              <Download aria-hidden />
              Unduh PDF
            </a>
          </Button>
          {canRevise && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <PencilLine aria-hidden />
              Ubah kontrak
            </Button>
          )}
          {linkAvailable && <RotateLinkButton projectId={projectId} onNewToken={onNewToken} />}
        </div>
      </div>

      <div className="rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-8">
        <ContractArticles articles={articles} heading="Perjanjian Kerja Jasa Kreatif" />
      </div>
    </div>
  );
}

function RotateLinkButton({ projectId, onNewToken }: { projectId: string; onNewToken: (t: string) => void }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function confirm() {
    startTransition(async () => {
      const result = await rotateClientLink(projectId);
      setOpen(false);
      if (result.ok) onNewToken(result.token);
      else toast.error(result.error);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Link2 aria-hidden />
          Buat link baru
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Buat link klien baru?</DialogTitle>
          <DialogDescription>
            Link lama langsung tidak bisa dipakai lagi. Gunakan ini jika link hilang atau terkirim ke orang
            yang salah. Kirim link baru ke klien setelahnya.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={pending}>
              Batal
            </Button>
          </DialogClose>
          <Button onClick={confirm} disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />}
            Ya, buat link baru
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

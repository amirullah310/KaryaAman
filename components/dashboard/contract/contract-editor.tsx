"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertTriangle, Eye, Loader2, PencilLine, Plus, Send, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RupiahInput } from "@/components/shared/rupiah-input";
import { ContractArticles } from "@/components/shared/contract-articles";
import {
  CONTRACT_SCHEMA_VERSION,
  contractFormSchema,
  type ContractFormInput,
  type ContractFormOutput,
  type ContractTerms,
} from "@/lib/contract/schema";
import { buildContractArticles } from "@/lib/contract/articles";
import { SERVICE_PRESETS, getServicePreset } from "@/lib/contract/presets";
import { cn } from "@/lib/utils";
import { sendContract } from "@/app/dashboard/proyek/contract-actions";

export type FreelancerIdentity = { name: string; profession: string | null; contact: string | null };

type Props = {
  projectId: string;
  projectCode: string;
  mode: "send" | "revise";
  defaultValues: ContractFormInput;
  freelancer: FreelancerIdentity;
  onSent: (result: { token: string | null; version: number }) => void;
  onCancel?: () => void;
};

const digits = (v: unknown) => Number(String(v ?? "").replace(/\D/g, "")) || 0;

/**
 * Menyusun "terms" sementara dari isian form yang mungkin belum lengkap,
 * khusus untuk pratinjau. Field kosong diganti penanda "…" agar freelancer
 * melihat bagian mana yang belum diisi. Yang dikirim ke server tetap hasil
 * validasi zod penuh, bukan objek ini.
 */
function toPreviewTerms(v: ContractFormInput, code: string, f: FreelancerIdentity): ContractTerms {
  const text = (s: unknown, fallback = "…") => (typeof s === "string" && s.trim() ? s.trim() : fallback);
  const date = (s: unknown) => (typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null);
  return {
    schema_version: CONTRACT_SCHEMA_VERSION,
    freelancer: { name: text(f.name), profession: f.profession, contact: f.contact ?? "…" },
    client: { name: text(v.clientName), contact: typeof v.clientContact === "string" && v.clientContact.trim() ? v.clientContact.trim() : null },
    project: {
      code,
      service_type: v.serviceType,
      title: text(v.title),
      scope: text(v.scope),
      deliverables: (v.deliverables ?? []).map((d) => text(d?.value)),
      file_formats: text(v.fileFormats),
    },
    fee: { price: digits(v.price), currency: "IDR", payment_due_days: digits(v.paymentDueDays) || 1 },
    revisions: { max_revisions: digits(v.maxRevisions), extra_revision_fee: digits(v.extraRevisionFee) },
    timeline: { start_date: date(v.startDate) ?? "2000-01-01", deadline: date(v.deadline) },
    ip: { transfer_on_full_payment: true, portfolio_allowed: !!v.portfolioAllowed },
    cancellation_fee_percent: Math.min(100, digits(v.cancellationFeePercent)),
    dispute: "musyawarah",
    notes: typeof v.notes === "string" && v.notes.trim() ? v.notes.trim() : null,
  };
}

export function ContractEditor({ projectId, projectCode, mode, defaultValues, freelancer, onSent, onCancel }: Props) {
  const [pending, startTransition] = useTransition();
  // Di layar kecil form dan pratinjau bergantian; di layar lebar tampil berdampingan.
  const [mobileView, setMobileView] = useState<"form" | "preview">("form");

  const form = useForm<ContractFormInput, unknown, ContractFormOutput>({
    resolver: zodResolver(contractFormSchema),
    defaultValues,
  });
  const { errors } = form.formState;
  const deliverables = useFieldArray({ control: form.control, name: "deliverables" });

  // useWatch memicu render ulang setiap isian berubah → pratinjau selalu terkini.
  const watched = useWatch({ control: form.control }) as ContractFormInput;
  const articles = useMemo(
    () => buildContractArticles(toPreviewTerms(watched, projectCode, freelancer)),
    [watched, projectCode, freelancer],
  );

  const profileIncomplete = !freelancer.contact || freelancer.name.trim().length < 2;

  function applyPreset() {
    const preset = getServicePreset(form.getValues("serviceType"));
    if (!preset || preset.id === "lainnya") return;
    form.setValue("scope", preset.scope, { shouldValidate: true });
    form.setValue("fileFormats", preset.fileFormats, { shouldValidate: true });
    form.setValue("maxRevisions", String(preset.maxRevisions), { shouldValidate: true });
    deliverables.replace(preset.deliverables.map((value) => ({ value })));
    toast.success(`Contoh isi “${preset.label}” diterapkan. Sesuaikan seperlunya.`);
  }

  function onSubmit(values: ContractFormOutput) {
    startTransition(async () => {
      const result = await sendContract(projectId, values);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(
        mode === "send"
          ? "Kontrak terkirim. Bagikan link ke klien."
          : `Kontrak versi ${result.version} tersimpan. Klien cukup membuka link yang sama.`,
      );
      onSent({ token: result.token, version: result.version });
    });
  }

  const serviceType = useWatch({ control: form.control, name: "serviceType" });

  return (
    <div className="flex flex-col gap-4">
      {profileIncomplete && (
        <div className="flex items-start gap-3 rounded-2xl bg-warning/10 p-4 text-sm text-warning-strong ring-1 ring-warning/30">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p>
            Nama dan nomor WhatsApp kamu tercantum sebagai Pihak Pertama di kontrak.{" "}
            <Link href="/dashboard/profil" className="font-semibold underline">
              Lengkapi profil
            </Link>{" "}
            sebelum mengirim.
          </p>
        </div>
      )}

      {/* Pengalih tampilan untuk ponsel */}
      <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 lg:hidden" role="tablist">
        {(["form", "preview"] as const).map((view) => (
          <button
            key={view}
            type="button"
            role="tab"
            aria-selected={mobileView === view}
            onClick={() => setMobileView(view)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium",
              mobileView === view ? "bg-surface text-ink shadow-soft" : "text-muted-foreground",
            )}
          >
            {view === "form" ? <PencilLine className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
            {view === "form" ? "Isi kontrak" : "Pratinjau"}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
          className={cn(
            "flex flex-col gap-8 rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-6",
            mobileView === "preview" && "hidden lg:flex",
          )}
        >
          <FieldSet>
            <FieldLegend>Pekerjaan</FieldLegend>
            <FieldGroup>
              <Field data-invalid={!!errors.serviceType}>
                <FieldLabel htmlFor="serviceType">Jenis jasa</FieldLabel>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Controller
                    control={form.control}
                    name="serviceType"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="serviceType" className="w-full sm:flex-1">
                          <SelectValue placeholder="Pilih jenis jasa" />
                        </SelectTrigger>
                        <SelectContent>
                          {SERVICE_PRESETS.map((p) => (
                            <SelectItem key={p.id} value={p.id}>
                              {p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={applyPreset}
                    disabled={serviceType === "lainnya"}
                  >
                    <Sparkles aria-hidden />
                    Isi contoh
                  </Button>
                </div>
                <FieldDescription>“Isi contoh” mengisi ruang lingkup, hasil, dan format file.</FieldDescription>
              </Field>

              <Field data-invalid={!!errors.title}>
                <FieldLabel htmlFor="c-title">Judul proyek</FieldLabel>
                <Input id="c-title" aria-invalid={!!errors.title} {...form.register("title")} />
                <FieldError errors={[errors.title]} />
              </Field>

              <Field data-invalid={!!errors.scope}>
                <FieldLabel htmlFor="scope">Ruang lingkup</FieldLabel>
                <Textarea id="scope" rows={4} aria-invalid={!!errors.scope} {...form.register("scope")} />
                <FieldError errors={[errors.scope]} />
              </Field>

              <Field data-invalid={!!errors.deliverables}>
                <FieldLabel>Hasil yang diserahkan</FieldLabel>
                <div className="flex flex-col gap-2">
                  {deliverables.fields.map((item, index) => (
                    <div key={item.id} className="flex gap-2">
                      <Input
                        aria-label={`Hasil ke-${index + 1}`}
                        aria-invalid={!!errors.deliverables?.[index]?.value}
                        {...form.register(`deliverables.${index}.value`)}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Hapus hasil ke-${index + 1}`}
                        onClick={() => deliverables.remove(index)}
                        disabled={deliverables.fields.length === 1}
                      >
                        <X aria-hidden />
                      </Button>
                    </div>
                  ))}
                </div>
                <FieldError
                  errors={[
                    errors.deliverables?.root ?? errors.deliverables,
                    ...(Array.isArray(errors.deliverables) ? errors.deliverables.map((e) => e?.value) : []),
                  ].filter((e): e is { message?: string } => !!e?.message)}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="self-start"
                  onClick={() => deliverables.append({ value: "" })}
                  disabled={deliverables.fields.length >= 15}
                >
                  <Plus aria-hidden />
                  Tambah butir
                </Button>
              </Field>

              <Field data-invalid={!!errors.fileFormats}>
                <FieldLabel htmlFor="fileFormats">Format file akhir</FieldLabel>
                <Input id="fileFormats" placeholder="PNG, PDF, SVG" aria-invalid={!!errors.fileFormats} {...form.register("fileFormats")} />
                <FieldError errors={[errors.fileFormats]} />
              </Field>
            </FieldGroup>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Klien</FieldLegend>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field data-invalid={!!errors.clientName}>
                <FieldLabel htmlFor="c-clientName">Nama klien</FieldLabel>
                <Input id="c-clientName" aria-invalid={!!errors.clientName} {...form.register("clientName")} />
                <FieldError errors={[errors.clientName]} />
              </Field>
              <Field data-invalid={!!errors.clientContact}>
                <FieldLabel htmlFor="c-clientContact">Kontak klien</FieldLabel>
                <Input
                  id="c-clientContact"
                  placeholder="0812… / email"
                  aria-invalid={!!errors.clientContact}
                  {...form.register("clientContact")}
                />
                <FieldDescription>Nomor WA dipakai untuk tombol kirim link.</FieldDescription>
                <FieldError errors={[errors.clientContact]} />
              </Field>
            </div>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Biaya & jadwal</FieldLegend>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field data-invalid={!!errors.price}>
                <FieldLabel htmlFor="c-price">Nilai pekerjaan</FieldLabel>
                <Controller
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <RupiahInput id="c-price" aria-invalid={!!errors.price} value={field.value} onChange={field.onChange} onBlur={field.onBlur} name={field.name} ref={field.ref} />
                  )}
                />
                <FieldError errors={[errors.price]} />
              </Field>
              <Field data-invalid={!!errors.paymentDueDays}>
                <FieldLabel htmlFor="paymentDueDays">Tenggat bayar (hari)</FieldLabel>
                <Input id="paymentDueDays" type="number" inputMode="numeric" min={1} max={30} aria-invalid={!!errors.paymentDueDays} {...form.register("paymentDueDays")} />
                <FieldDescription>Dihitung sejak klien menyetujui hasil.</FieldDescription>
                <FieldError errors={[errors.paymentDueDays]} />
              </Field>
              <Field data-invalid={!!errors.startDate}>
                <FieldLabel htmlFor="startDate">Tanggal mulai</FieldLabel>
                <Input id="startDate" type="date" aria-invalid={!!errors.startDate} {...form.register("startDate")} />
                <FieldError errors={[errors.startDate]} />
              </Field>
              <Field data-invalid={!!errors.deadline}>
                <FieldLabel htmlFor="c-deadline">Tenggat selesai</FieldLabel>
                <Input id="c-deadline" type="date" aria-invalid={!!errors.deadline} {...form.register("deadline")} />
                <FieldError errors={[errors.deadline]} />
              </Field>
            </div>
          </FieldSet>

          <FieldSet>
            <FieldLegend>Revisi, hak karya & pembatalan</FieldLegend>
            <FieldDescription>Angka-angka ini dijalankan otomatis oleh sistem setelah kontrak disetujui.</FieldDescription>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field data-invalid={!!errors.maxRevisions}>
                <FieldLabel htmlFor="c-maxRevisions">Revisi gratis</FieldLabel>
                <Input id="c-maxRevisions" type="number" inputMode="numeric" min={0} max={10} aria-invalid={!!errors.maxRevisions} {...form.register("maxRevisions")} />
                <FieldError errors={[errors.maxRevisions]} />
              </Field>
              <Field data-invalid={!!errors.extraRevisionFee}>
                <FieldLabel htmlFor="c-extraRevisionFee">Biaya revisi tambahan</FieldLabel>
                <Controller
                  control={form.control}
                  name="extraRevisionFee"
                  render={({ field }) => (
                    <RupiahInput id="c-extraRevisionFee" aria-invalid={!!errors.extraRevisionFee} value={field.value} onChange={field.onChange} onBlur={field.onBlur} name={field.name} ref={field.ref} />
                  )}
                />
                <FieldDescription>0 = revisi di luar batas ditutup.</FieldDescription>
                <FieldError errors={[errors.extraRevisionFee]} />
              </Field>
              <Field data-invalid={!!errors.cancellationFeePercent}>
                <FieldLabel htmlFor="cancellationFeePercent">Biaya pembatalan (%)</FieldLabel>
                <Input id="cancellationFeePercent" type="number" inputMode="numeric" min={0} max={100} aria-invalid={!!errors.cancellationFeePercent} {...form.register("cancellationFeePercent")} />
                <FieldError errors={[errors.cancellationFeePercent]} />
              </Field>
              <Field orientation="horizontal" className="self-end">
                <Controller
                  control={form.control}
                  name="portfolioAllowed"
                  render={({ field }) => (
                    <Checkbox id="portfolioAllowed" checked={field.value} onCheckedChange={(v) => field.onChange(v === true)} />
                  )}
                />
                <FieldLabel htmlFor="portfolioAllowed" className="font-normal">
                  Boleh dipajang di portofolio
                </FieldLabel>
              </Field>
            </div>
            <Field data-invalid={!!errors.notes}>
              <FieldLabel htmlFor="notes">Ketentuan tambahan (opsional)</FieldLabel>
              <Textarea id="notes" rows={2} aria-invalid={!!errors.notes} {...form.register("notes")} />
              <FieldError errors={[errors.notes]} />
            </Field>
          </FieldSet>

          <div className="flex flex-wrap gap-2 border-t pt-5">
            <Button type="submit" size="lg" variant="cta" disabled={pending || profileIncomplete}>
              {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
              {mode === "send" ? "Kirim ke klien" : "Simpan versi baru"}
            </Button>
            {onCancel && (
              <Button type="button" size="lg" variant="outline" onClick={onCancel} disabled={pending}>
                Batal
              </Button>
            )}
          </div>
        </form>

        {/* Pratinjau: diperbarui langsung setiap isian berubah */}
        <aside
          aria-label="Pratinjau kontrak"
          className={cn(
            "rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-8 lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto",
            mobileView === "form" && "hidden lg:block",
          )}
        >
          <p className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
            <Eye className="size-3.5" aria-hidden />
            Pratinjau langsung
          </p>
          <ContractArticles articles={articles} heading="Perjanjian Kerja Jasa Kreatif" />
        </aside>
      </div>
    </div>
  );
}

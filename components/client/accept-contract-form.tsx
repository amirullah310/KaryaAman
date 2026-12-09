"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, PenLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { acceptContractSchema, type AcceptContractInput } from "@/lib/schemas";

type Props = { token: string; contractId: string; termsHash: string; version: number };

export function AcceptContractForm({ token, contractId, termsHash, version }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [done, setDone] = useState(false);
  const form = useForm<AcceptContractInput>({
    resolver: zodResolver(acceptContractSchema),
    // contractId & termsHash = versi yang sedang ditampilkan di halaman ini.
    defaultValues: { contractId, termsHash, name: "", agree: false },
  });
  const { errors } = form.formState;

  function onSubmit(values: AcceptContractInput) {
    startTransition(async () => {
      try {
        const res = await fetch(`/api/client/${token}/contract/accept`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(values),
        });
        const json = (await res.json().catch(() => ({}))) as { error?: string };
        if (!res.ok) {
          toast.error(json.error ?? "Persetujuan gagal. Coba lagi.");
          if (res.status === 409) router.refresh();
          return;
        }
        setDone(true);
        toast.success("Terima kasih! Kontrak sudah disetujui.");
        router.refresh();
      } catch {
        toast.error("Koneksi bermasalah. Periksa internet lalu coba lagi.");
      }
    });
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="accept-name">Nama lengkap</FieldLabel>
          <Input id="accept-name" autoComplete="name" aria-invalid={!!errors.name} {...form.register("name")} />
          <FieldDescription>Diketik sebagai tanda persetujuan elektronik dan dicetak di Pasal 9.</FieldDescription>
          <FieldError errors={[errors.name]} />
        </Field>
        <Field orientation="horizontal" data-invalid={!!errors.agree}>
          <Controller
            control={form.control}
            name="agree"
            render={({ field }) => (
              <Checkbox
                id="accept-agree"
                checked={field.value}
                onCheckedChange={(v) => field.onChange(v === true)}
                aria-invalid={!!errors.agree}
              />
            )}
          />
          <FieldLabel htmlFor="accept-agree" className="font-normal leading-snug">
            Saya telah membaca dan menyetujui seluruh isi kontrak versi {version}.
          </FieldLabel>
        </Field>
        <FieldError errors={[errors.agree]} />
        <Button type="submit" size="lg" variant="cta" disabled={pending || done}>
          {pending ? <Loader2 className="animate-spin" aria-hidden /> : <PenLine aria-hidden />}
          Setujui kontrak
        </Button>
      </FieldGroup>
    </form>
  );
}

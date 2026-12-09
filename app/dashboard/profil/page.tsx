import type { Metadata } from "next";
import { requireFreelancer } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { PageHeader } from "@/components/dashboard/page-header";

export const metadata: Metadata = { title: "Profil" };

/** "6281234567890" → "081234567890" supaya tampil seperti yang biasa diketik orang. */
function toLocalPhone(value: string | null): string {
  if (!value) return "";
  return value.startsWith("62") ? "0" + value.slice(2) : value;
}

export default async function ProfilePage() {
  const user = await requireFreelancer();
  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <>
      <PageHeader title="Profil" description="Data ini dipakai di kontrak dan halaman pembayaran klien." />
      <div className="max-w-xl rounded-2xl bg-surface p-5 shadow-soft ring-1 ring-border sm:p-8">
        <ProfileForm
          defaultValues={{
            fullName: profile?.full_name ?? "",
            profession: profile?.profession ?? "",
            whatsapp: toLocalPhone(profile?.whatsapp ?? null),
            bankName: profile?.bank_name ?? "",
            bankAccountNumber: profile?.bank_account_number ?? "",
            bankAccountName: profile?.bank_account_name ?? "",
          }}
        />
      </div>
    </>
  );
}

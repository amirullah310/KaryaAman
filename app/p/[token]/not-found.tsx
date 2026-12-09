import { LinkIcon } from "lucide-react";

// Dipakai jika token salah, sudah diganti freelancer, atau formatnya rusak.
// Pesannya sengaja sama untuk semua kasus agar tidak membocorkan informasi.
export default function ClientLinkNotFound() {
  return (
    <main id="konten" className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <LinkIcon className="size-7" aria-hidden />
      </span>
      <h1 className="mt-5 text-xl font-bold text-ink">Link tidak berlaku</h1>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        Link ini salah atau sudah diganti oleh freelancer. Minta link terbaru kepada freelancer yang mengirimkannya.
      </p>
    </main>
  );
}

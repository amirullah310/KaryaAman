import { Logo } from "@/components/shared/logo";

// Kerangka halaman masuk/daftar: logo di atas, kartu form di tengah.
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <Logo className="mb-8 text-lg" />
      <div className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-soft ring-1 ring-border sm:p-8">
        <h1 className="text-xl font-bold text-ink">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-muted-foreground">{description}</p>
        {children}
      </div>
    </main>
  );
}

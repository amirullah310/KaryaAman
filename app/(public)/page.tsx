import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarClock,
  Check,
  Download,
  EyeOff,
  FileSignature,
  FileText,
  Fingerprint,
  Ghost,
  ImageUp,
  KeyRound,
  Link2,
  LockKeyhole,
  RotateCcw,
  Scale,
  ShieldCheck,
  TrendingDown,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { HeroVisual } from "@/components/landing/hero-visual";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { WatermarkArtwork } from "@/components/landing/watermark-artwork";
import artworkReview from "@/public/aset/ilustrasi/ulasan-karya.webp";
import contractAgreement from "@/public/aset/ilustrasi/kesepakatan-kontrak.webp";
import handover from "@/public/aset/ilustrasi/serah-terima.webp";
import printingDesk from "@/public/aset/latar/meja-cetak.webp";

/*
 * Landing page publik. Seluruhnya Server Component statis (tanpa JS klien),
 * supaya cepat dimuat dan skor Lighthouse tinggi. Animasi hanya CSS.
 * Struktur: hero → masalah → cara kerja → fitur → keamanan → ajakan akhir.
 */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Hero />
        <Audience />
        <Problems />
        <HowItWorks />
        <Features />
        <Security />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Pola titik halus di latar, dibuat dengan gradient CSS */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[url(/aset/latar/kertas-titik.svg)] bg-cover bg-center [mask-image:radial-gradient(ellipse_at_top,black_35%,transparent_80%)]"
      />
      <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 md:pt-20 lg:grid-cols-[1.1fr_1fr] lg:gap-6 lg:pb-24">
        <div className="flex flex-col items-start gap-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-soft ring-1 ring-border">
            <span className="size-2 rounded-full bg-primary-light" aria-hidden />
            Untuk freelancer kreatif dengan klien dari DM &amp; WhatsApp
          </span>

          <h1 className="text-[2.6rem] leading-[1.05] font-extrabold tracking-tight text-ink sm:text-6xl lg:text-[4.25rem]">
            Karyamu aman{" "}
            <span className="relative whitespace-nowrap text-primary">
              sampai lunas
              <Underline />
            </span>
            .
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Buat kontrak yang disetujui klien, kirim preview ber-watermark dengan jatah
            revisi yang terhitung, lalu file asli baru terbuka otomatis setelah pembayaran
            masuk. Tanpa kejar-kejaran tagihan.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg" variant="cta" className="h-12 px-6 text-base">
              <Link href="/daftar">
                Mulai gratis
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
              <a href="#cara-kerja">Lihat cara kerjanya</a>
            </Button>
          </div>

          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted-foreground">
            {["Klien tidak perlu daftar akun", "Kontrak PDF siap unduh", "Bayar lewat QRIS & VA"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <Check className="size-4 text-primary" aria-hidden />
                  {item}
                </li>
              ),
            )}
          </ul>
        </div>

        <HeroVisual />
      </div>
    </section>
  );
}

/** Garis coretan tangan di bawah kata kunci headline (SVG buatan sendiri). */
function Underline() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 300 16"
      preserveAspectRatio="none"
      className="absolute -bottom-2 left-0 h-3 w-full text-coral sm:h-4"
    >
      <path
        d="M3 11c60-8 140-10 294-4"
        stroke="currentColor"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Untuk siapa                                                        */
/* ------------------------------------------------------------------ */

function Audience() {
  const roles = ["Desainer logo", "Ilustrator", "Editor video", "Penulis konten", "Fotografer", "Desainer UI"];
  return (
    <section aria-label="Untuk siapa KaryaAman" className="border-y border-border bg-surface">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-4 py-6 sm:flex-row sm:px-6">
        <p className="shrink-0 text-sm font-semibold text-ink">Dibuat untuk</p>
        <ul className="flex flex-wrap justify-center gap-2 sm:justify-start">
          {roles.map((role) => (
            <li
              key={role}
              className="rounded-full bg-background px-3.5 py-1.5 text-sm text-muted-foreground ring-1 ring-border"
            >
              {role}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Masalah                                                            */
/* ------------------------------------------------------------------ */

type Problem = { icon: LucideIcon; title: string; body: string; fix: string };

const PROBLEMS: Problem[] = [
  {
    icon: Ghost,
    title: "Klien menghilang setelah file dikirim",
    body: "File sudah di tangan klien, chat tidak dibalas lagi. Kerja berhari-hari tidak dibayar.",
    fix: "File asli terkunci sampai lunas",
  },
  {
    icon: RotateCcw,
    title: "Revisi tanpa ujung",
    body: "“Sedikit lagi ya, kak.” Tarif per jam turun terus karena revisi tidak pernah dibatasi.",
    fix: "Jatah revisi dihitung sistem",
  },
  {
    icon: Scale,
    title: "Tidak ada kesepakatan tertulis",
    body: "Saat terjadi salah paham, tidak ada pegangan soal harga, lingkup, dan tenggat.",
    fix: "Kontrak disetujui & tercatat",
  },
  {
    icon: TrendingDown,
    title: "Bingung menentukan harga",
    body: "Takut kemahalan, akhirnya banting harga dan ikut merusak pasar sesama freelancer.",
    fix: "Harga & DP jelas sejak awal",
  },
];

function Problems() {
  return (
    <section id="masalah" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
      <div className="relative mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] bg-ink px-5 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
        {/* Pola ombak tinta dari aset, memudar ke bawah agar teks tetap jelas */}
        <div
          aria-hidden
          className="absolute inset-0 bg-[url(/aset/latar/ombak-tinta.svg)] bg-cover bg-top [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
        />
        <div aria-hidden className="absolute -top-24 -right-24 size-72 rounded-full bg-primary/40 blur-3xl" />
        <div aria-hidden className="absolute -bottom-32 -left-20 size-72 rounded-full bg-coral/20 blur-3xl" />

        <div className="relative grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <div className="flex flex-col gap-5">
            <p className="text-sm font-semibold tracking-wide text-primary-light uppercase">Masalahnya</p>
            <h2 className="text-3xl leading-tight font-bold tracking-tight sm:text-4xl">
              Klien dari DM tidak dilindungi siapa pun.
            </h2>
            <p className="leading-relaxed text-white/70">
              Marketplace freelance sudah punya rekening bersama dan aturan revisi. Tapi
              sebagian besar order freelancer lokal datang dari Instagram, WhatsApp, atau
              kenalan, tanpa perlindungan apa pun. Di celah itulah KaryaAman bekerja.
            </p>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2">
            {PROBLEMS.map(({ icon: Icon, title, body, fix }) => (
              <li
                key={title}
                className="flex flex-col gap-3 rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-white/10 text-coral">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm leading-relaxed text-white/65">{body}</p>
                <p className="mt-auto flex items-center gap-1.5 pt-1 text-sm font-semibold text-primary-light">
                  <Check className="size-4" aria-hidden />
                  {fix}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cara kerja                                                         */
/* ------------------------------------------------------------------ */

type Step = { icon: LucideIcon; title: string; body: string; who: string };

// Urutan sama dengan alur status proyek di aplikasi (FlowStepper).
const STEPS: Step[] = [
  {
    icon: FileSignature,
    title: "Kontrak",
    who: "Freelancer → klien",
    body: "Isi harga, DP, jatah revisi, dan tenggat. Klien membuka link rahasia lalu menyetujuinya dengan nama lengkap.",
  },
  {
    icon: ImageUp,
    title: "Hasil karya",
    who: "Freelancer",
    body: "Unggah karya. Server membuat preview ber-watermark; klien hanya melihat preview, bukan file asli.",
  },
  {
    icon: Wallet,
    title: "Pembayaran",
    who: "Klien",
    body: "Setelah karya disetujui, klien membayar pelunasan plus biaya revisi tambahan bila ada.",
  },
  {
    icon: Download,
    title: "Unduh",
    who: "Klien",
    body: "Begitu pembayaran terkonfirmasi, file asli terbuka otomatis. Tidak perlu kirim manual.",
  },
];

// Cerita tiga babak di bawah stepper. Tiap babak menjelaskan satu atau dua
// langkah di atas, dengan ilustrasi buatan tim sebagai penguat suasana.
type Story = {
  image: StaticImageData;
  alt: string;
  steps: string;
  title: string;
  body: string;
  points: string[];
};

const STORIES: Story[] = [
  {
    image: contractAgreement,
    alt: "Freelancer dan klien tersenyum sambil menandatangani kontrak di meja kerja.",
    steps: "Langkah 1",
    title: "Sepakat dulu, baru mulai kerja.",
    body: "Pilih preset jasa, isi harga, DP, jatah revisi, dan tenggat. Klien membuka link rahasia, membaca pasal demi pasal, lalu menyetujui dengan nama lengkap.",
    points: ["Pratinjau kontrak langsung saat mengetik", "PDF kontrak dengan kode verifikasi", "Isi kontrak dikunci setelah disetujui"],
  },
  {
    image: artworkReview,
    alt: "Klien dan ilustrator meninjau gambar burung di tablet sambil minum kopi.",
    steps: "Langkah 2",
    title: "Klien meninjau, kamu tetap memegang file aslinya.",
    body: "Unggah karya, server membuat preview ber-watermark. Klien bisa minta revisi dari halamannya sendiri, dan sistem menghitung sisa jatahnya.",
    points: ["Watermark menyatu dengan file", "Riwayat versi karya", "Revisi lebih dari jatah otomatis ditagihkan"],
  },
  {
    image: handover,
    alt: "Ilustrasi burung dalam amplop hijau, gembok yang terbuka, dan bukti pembayaran.",
    steps: "Langkah 3 & 4",
    title: "Bayar lunas, file asli terbuka sendiri.",
    body: "Tagihan dihitung dari kontrak: pelunasan ditambah revisi tambahan. Begitu pembayaran terkonfirmasi, tombol unduh file asli langsung aktif untuk klien.",
    points: ["Bayar lewat QRIS, VA, atau e-wallet", "Tagihan tidak bisa diubah dari browser", "Unduhan memakai link sementara"],
  },
];

function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-20 px-4 pb-20 sm:px-6 lg:pb-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14">
        <SectionHeading
          eyebrow="Cara kerja"
          title="Empat langkah, satu alur yang dijaga sistem."
          body="Isi kontrak bukan sekadar PDF. Batas revisi, tagihan, dan syarat membuka file asli dijalankan langsung oleh aplikasi."
        />

        {/* Ringkasan alur: urutannya sama dengan status proyek di aplikasi */}
        <ol className="grid gap-1 rounded-3xl bg-surface p-3 shadow-soft ring-1 ring-border sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, who }, index) => (
            <li key={title} className="flex items-center gap-3 rounded-2xl p-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-xs font-semibold text-muted-foreground tabular-nums">0{index + 1}</span>
                <span className="font-bold text-ink">{title}</span>
                <span className="truncate text-xs text-muted-foreground">{who}</span>
              </span>
            </li>
          ))}
        </ol>

        <div className="flex flex-col gap-16 lg:gap-24">
          {STORIES.map((story, index) => (
            <article
              key={story.title}
              className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16"
            >
              {/* Babak genap: gambar di kanan, supaya tata letak berselang-seling */}
              <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
                <div className="overflow-hidden rounded-[2rem] bg-surface p-2 shadow-[0_24px_60px_-28px_rgb(11_31_42/0.4)] ring-1 ring-border">
                  <Image
                    src={story.image}
                    alt={story.alt}
                    placeholder="blur"
                    sizes="(min-width: 1024px) 540px, 100vw"
                    className="aspect-[3/2] w-full rounded-[1.6rem] object-cover"
                  />
                </div>
              </div>
              <div className="flex flex-col gap-5">
                <span className="w-fit rounded-full bg-accent px-3 py-1 text-xs font-semibold text-primary">
                  {story.steps}
                </span>
                <h3 className="text-2xl leading-tight font-bold tracking-tight text-ink sm:text-3xl">
                  {story.title}
                </h3>
                <p className="leading-relaxed text-muted-foreground">{story.body}</p>
                <ul className="flex flex-col gap-2.5">
                  {story.points.map((point) => (
                    <li key={point} className="flex items-start gap-2.5 text-sm text-ink">
                      <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <Check className="size-3" aria-hidden />
                      </span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Fitur (bento grid)                                                 */
/* ------------------------------------------------------------------ */

function Features() {
  return (
    <section id="fitur" className="scroll-mt-20 bg-surface px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <SectionHeading
          eyebrow="Fitur"
          title="Semua yang biasanya kamu urus lewat chat, kini tertata."
        />

        <div className="grid gap-5 md:grid-cols-6">
          {/* Kartu besar: kontrak */}
          <article className="flex flex-col gap-6 overflow-hidden rounded-3xl bg-secondary p-7 md:col-span-4">
            <FeatureText
              icon={FileText}
              title="Kontrak yang benar-benar dijalankan"
              body="Pilih preset jasa, sesuaikan pasal, lihat pratinjau langsung. Setelah disetujui, isi kontrak dikunci dengan sidik digital sehingga tidak bisa diubah diam-diam."
            />
            <div className="grid gap-3 sm:grid-cols-3">
              <MiniStat label="Harga total" value="Rp2.000.000" />
              <MiniStat label="DP" value="25%" />
              <MiniStat label="Jatah revisi" value="2 kali" accent />
            </div>
          </article>

          {/* Revisi terhitung */}
          <article className="flex flex-col gap-6 rounded-3xl bg-ink p-7 text-white md:col-span-2">
            <FeatureText
              dark
              icon={RotateCcw}
              title="Revisi terhitung"
              body="Klien melihat sisa jatahnya. Revisi di luar jatah otomatis menambah tagihan."
            />
            <div className="mt-auto flex flex-col gap-3 rounded-2xl bg-white/[0.07] p-4 ring-1 ring-white/10">
              <div className="flex items-center justify-between text-sm">
                <span className="text-white/70">Sisa revisi</span>
                <span className="font-bold text-coral">1 dari 2</span>
              </div>
              <div className="flex gap-1.5" aria-hidden>
                <span className="h-2 flex-1 rounded-full bg-coral" />
                <span className="h-2 flex-1 rounded-full bg-white/15" />
              </div>
            </div>
          </article>

          {/* Watermark */}
          <article className="grid items-center gap-6 rounded-3xl bg-background p-7 ring-1 ring-border sm:grid-cols-[1fr_13rem] md:col-span-4">
            <FeatureText
              icon={EyeOff}
              title="Watermark dibuat di server"
              body="Watermark menyatu dengan gambar dan PDF, bukan lapisan yang bisa dihapus lewat inspect element. Klien tetap bisa menilai karyamu dengan jelas."
            />
            <div className="mx-auto w-full max-w-[13rem]">
              <WatermarkArtwork />
            </div>
          </article>

          {/* Link rahasia */}
          <article className="flex flex-col gap-6 rounded-3xl bg-background p-7 ring-1 ring-border md:col-span-2">
            <FeatureText
              icon={Link2}
              title="Klien cukup buka link"
              body="Tanpa daftar akun. Satu link rahasia untuk kontrak, preview, revisi, bayar, dan unduh."
            />
          </article>

          {/* Riwayat */}
          <article className="flex flex-col gap-6 rounded-3xl bg-background p-7 ring-1 ring-border md:col-span-3">
            <FeatureText
              icon={CalendarClock}
              title="Riwayat lengkap"
              body="Setiap langkah tercatat dengan waktu WIB: kontrak dikirim, dibuka, disetujui, hingga lunas."
            />
          </article>

          {/* Kode verifikasi */}
          <article className="flex flex-col gap-6 rounded-3xl bg-background p-7 ring-1 ring-border md:col-span-3">
            <FeatureText
              icon={BadgeCheck}
              title="Kontrak bisa diverifikasi"
              body="Setiap PDF kontrak membawa kode unik. Siapa pun bisa mengecek bahwa isinya asli dan belum diubah."
            />
          </article>
        </div>
      </div>
    </section>
  );
}

function FeatureText({
  icon: Icon,
  title,
  body,
  dark = false,
}: {
  icon: LucideIcon;
  title: string;
  body: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3">
      <span
        className={
          dark
            ? "flex size-11 items-center justify-center rounded-xl bg-white/10 text-primary-light"
            : "flex size-11 items-center justify-center rounded-xl bg-surface text-primary shadow-soft ring-1 ring-border"
        }
      >
        <Icon className="size-5" aria-hidden />
      </span>
      <h3 className={dark ? "text-lg font-bold" : "text-lg font-bold text-ink"}>{title}</h3>
      <p className={dark ? "text-sm leading-relaxed text-white/70" : "text-sm leading-relaxed text-muted-foreground"}>
        {body}
      </p>
    </div>
  );
}

function MiniStat({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-surface p-4 shadow-soft">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={accent ? "text-lg font-bold text-coral-strong" : "text-lg font-bold text-ink"}>
        {value}
      </span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Keamanan + verifikasi kontrak                                      */
/* ------------------------------------------------------------------ */

const GUARANTEES: { icon: LucideIcon; title: string; body: string }[] = [
  {
    icon: LockKeyhole,
    title: "File asli disimpan privat",
    body: "Tidak ada link publik. Unduhan memakai link sementara yang kedaluwarsa dalam hitungan detik.",
  },
  {
    icon: KeyRound,
    title: "Link klien tidak disimpan mentah",
    body: "Kami hanya menyimpan sidik acaknya. Bocornya database tidak membuka akses ke proyekmu.",
  },
  {
    icon: Fingerprint,
    title: "Persetujuan yang bisa dibuktikan",
    body: "Nama, waktu, dan sidik isi kontrak dicatat saat klien menyetujui.",
  },
];

function Security() {
  return (
    <section id="keamanan" className="scroll-mt-20 px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto grid w-full max-w-6xl items-start gap-12 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col gap-10">
          <SectionHeading
            align="left"
            eyebrow="Keamanan"
            title="Perlindungan yang tidak bisa diakali."
            body="Aturan penting seperti batas revisi, tagihan, dan pembukaan file hanya diputuskan oleh server, bukan oleh tampilan di browser."
          />
          <ul className="flex flex-col gap-6">
            {GUARANTEES.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-semibold text-ink">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Formulir GET biasa ke /verifikasi, jadi tidak butuh JavaScript. */}
        <div className="relative rounded-3xl bg-surface p-7 shadow-[0_24px_60px_-24px_rgb(11_31_42/0.3)] ring-1 ring-border lg:mt-10">
          <span className="absolute -top-4 left-7 inline-flex items-center gap-1.5 rounded-full bg-success-strong px-3 py-1 text-xs font-semibold text-white shadow-soft">
            <BadgeCheck className="size-3.5" aria-hidden />
            Bisa dicek siapa saja
          </span>
          <div className="flex flex-col gap-3 pt-2">
            <h3 className="text-xl font-bold text-ink">Cek keaslian kontrak</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Setiap PDF kontrak punya kode verifikasi 8 karakter di bagian bawah. Masukkan
              kodenya untuk memastikan kontrak itu asli dan belum diubah.
            </p>
          </div>
          <form action="/verifikasi" method="get" className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label htmlFor="landing-kode" className="sr-only">
              Kode verifikasi
            </label>
            <Input
              id="landing-kode"
              name="kode"
              placeholder="Contoh: 3F9A12C0"
              maxLength={8}
              autoComplete="off"
              className="h-11 font-mono tracking-widest uppercase placeholder:font-sans placeholder:tracking-normal placeholder:normal-case"
            />
            <Button type="submit" size="lg" className="h-11">
              <ShieldCheck aria-hidden />
              Cek
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ajakan akhir                                                       */
/* ------------------------------------------------------------------ */

function FinalCta() {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:pb-28">
      <div className="relative isolate mx-auto w-full max-w-6xl overflow-hidden rounded-[2rem] ring-1 ring-border">
        {/* Gambar latar "meja cetak": sisi kirinya sengaja kosong untuk teks */}
        <Image
          src={printingDesk}
          alt=""
          placeholder="blur"
          sizes="(min-width: 1152px) 1152px, 100vw"
          className="absolute inset-0 -z-20 size-full object-cover object-right"
        />
        {/* Lapisan terang agar teks tetap terbaca (kontras) di layar sempit */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-linear-to-r from-paper via-paper/90 to-paper/0 max-md:bg-paper/85"
        />
        <div className="flex max-w-xl flex-col items-start gap-6 px-6 py-16 sm:px-12 lg:py-20">
          <h2 className="text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">
            Fokus berkarya. Biar KaryaAman yang menjaga bayaranmu.
          </h2>
          <p className="leading-relaxed text-ink/75">
            Gratis untuk freelancer. Buat proyek pertamamu dalam kurang dari lima menit,
            lalu kirim link kontraknya ke klien lewat WhatsApp.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg" variant="cta" className="h-12 px-6 text-base">
              <Link href="/daftar">
                Buat akun gratis
                <ArrowRight aria-hidden />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 bg-surface/70 px-6 text-base">
              <Link href="/masuk">Saya sudah punya akun</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Komponen bantu                                                     */
/* ------------------------------------------------------------------ */

function SectionHeading({
  eyebrow,
  title,
  body,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  body?: string;
  align?: "center" | "left";
}) {
  const alignment = align === "center" ? "items-center text-center mx-auto" : "items-start";
  return (
    <div className={`flex max-w-2xl flex-col gap-4 ${alignment}`}>
      <p className="text-sm font-semibold tracking-wide text-primary uppercase">{eyebrow}</p>
      <h2 className="text-3xl leading-tight font-bold tracking-tight text-ink sm:text-4xl">{title}</h2>
      {body ? <p className="leading-relaxed text-muted-foreground">{body}</p> : null}
    </div>
  );
}

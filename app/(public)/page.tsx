import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowPill } from "@/components/landing/arrow-pill";
import { Showcase } from "@/components/landing/showcase";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import { WatermarkArtwork } from "@/components/landing/watermark-artwork";
import artworkReview from "@/public/aset/ilustrasi/ulasan-karya.webp";
import contractAgreement from "@/public/aset/ilustrasi/kesepakatan-kontrak.webp";
import handover from "@/public/aset/ilustrasi/serah-terima.webp";
import printingDesk from "@/public/aset/latar/meja-cetak.webp";

/*
 * Landing page publik. Server Component statis (tanpa JavaScript klien) agar
 * cepat dimuat. Gaya visual sengaja tenang: latar netral, border tipis, satu
 * warna aksen, hierarki dari tipografi. Nomor hanya dipakai untuk konten yang
 * memang berurutan (langkah alur), bukan sebagai hiasan.
 */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex flex-1 flex-col">
        <Hero />
        <Problems />
        <HowItWorks />
        <Stories />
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
    <section className="px-4 pt-16 pb-10 sm:px-6 md:pt-24">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-14">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
          <h1 className="text-[2.75rem] leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-6xl lg:text-7xl">
            Karyamu aman sampai dibayar lunas.
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Kontrak yang disetujui klien, preview ber-watermark dengan revisi terhitung,
            dan file asli yang baru terbuka setelah pembayaran masuk. Untuk freelancer
            kreatif yang dapat klien dari DM dan WhatsApp.
          </p>
          <div className="flex flex-col items-center gap-5 sm:flex-row">
            <ArrowPill href="/daftar">Mulai gratis</ArrowPill>
            <a
              href="#cara-kerja"
              className="text-[15px] font-medium text-ink underline underline-offset-4 hover:text-primary"
            >
              Lihat cara kerjanya
            </a>
          </div>
        </div>

        <Showcase />

        <RoleList />
      </div>
    </section>
  );
}

/** Daftar profesi sebagai teks biasa, dipisah garis miring. */
function RoleList() {
  const roles = ["Desainer logo", "Ilustrator", "Editor video", "Penulis konten", "Fotografer", "Desainer UI"];
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 text-center text-sm text-muted-foreground">
      <span className="font-semibold text-ink">Dibuat untuk</span>
      {roles.map((role, index) => (
        <span key={role} className="flex items-baseline gap-3">
          {role}
          {index < roles.length - 1 ? <span aria-hidden className="text-input">/</span> : null}
        </span>
      ))}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Masalah                                                            */
/* ------------------------------------------------------------------ */

const PROBLEMS = [
  {
    title: "Klien menghilang setelah file dikirim",
    body: "File sudah di tangan klien, chat tidak dibalas lagi. Kerja berhari-hari tidak dibayar.",
    fix: "File asli terkunci sampai lunas",
  },
  {
    title: "Revisi tanpa ujung",
    body: "“Sedikit lagi ya, kak.” Tarif per jam turun terus karena revisi tidak pernah dibatasi.",
    fix: "Jatah revisi dihitung sistem",
  },
  {
    title: "Tidak ada kesepakatan tertulis",
    body: "Saat salah paham, tidak ada pegangan soal harga, lingkup, dan tenggat.",
    fix: "Kontrak disetujui dan tercatat",
  },
  {
    title: "Bingung menentukan harga",
    body: "Takut kemahalan, akhirnya banting harga dan ikut menekan pasar sesama freelancer.",
    fix: "Harga dan DP jelas sejak awal",
  },
];

function Problems() {
  return (
    <section id="masalah" className="scroll-mt-6 px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div className="flex flex-col gap-5 lg:sticky lg:top-10 lg:self-start">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
            Klien dari DM tidak dilindungi siapa pun.
          </h2>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            Marketplace freelance punya rekening bersama dan aturan revisi. Tapi banyak order
            freelancer lokal datang dari Instagram, WhatsApp, atau kenalan, tanpa perlindungan
            apa pun. Di celah itulah KaryaAman bekerja.
          </p>
        </div>

        <ol className="border-t border-ink">
          {PROBLEMS.map((problem) => (
            <li key={problem.title} className="border-b border-border py-7">
              <div className="flex flex-col gap-2">
                <h3 className="text-xl font-semibold tracking-tight text-ink">{problem.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{problem.body}</p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-primary">
                  <Check className="size-4" aria-hidden />
                  {problem.fix}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cara kerja: kartu bernomor 01–04                                   */
/* ------------------------------------------------------------------ */

// Urutan sama dengan alur status proyek di aplikasi (FlowStepper).
const STEPS = [
  { title: "Kontrak", who: "Freelancer ke klien", body: "Isi harga, DP, jatah revisi, dan tenggat. Klien menyetujui lewat link rahasia." },
  { title: "Hasil karya", who: "Freelancer", body: "Unggah karya. Server membuat preview ber-watermark untuk klien." },
  { title: "Pembayaran", who: "Klien", body: "Klien membayar pelunasan, ditambah biaya revisi tambahan bila ada." },
  { title: "Unduh", who: "Klien", body: "Begitu pembayaran terkonfirmasi, file asli terbuka otomatis." },
];

function HowItWorks() {
  return (
    <section id="cara-kerja" className="scroll-mt-6 bg-surface px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-5">
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
              Empat langkah, satu alur yang dijaga sistem.
            </h2>
          </div>
          <p className="max-w-sm leading-relaxed text-muted-foreground">
            Isi kontrak bukan sekadar PDF. Batas revisi, tagihan, dan syarat membuka file asli
            dijalankan langsung oleh aplikasi.
          </p>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, index) => {
            // Langkah terakhir disorot: itulah momen yang dijaga KaryaAman.
            const highlighted = index === STEPS.length - 1;
            return (
              <li
                key={step.title}
                className={
                  highlighted
                    ? "flex min-h-72 flex-col gap-3 rounded-3xl bg-ink p-6 text-white"
                    : "flex min-h-72 flex-col gap-3 rounded-3xl bg-background p-6"
                }
              >
                <p className={highlighted ? "text-xs text-white/60" : "text-xs text-muted-foreground"}>
                  {step.who}
                </p>
                <h3 className={highlighted ? "text-xl font-semibold" : "text-xl font-semibold text-ink"}>
                  {step.title}
                </h3>
                <p
                  className={
                    highlighted
                      ? "text-sm leading-relaxed text-white/70"
                      : "text-sm leading-relaxed text-muted-foreground"
                  }
                >
                  {step.body}
                </p>
                <span
                  className={
                    highlighted
                      ? "mt-auto text-6xl font-semibold tracking-tighter text-primary-light tabular-nums"
                      : "mt-auto text-6xl font-semibold tracking-tighter text-ink tabular-nums"
                  }
                >
                  0{index + 1}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cerita alur dengan ilustrasi                                       */
/* ------------------------------------------------------------------ */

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
    steps: "Langkah 01",
    title: "Sepakat dulu, baru mulai kerja.",
    body: "Pilih preset jasa, isi harga, DP, jatah revisi, dan tenggat. Klien membuka link rahasia, membaca pasal demi pasal, lalu menyetujui dengan nama lengkap.",
    points: ["Pratinjau kontrak langsung saat mengetik", "PDF kontrak dengan kode verifikasi", "Isi kontrak dikunci setelah disetujui"],
  },
  {
    image: artworkReview,
    alt: "Klien dan ilustrator meninjau gambar burung di tablet sambil minum kopi.",
    steps: "Langkah 02",
    title: "Klien meninjau, kamu tetap memegang file aslinya.",
    body: "Unggah karya, server membuat preview ber-watermark. Klien bisa minta revisi dari halamannya sendiri, dan sistem menghitung sisa jatahnya.",
    points: ["Watermark menyatu dengan file", "Riwayat versi karya", "Revisi di luar jatah otomatis ditagihkan"],
  },
  {
    image: handover,
    alt: "Ilustrasi burung dalam amplop hijau, gembok yang terbuka, dan bukti pembayaran.",
    steps: "Langkah 03 – 04",
    title: "Bayar lunas, file asli terbuka sendiri.",
    body: "Tagihan dihitung dari kontrak: pelunasan ditambah revisi tambahan. Begitu pembayaran terkonfirmasi, tombol unduh file asli langsung aktif untuk klien.",
    points: ["Bayar lewat QRIS, VA, atau e-wallet", "Tagihan tidak bisa diubah dari browser", "Unduhan memakai link sementara"],
  },
];

function Stories() {
  return (
    <section className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-20 lg:gap-28">
        {STORIES.map((story, index) => (
          <article key={story.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
            {/* Babak genap: gambar di kanan, supaya tata letak berselang-seling */}
            <div className={index % 2 === 1 ? "lg:order-2" : undefined}>
              <Image
                src={story.image}
                alt={story.alt}
                placeholder="blur"
                sizes="(min-width: 1024px) 540px, 100vw"
                className="aspect-[3/2] w-full rounded-3xl object-cover"
              />
            </div>
            <div className="flex flex-col gap-5">
              <p className="text-sm font-semibold text-primary tabular-nums">{story.steps}</p>
              <h3 className="text-3xl leading-[1.1] font-semibold tracking-[-0.03em] text-ink sm:text-4xl">
                {story.title}
              </h3>
              <p className="leading-relaxed text-muted-foreground">{story.body}</p>
              <ul className="mt-2 flex flex-col border-t border-border">
                {story.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-center gap-3 border-b border-border py-3 text-[15px] text-ink"
                  >
                    <Check className="size-4 shrink-0 text-primary" aria-hidden />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Fitur                                                              */
/* ------------------------------------------------------------------ */

function Features() {
  return (
    <section id="fitur" className="scroll-mt-6 bg-surface px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <div className="flex max-w-2xl flex-col gap-5">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
            Yang biasanya diurus lewat chat, kini tertata.
          </h2>
        </div>

        <div className="grid gap-3 md:grid-cols-6">
          <FeatureCard
            className="md:col-span-4"
            title="Kontrak yang benar-benar dijalankan"
            body="Pilih preset jasa, sesuaikan pasal, lihat pratinjau langsung. Setelah disetujui, isi kontrak dikunci dengan sidik digital sehingga tidak bisa diubah diam-diam."
          >
            <dl className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border">
              <MiniStat label="Harga" value="Rp2 jt" />
              <MiniStat label="DP" value="25%" />
              <MiniStat label="Revisi" value="2×" />
            </dl>
          </FeatureCard>

          <article className="flex flex-col gap-3 rounded-3xl bg-ink p-7 text-white md:col-span-2">
            <h3 className="text-lg font-semibold">Revisi terhitung</h3>
            <p className="text-sm leading-relaxed text-white/70">
              Klien melihat sisa jatahnya. Revisi di luar jatah otomatis menambah tagihan.
            </p>
            <div className="mt-auto flex flex-col gap-3 pt-6">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-white/60">Sisa revisi</span>
                <span className="text-3xl font-semibold tabular-nums">
                  1<span className="text-base text-white/50"> / 2</span>
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5" aria-hidden>
                <span className="h-1.5 rounded-full bg-primary-light" />
                <span className="h-1.5 rounded-full bg-white/15" />
              </div>
            </div>
          </article>

          <FeatureCard
            className="grid items-center gap-8 sm:grid-cols-[1fr_12rem] md:col-span-4"
            title="Watermark dibuat di server"
            body="Watermark menyatu dengan gambar dan PDF, bukan lapisan yang bisa dihapus lewat inspect element. Klien tetap bisa menilai karyamu dengan jelas."
          >
            <div className="mx-auto w-full max-w-[12rem]">
              <WatermarkArtwork />
            </div>
          </FeatureCard>

          <FeatureCard
            className="md:col-span-2"
            title="Klien cukup buka link"
            body="Tanpa daftar akun. Satu link rahasia untuk kontrak, preview, revisi, bayar, dan unduh."
          />
          <FeatureCard
            className="md:col-span-3"
            title="Riwayat lengkap"
            body="Setiap langkah tercatat dengan waktu WIB: kontrak dikirim, dibuka, disetujui, hingga lunas."
          />
          <FeatureCard
            className="md:col-span-3"
            title="Kontrak bisa diverifikasi"
            body="Setiap PDF kontrak membawa kode unik. Siapa pun bisa mengecek bahwa isinya asli dan belum diubah."
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({
  title,
  body,
  className,
  children,
}: {
  title: string;
  body: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <article className={`flex flex-col rounded-3xl bg-background p-7 ${className ?? ""}`}>
      <div className="flex flex-col gap-3">
        <h3 className="text-lg font-semibold text-ink">{title}</h3>
        <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
      </div>
      {children}
    </article>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 px-4 py-4 first:pl-0">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-2xl font-semibold tracking-tight text-ink tabular-nums">{value}</dd>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Keamanan + verifikasi kontrak                                      */
/* ------------------------------------------------------------------ */

const GUARANTEES = [
  {
    title: "File asli disimpan privat",
    body: "Tidak ada link publik. Unduhan memakai link sementara yang kedaluwarsa dalam hitungan detik.",
  },
  {
    title: "Link klien tidak disimpan mentah",
    body: "Kami hanya menyimpan sidik acaknya. Bocornya database tidak membuka akses ke proyekmu.",
  },
  {
    title: "Persetujuan yang bisa dibuktikan",
    body: "Nama, waktu, dan sidik isi kontrak dicatat saat klien menyetujui.",
  },
];

function Security() {
  return (
    <section id="keamanan" className="scroll-mt-6 px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto grid w-full max-w-6xl gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-5">
            <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] text-ink sm:text-5xl">
              Perlindungan yang tidak bisa diakali.
            </h2>
            <p className="max-w-md leading-relaxed text-muted-foreground">
              Batas revisi, tagihan, dan pembukaan file hanya diputuskan oleh server, bukan
              oleh tampilan di browser.
            </p>
          </div>
          <ul className="border-t border-ink">
            {GUARANTEES.map((item) => (
              <li key={item.title} className="flex flex-col gap-1.5 border-b border-border py-5">
                <h3 className="font-semibold text-ink">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.body}</p>
              </li>
            ))}
          </ul>
        </div>

        {/* Formulir GET biasa ke /verifikasi, jadi tidak butuh JavaScript. */}
        <div className="flex flex-col justify-between gap-10 rounded-3xl bg-surface p-7 sm:p-10 lg:self-start">
          <div className="flex flex-col gap-3">
            <h3 className="text-2xl font-semibold tracking-tight text-ink">Cek keaslian kontrak</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Setiap PDF kontrak punya kode verifikasi 8 karakter di bagian bawah. Masukkan
              kodenya untuk memastikan kontrak itu asli dan belum diubah.
            </p>
          </div>
          <form action="/verifikasi" method="get" className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="landing-kode" className="sr-only">
              Kode verifikasi
            </label>
            <Input
              id="landing-kode"
              name="kode"
              placeholder="Contoh: 3F9A12C0"
              maxLength={8}
              autoComplete="off"
              className="h-11 rounded-full px-5 font-mono tracking-widest uppercase placeholder:font-sans placeholder:tracking-normal placeholder:normal-case"
            />
            <Button type="submit" size="lg" className="h-11 px-6">
              Cek kontrak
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
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-[2rem] bg-ink text-white lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6 p-8 sm:p-12 lg:p-14">
          <h2 className="text-4xl leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
            Fokus berkarya. Biar KaryaAman yang menjaga bayaranmu.
          </h2>
          <p className="max-w-md leading-relaxed text-white/65">
            Gratis untuk freelancer. Buat proyek pertamamu dalam beberapa menit, lalu kirim link
            kontraknya ke klien lewat WhatsApp.
          </p>
          <div className="mt-2 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
            <ArrowPill href="/daftar" tone="light">
              Buat akun gratis
            </ArrowPill>
            <Link href="/masuk" className="text-[15px] font-medium text-white underline underline-offset-4">
              Saya sudah punya akun
            </Link>
          </div>
        </div>
        <Image
          src={printingDesk}
          alt=""
          placeholder="blur"
          sizes="(min-width: 1024px) 576px, 100vw"
          className="h-64 w-full object-cover object-right sm:h-80 lg:h-full"
        />
      </div>
    </section>
  );
}

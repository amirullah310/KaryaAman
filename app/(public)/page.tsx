import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import heroBackground from "@/public/aset/latar/hero-karyaaman.webp";
import artworkReview from "@/public/aset/ilustrasi/ulasan-karya.webp";
import contractAgreement from "@/public/aset/ilustrasi/kesepakatan-kontrak.webp";
import handover from "@/public/aset/ilustrasi/serah-terima.webp";
import printingDesk from "@/public/aset/latar/meja-cetak.webp";
import inkWaves from "@/public/aset/latar/ombak-tinta.svg";
import iconContract from "@/public/aset/ikon/kontrak.svg";
import iconRevision from "@/public/aset/ikon/revisi.svg";
import iconLocked from "@/public/aset/ikon/terkunci.svg";
import iconLink from "@/public/aset/ikon/tautan.svg";
import iconActivity from "@/public/aset/ikon/aktivitas.svg";
import iconVerify from "@/public/aset/ikon/verifikasi.svg";

/*
 * Landing page publik, gaya editorial monokrom + aksen kuning.
 * Halaman disusun dari "panel" membulat (putih, hitam, kuning) di atas latar
 * abu, seperti lembaran slide yang dijajarkan. Kuning dipakai hemat: tombol
 * utama, satu kartu alur, dan panel ajakan akhir.
 * Server Component statis tanpa JavaScript klien, supaya cepat dimuat.
 */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="flex flex-1 flex-col">
        <Hero />
        <div className="flex flex-col gap-3 p-3 sm:gap-4 sm:p-4">
          <Problems />
          <Flow />
          <Stories />
          <Features />
          <Verify />
          <FinalCta />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

// Panel dasar: satu "slide". Kelas `reveal` = animasi masuk/keluar saat
// di-scroll (didefinisikan di app/globals.css, murni CSS).
// `id` (tujuan tautan navbar) sengaja dipasang di pembungkus yang TIDAK
// dianimasikan: browser menghitung posisi tujuan scroll dari kotak yang
// sedang tergeser animasi, sehingga panel bisa berhenti di bawah navbar.
function Panel({ id, className, ...props }: React.ComponentProps<"section">) {
  return (
    <div id={id} className="mx-auto w-full max-w-7xl">
      <section className={cn("reveal rounded-2xl", className)} {...props} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                               */
/* ------------------------------------------------------------------ */

// Angka di hero adalah parameter sistem yang nyata, bukan statistik karangan.
const FACTS = [
  { value: "Rp0", label: "biaya untuk freelancer" },
  { value: "60 dtk", label: "umur link unduh file asli" },
  { value: "0", label: "akun yang perlu dibuat klien" },
];

/*
 * Hero selebar dan setinggi layar (100svh); navbar fixed melayang di atasnya,
 * jadi isi hero diberi jarak atas 4rem (tinggi navbar).
 * Gambar memakai object-contain rata kanan-bawah: gambar selalu tampil utuh
 * (tidak terpotong) dan sisa ruang terisi warna latar yang sama persis
 * dengan latar gambar (--hero), sehingga terlihat menyatu.
 * - Layar xl ke atas: gambar menjadi latar penuh hero, teks di area putih kiri.
 * - Layar lebih kecil: teks di atas, gambar di bawah agar tidak menabrak teks.
 */
function Hero() {
  return (
    <section
      aria-labelledby="hero-judul"
      className="relative flex min-h-svh flex-col overflow-hidden bg-hero pt-16"
    >
      <div className="relative z-10 flex flex-col gap-6 px-5 pt-8 sm:px-10 sm:pt-14 xl:my-auto xl:max-w-[30rem] xl:box-content xl:pt-0 xl:pl-20 2xl:max-w-[34rem]">
        <h1
          id="hero-judul"
          className="text-[2.75rem] leading-[0.98] font-semibold tracking-[-0.05em] text-ink sm:text-6xl 2xl:text-7xl"
        >
          Karyamu aman sampai dibayar lunas.
        </h1>
        <p className="max-w-[30rem] text-base leading-relaxed text-muted-foreground sm:text-lg">
          Kontrak yang disetujui klien, preview ber-watermark dengan jatah revisi terhitung,
          dan file asli yang baru terbuka setelah pembayaran masuk.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="cta" size="lg" className="h-12 px-6 text-base">
            <Link href="/daftar">Buat akun gratis</Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="h-12 px-5 text-base">
            <a href="#alur">Lihat alurnya</a>
          </Button>
        </div>
        <dl className="grid max-w-[30rem] grid-cols-3 gap-4 border-t border-border pt-5">
          {FACTS.map((fact) => (
            <div key={fact.label} className="flex flex-col gap-1">
              <dt className="order-2 text-xs leading-snug text-muted-foreground">{fact.label}</dt>
              <dd className="text-2xl font-semibold tracking-[-0.04em] text-ink tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {/* Di xl, area gambar dimulai tepat di bawah navbar (top-16) agar tombol
          navbar tidak menimpa gambar. Latar di atasnya sewarna, jadi tetap menyatu. */}
      <div className="relative min-h-64 flex-1 xl:absolute xl:inset-x-0 xl:top-16 xl:bottom-0">
        <Image
          src={heroBackground}
          alt="Tumpukan kertas kuning dijepit penjepit kertas dan dililit pita hitam."
          fill
          preload
          placeholder="blur"
          sizes="100vw"
          className="object-contain object-right-bottom"
        />
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Masalah                                                            */
/* ------------------------------------------------------------------ */

const PROBLEMS = [
  {
    title: "Klien menghilang setelah file dikirim",
    body: "File sudah di tangan klien, chat tidak dibalas lagi. Kerja berhari-hari tidak dibayar.",
  },
  {
    title: "Revisi tanpa ujung",
    body: "“Sedikit lagi ya, kak.” Tarif per jam turun terus karena revisi tidak pernah dibatasi.",
  },
  {
    title: "Tidak ada kesepakatan tertulis",
    body: "Saat salah paham, tidak ada pegangan soal harga, lingkup, dan tenggat.",
  },
  {
    title: "Bingung menentukan harga",
    body: "Takut kemahalan, akhirnya banting harga dan ikut menekan pasar sesama freelancer.",
  },
];

function Problems() {
  return (
    <Panel aria-labelledby="masalah-judul" className="grid gap-10 bg-surface p-6 sm:p-10 lg:grid-cols-[1fr_1.3fr] lg:gap-16 lg:p-14">
      <div className="flex flex-col gap-5">
        <h2 id="masalah-judul" className="text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-5xl">
          Order dari DM tidak dilindungi siapa pun.
        </h2>
        <p className="max-w-md leading-relaxed text-muted-foreground">
          Marketplace freelance punya rekening bersama dan aturan revisi. Klien yang datang
          lewat Instagram, WhatsApp, atau kenalan tidak tercakup apa pun. Di celah itulah
          KaryaAman bekerja.
        </p>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2">
        {PROBLEMS.map((problem) => (
          <li key={problem.title} className="flex flex-col gap-2 rounded-xl bg-muted p-5 sm:p-6">
            <h3 className="text-lg leading-snug font-semibold tracking-[-0.02em] text-ink">{problem.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{problem.body}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Alur: empat tahap berurutan                                        */
/* ------------------------------------------------------------------ */

// Urutan sama dengan status proyek di aplikasi, jadi memang pantas bernomor.
// `tone` menentukan warna kartu: tahap pembayaran disorot kuning karena di
// situlah freelancer paling sering dirugikan; tahap akhir hitam sebagai penutup.
const FLOW = [
  {
    title: "Kontrak",
    body: "Kamu isi harga, DP, jatah revisi, dan tenggat. Klien membaca lalu menyetujui lewat link rahasia.",
    tone: "plain",
  },
  {
    title: "Hasil karya",
    body: "Klien melihat preview ber-watermark dan bisa minta revisi. Sistem menghitung sisa jatahnya.",
    tone: "plain",
  },
  {
    title: "Pembayaran",
    body: "Tagihan dihitung dari kontrak: pelunasan ditambah revisi di luar jatah, bila ada.",
    tone: "highlight",
  },
  {
    title: "Serah terima",
    body: "Begitu pembayaran terkonfirmasi, tombol unduh file asli terbuka untuk klien.",
    tone: "dark",
  },
] as const;

function Flow() {
  return (
    <Panel id="alur" aria-labelledby="alur-judul" className="flex flex-col gap-10 bg-surface p-6 sm:p-10 lg:p-14">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <h2 id="alur-judul" className="text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-5xl">
          Satu alur, empat tahap.
        </h2>
        <p className="max-w-sm leading-relaxed text-muted-foreground">
          Tahap berikutnya baru terbuka setelah tahap sebelumnya selesai. Aturannya dijalankan
          server, jadi tidak bisa dilompati dari browser.
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {FLOW.map((step, index) => (
          <li
            key={step.title}
            className={cn(
              "flex flex-col justify-between gap-6 rounded-xl p-6 sm:min-h-64 sm:gap-10",
              step.tone === "plain" && "bg-muted text-ink",
              step.tone === "highlight" && "bg-highlight text-ink",
              step.tone === "dark" && "bg-ink text-white",
            )}
          >
            <div className="flex flex-col gap-2">
              <h3 className="text-xl font-semibold tracking-[-0.02em]">{step.title}</h3>
              <p className={cn("text-sm leading-relaxed", step.tone === "dark" ? "text-white/70" : "text-ink/70")}>
                {step.body}
              </p>
            </div>
            <span className="text-5xl leading-none font-semibold tracking-[-0.06em] tabular-nums sm:text-6xl" aria-hidden>
              {String(index + 1).padStart(2, "0")}
            </span>
          </li>
        ))}
      </ol>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Cerita bergambar                                                   */
/* ------------------------------------------------------------------ */

type Story = { image: StaticImageData; alt: string; title: string; body: string };

const STORIES: Story[] = [
  {
    image: contractAgreement,
    alt: "Kontrak ditandatangani di atas meja hitam dengan penjepit kertas kuning.",
    title: "Sepakat dulu, baru mulai kerja.",
    body: "Pilih preset jasa, sesuaikan pasalnya, dan lihat pratinjau kontrak saat mengetik. Setelah klien setuju, isi kontrak dikunci dan PDF-nya diberi kode verifikasi.",
  },
  {
    image: artworkReview,
    alt: "Klien dan desainer meninjau karya berpola pita hitam dengan watermark diagonal di layar tablet.",
    title: "Klien meninjau, file asli tetap di tanganmu.",
    body: "Server menempelkan watermark ke gambar dan PDF, bukan lapisan yang bisa dihapus lewat inspect element. Klien tetap bisa menilai karyamu dengan jelas.",
  },
  {
    image: handover,
    alt: "Cetakan karya dalam amplop kuning dengan gembok terbuka di depannya.",
    title: "Bayar lunas, karya berpindah tangan.",
    body: "Klien membayar lewat QRIS, VA, atau e-wallet. Begitu pembayaran terkonfirmasi, file asli terbuka sendiri. Tidak perlu kirim manual, tidak perlu menagih berkali-kali.",
  },
];

function Stories() {
  return (
    <>
      {STORIES.map((story, index) => (
        <Panel
          key={story.title}
          aria-label={story.title}
          className="grid items-stretch gap-3 lg:grid-cols-2"
        >
          <Image
            src={story.image}
            alt={story.alt}
            placeholder="blur"
            sizes="(min-width: 1024px) 640px, 100vw"
            // Panel genap: gambar di kanan, supaya tata letak berselang-seling.
            className={cn("aspect-[16/10] w-full rounded-2xl object-cover lg:aspect-auto lg:h-full", index % 2 === 1 && "lg:order-2")}
          />
          <div className="flex flex-col justify-end gap-4 rounded-2xl bg-surface p-6 sm:p-10 lg:min-h-[26rem] lg:p-12">
            <h3 className="text-3xl leading-[1.05] font-semibold tracking-[-0.04em] text-ink sm:text-4xl">
              {story.title}
            </h3>
            <p className="max-w-lg text-lg leading-relaxed text-muted-foreground">{story.body}</p>
          </div>
        </Panel>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Fitur yang dijalankan sistem                                       */
/* ------------------------------------------------------------------ */

const FEATURES = [
  {
    icon: iconContract,
    title: "Kontrak yang dijalankan",
    body: "Harga, DP, jatah revisi, dan biaya revisi tambahan di kontrak menjadi aturan yang dipakai sistem, bukan sekadar teks di PDF.",
  },
  {
    icon: iconRevision,
    title: "Revisi terhitung",
    body: "Klien melihat sisa jatah revisinya. Permintaan di luar jatah otomatis menambah tagihan sesuai kontrak.",
  },
  {
    icon: iconLocked,
    title: "File asli terkunci",
    body: "Selama belum lunas, klien hanya menerima preview. Unduhan file asli memakai link yang kedaluwarsa dalam hitungan detik.",
  },
  {
    icon: iconLink,
    title: "Klien cukup buka link",
    body: "Tanpa daftar akun. Satu link rahasia untuk membaca kontrak, meninjau karya, membayar, dan mengunduh.",
  },
  {
    icon: iconActivity,
    title: "Riwayat yang tercatat",
    body: "Kontrak dikirim, dibuka, disetujui, hingga lunas, semuanya tercatat dengan waktu WIB dan tidak bisa diubah.",
  },
  {
    icon: iconVerify,
    title: "Kontrak bisa diverifikasi",
    body: "Setiap PDF kontrak membawa kode unik. Siapa pun bisa mengecek bahwa isinya asli dan belum diubah.",
  },
];

function Features() {
  return (
    <Panel aria-labelledby="fitur-judul" className="flex flex-col gap-10 bg-surface p-6 sm:p-10 lg:p-14">
      <h2 id="fitur-judul" className="max-w-2xl text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-5xl">
        Yang biasanya diurus lewat chat, kini berjalan sendiri.
      </h2>
      <ul className="grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((feature) => (
          <li key={feature.title} className="flex flex-col gap-3 border-t border-ink pt-5">
            <Image src={feature.icon} alt="" className="size-11" />
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">{feature.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Keamanan + cek keaslian kontrak                                    */
/* ------------------------------------------------------------------ */

const GUARANTEES = [
  "File asli disimpan di penyimpanan privat, tanpa link publik.",
  "Link klien tidak disimpan mentah, hanya sidik acaknya.",
  "Persetujuan mencatat nama, waktu, dan sidik isi kontrak.",
  "Batas revisi, tagihan, dan pembukaan file diputuskan server, bukan browser.",
];

function Verify() {
  return (
    <Panel
      id="keamanan"
      aria-labelledby="keamanan-judul"
      className="relative grid gap-10 overflow-hidden bg-ink p-6 text-white sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14"
    >
      {/* Latar garis ombak: dekoratif, hanya di layar lebar. Di ponsel teks
          menutupi seluruh lebar panel sehingga garisnya mengganggu keterbacaan. */}
      <Image src={inkWaves} alt="" fill sizes="1280px" className="pointer-events-none hidden object-cover object-right opacity-60 lg:block" />

      <div className="relative flex flex-col gap-8">
        <h2 id="keamanan-judul" className="text-4xl leading-[1.02] font-semibold tracking-[-0.045em] sm:text-5xl">
          Perlindungan yang tidak bisa diakali.
        </h2>
        <ul className="flex flex-col">
          {GUARANTEES.map((item) => (
            <li key={item} className="border-t border-white/20 py-4 leading-relaxed text-white/85">
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Formulir GET biasa ke /verifikasi, jadi tetap berfungsi tanpa JavaScript. */}
      <div className="relative flex flex-col gap-6 rounded-xl bg-surface p-6 text-ink sm:p-8 lg:self-end">
        <div className="flex flex-col gap-2">
          <h3 className="text-xl font-semibold tracking-[-0.02em]">Cek keaslian kontrak</h3>
          <p className="leading-relaxed text-muted-foreground">
            Kode verifikasi 8 karakter ada di bagian bawah setiap PDF kontrak. Masukkan kodenya
            untuk memastikan kontrak itu asli dan belum diubah.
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
            spellCheck={false}
            className="h-11 font-mono tracking-widest uppercase placeholder:font-sans placeholder:tracking-normal placeholder:normal-case"
          />
          <Button type="submit" size="lg" className="h-11 px-6">
            Cek kontrak
          </Button>
        </form>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* Ajakan akhir                                                       */
/* ------------------------------------------------------------------ */

function FinalCta() {
  return (
    <Panel aria-labelledby="ajakan-judul" className="relative overflow-hidden bg-surface">
      {/* Gambar mesin cetak sengaja kosong di kiri, tempat teks diletakkan. */}
      <Image
        src={printingDesk}
        alt=""
        placeholder="blur"
        sizes="(min-width: 1280px) 1280px, 100vw"
        className="h-56 w-full object-cover object-right sm:absolute sm:inset-0 sm:h-full"
      />
      <div className="relative flex flex-col items-start gap-6 p-6 sm:max-w-[55%] sm:p-10 lg:p-14">
        <h2 id="ajakan-judul" className="text-4xl leading-[1.02] font-semibold tracking-[-0.045em] text-ink sm:text-6xl">
          Fokus berkarya. Biar kami yang menjaga bayaranmu.
        </h2>
        <p className="max-w-md leading-relaxed text-muted-foreground">
          Buat proyek pertamamu dalam beberapa menit, lalu kirim link kontraknya ke klien
          lewat WhatsApp.
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="cta" size="lg" className="h-12 px-6 text-base">
            <Link href="/daftar">Buat akun gratis</Link>
          </Button>
          <Button asChild variant="ghost" size="lg" className="h-12 px-5 text-base">
            <Link href="/masuk">Saya sudah punya akun</Link>
          </Button>
        </div>
      </div>
    </Panel>
  );
}

import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Stamp } from "@/components/shared/stamp";
import { Receipt } from "@/components/landing/receipt";
import { SiteFooter } from "@/components/landing/site-footer";
import { SiteHeader } from "@/components/landing/site-header";
import artworkReview from "@/public/aset/ilustrasi/ulasan-karya.webp";
import contractAgreement from "@/public/aset/ilustrasi/kesepakatan-kontrak.webp";
import handover from "@/public/aset/ilustrasi/serah-terima.webp";
import printingDesk from "@/public/aset/latar/meja-cetak.webp";

/*
 * Landing page publik, arah visual "kuitansi & stempel".
 * Server Component statis tanpa JavaScript klien, supaya cepat dimuat.
 * Satu elemen berani (kuitansi dengan cap LUNAS di hero); sisanya tenang.
 */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="konten" className="flex flex-1 flex-col">
        <Hero />
        <Problems />
        <Flow />
        <Stories />
        <Clauses />
        <Verify />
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
    <section className="overflow-x-clip px-4 pt-14 pb-20 sm:px-6 lg:pt-20 lg:pb-28">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        <div className="flex flex-col items-start gap-7">
          <h1 className="text-[2.6rem] leading-[1.04] font-bold tracking-[-0.035em] text-ink sm:text-6xl">
            Karyamu aman sampai dibayar lunas.
          </h1>
          <p className="max-w-[34rem] text-lg leading-relaxed text-muted-foreground">
            KaryaAman menyiapkan kontrak yang disetujui klien, mengirim preview ber-watermark
            dengan jatah revisi yang terhitung, lalu membuka file asli begitu pembayaran masuk.
            Dibuat untuk freelancer kreatif yang mendapat klien dari DM dan WhatsApp.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild size="lg" className="h-12 px-6 text-base">
              <Link href="/daftar">Buat akun gratis</Link>
            </Button>
            <a href="#alur" className="font-medium text-ink underline decoration-input underline-offset-[6px] hover:decoration-ink">
              Lihat alurnya
            </a>
          </div>
          <p className="text-sm text-muted-foreground">
            Gratis untuk freelancer. Klien cukup membuka link, tanpa perlu daftar.
          </p>
        </div>

        <Receipt />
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
    <section aria-labelledby="masalah-judul" className="border-y border-border bg-surface px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div className="flex flex-col gap-5">
          <h2 id="masalah-judul" className="text-3xl leading-tight font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Order dari DM tidak dilindungi siapa pun.
          </h2>
          <p className="max-w-md leading-relaxed text-muted-foreground">
            Marketplace freelance punya rekening bersama dan aturan revisi. Klien yang datang
            lewat Instagram, WhatsApp, atau kenalan tidak tercakup apa pun. Di celah itulah
            KaryaAman bekerja.
          </p>
        </div>

        <ul className="grid gap-x-10 sm:grid-cols-2">
          {PROBLEMS.map((problem) => (
            <li key={problem.title} className="flex flex-col gap-2 border-t border-ink py-6">
              <h3 className="text-lg font-semibold text-ink">{problem.title}</h3>
              <p className="leading-relaxed text-muted-foreground">{problem.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Alur: empat tahap, masing-masing ditandai cap                      */
/* ------------------------------------------------------------------ */

// Urutan sama dengan status proyek di aplikasi. Cap = tanda tahap selesai.
const FLOW = [
  {
    stamp: "Disetujui",
    tone: "brand",
    title: "Kontrak",
    body: "Kamu isi harga, DP, jatah revisi, dan tenggat. Klien membaca lalu menyetujui lewat link rahasia.",
  },
  {
    stamp: "Revisi 1/2",
    tone: "warning",
    title: "Hasil karya",
    body: "Klien melihat preview ber-watermark dan bisa minta revisi. Sistem menghitung sisa jatahnya.",
  },
  {
    stamp: "Ditagih",
    tone: "ink",
    title: "Pembayaran",
    body: "Tagihan dihitung dari kontrak: pelunasan ditambah revisi di luar jatah, bila ada.",
  },
  {
    stamp: "Lunas",
    tone: "alert",
    title: "Serah terima",
    body: "Begitu pembayaran terkonfirmasi, tombol unduh file asli terbuka untuk klien.",
  },
] as const;

function Flow() {
  return (
    <section id="alur" aria-labelledby="alur-judul" className="scroll-mt-4 px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-12">
        <div className="flex max-w-2xl flex-col gap-4">
          <h2 id="alur-judul" className="text-3xl leading-tight font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Satu alur, empat cap.
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            Setiap tahap baru terbuka setelah tahap sebelumnya selesai. Aturannya dijalankan
            server, jadi tidak bisa dilompati dari browser.
          </p>
        </div>

        {/* Seperti lembar berisi empat sobekan: garis putus-putus di antara tahap */}
        <ol className="grid border-y border-ink sm:grid-cols-2 lg:grid-cols-4">
          {FLOW.map((step, index) => (
            <li
              key={step.title}
              className="flex flex-col gap-4 border-dashed border-input px-1 py-8 not-last:border-b sm:px-6 sm:odd:border-r lg:border-b-0 lg:not-last:border-r lg:first:pl-0"
            >
              <div className="flex h-16 items-center">
                <Stamp tone={step.tone} rotate={index % 2 === 0 ? -6 : 4}>
                  {step.stamp}
                </Stamp>
              </div>
              <h3 className="flex items-baseline gap-2 text-lg font-semibold text-ink">
                <span className="text-sm font-medium text-muted-foreground tabular-nums">{index + 1}.</span>
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Cerita bergambar                                                   */
/* ------------------------------------------------------------------ */

type Story = { image: StaticImageData; alt: string; title: string; body: string };

const STORIES: Story[] = [
  {
    image: contractAgreement,
    alt: "Freelancer dan klien tersenyum sambil menandatangani kontrak di meja kerja.",
    title: "Sepakat dulu, baru mulai kerja.",
    body: "Pilih preset jasa, sesuaikan pasalnya, dan lihat pratinjau kontrak saat mengetik. Setelah klien setuju, isi kontrak dikunci dan PDF-nya diberi kode verifikasi.",
  },
  {
    image: artworkReview,
    alt: "Klien dan ilustrator meninjau gambar burung di tablet sambil minum kopi.",
    title: "Klien meninjau, file asli tetap di tanganmu.",
    body: "Server menempelkan watermark ke gambar dan PDF, bukan lapisan yang bisa dihapus lewat inspect element. Klien tetap bisa menilai karyamu dengan jelas.",
  },
  {
    image: handover,
    alt: "Ilustrasi burung dalam amplop hijau, gembok yang terbuka, dan bukti pembayaran.",
    title: "Bayar lunas, karya berpindah tangan.",
    body: "Klien membayar lewat QRIS, VA, atau e-wallet. Begitu pembayaran terkonfirmasi, file asli terbuka sendiri. Tidak perlu kirim manual, tidak perlu menagih berkali-kali.",
  },
];

function Stories() {
  return (
    <section aria-label="Contoh penggunaan" className="px-4 pb-20 sm:px-6 lg:pb-28">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 lg:gap-24">
        {STORIES.map((story, index) => (
          <article key={story.title} className="grid items-center gap-8 lg:grid-cols-2 lg:gap-16">
            <Image
              src={story.image}
              alt={story.alt}
              placeholder="blur"
              sizes="(min-width: 1024px) 560px, 100vw"
              // Babak genap: gambar di kanan, supaya tata letak berselang-seling.
              className={cn("aspect-[3/2] w-full rounded-lg object-cover", index % 2 === 1 && "lg:order-2")}
            />
            <div className="flex max-w-lg flex-col gap-4">
              <h3 className="text-2xl leading-tight font-bold tracking-[-0.025em] text-ink sm:text-3xl">
                {story.title}
              </h3>
              <p className="text-lg leading-relaxed text-muted-foreground">{story.body}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Fitur, ditulis sebagai pasal-pasal yang dijalankan sistem          */
/* ------------------------------------------------------------------ */

const CLAUSES = [
  {
    title: "Kontrak yang dijalankan",
    body: "Harga, DP, jatah revisi, dan biaya revisi tambahan di kontrak menjadi aturan yang dipakai sistem, bukan sekadar teks di PDF.",
  },
  {
    title: "Revisi terhitung",
    body: "Klien melihat sisa jatah revisinya. Permintaan di luar jatah otomatis menambah tagihan sesuai kontrak.",
  },
  {
    title: "File asli terkunci",
    body: "Selama belum lunas, klien hanya menerima preview. Unduhan file asli memakai link yang kedaluwarsa dalam hitungan detik.",
  },
  {
    title: "Klien cukup buka link",
    body: "Tanpa daftar akun. Satu link rahasia untuk membaca kontrak, meninjau karya, membayar, dan mengunduh.",
  },
  {
    title: "Riwayat yang tercatat",
    body: "Kontrak dikirim, dibuka, disetujui, hingga lunas, semuanya tercatat dengan waktu WIB dan tidak bisa diubah.",
  },
  {
    title: "Kontrak bisa diverifikasi",
    body: "Setiap PDF kontrak membawa kode unik. Siapa pun bisa mengecek bahwa isinya asli dan belum diubah.",
  },
];

function Clauses() {
  return (
    <section aria-labelledby="pasal-judul" className="px-4 pb-20 sm:px-6 lg:pb-28">
      {/* Selembar dokumen: putih, tepi berlubang, berisi pasal bernomor */}
      <div className="edge-perforated mx-auto w-full max-w-6xl bg-surface px-6 py-14 shadow-paper sm:px-12 lg:px-16">
        <div className="flex flex-col gap-3 border-b-2 border-ink pb-6 text-center">
          <h2 id="pasal-judul" className="text-2xl font-bold tracking-[-0.02em] text-ink sm:text-3xl">
            Pasal-pasal yang dijaga sistem
          </h2>
          <p className="text-muted-foreground">Yang biasanya diurus lewat chat, kini tertulis dan berjalan sendiri.</p>
        </div>
        <ol className="grid gap-x-12 sm:grid-cols-2 lg:grid-cols-3">
          {CLAUSES.map((clause, index) => (
            <li key={clause.title} className="flex flex-col gap-2 border-b border-dashed border-input py-7">
              <p className="text-sm text-muted-foreground">Pasal {index + 1}</p>
              <h3 className="text-lg font-semibold text-ink">{clause.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{clause.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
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
    <section id="keamanan" aria-labelledby="keamanan-judul" className="scroll-mt-4 border-y border-border bg-surface px-4 py-20 sm:px-6 lg:py-24">
      <div className="mx-auto grid w-full max-w-6xl gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-6">
          <h2 id="keamanan-judul" className="text-3xl leading-tight font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            Perlindungan yang tidak bisa diakali.
          </h2>
          <ul className="flex flex-col">
            {GUARANTEES.map((item) => (
              <li key={item} className="border-t border-border py-4 leading-relaxed text-ink">
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Formulir GET biasa ke /verifikasi, jadi tetap berfungsi tanpa JavaScript. */}
        <div className="flex flex-col gap-6 rounded-lg border border-border bg-background p-7 sm:p-9 lg:self-start">
          <div className="flex flex-col gap-2">
            <h3 className="text-xl font-semibold text-ink">Cek keaslian kontrak</h3>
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
              className="h-11 bg-surface font-mono tracking-widest uppercase placeholder:font-sans placeholder:tracking-normal placeholder:normal-case"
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
    <section aria-labelledby="ajakan-judul" className="px-4 py-20 sm:px-6 lg:py-28">
      <div className="mx-auto grid w-full max-w-6xl overflow-hidden rounded-lg bg-ink text-white lg:grid-cols-2">
        <div className="flex flex-col items-start gap-6 p-8 sm:p-12">
          <h2 id="ajakan-judul" className="text-3xl leading-tight font-bold tracking-[-0.03em] sm:text-4xl">
            Fokus berkarya. Biar KaryaAman yang menjaga bayaranmu.
          </h2>
          <p className="max-w-md leading-relaxed text-white/70">
            Buat proyek pertamamu dalam beberapa menit, lalu kirim link kontraknya ke klien
            lewat WhatsApp.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <Button asChild size="lg" variant="secondary" className="h-12 px-6 text-base">
              <Link href="/daftar">Buat akun gratis</Link>
            </Button>
            <Link href="/masuk" className="font-medium text-white underline decoration-white/40 underline-offset-[6px] hover:decoration-white">
              Saya sudah punya akun
            </Link>
          </div>
        </div>
        <Image
          src={printingDesk}
          alt=""
          placeholder="blur"
          sizes="(min-width: 1024px) 576px, 100vw"
          className="h-60 w-full object-cover object-right sm:h-72 lg:h-full"
        />
      </div>
    </section>
  );
}

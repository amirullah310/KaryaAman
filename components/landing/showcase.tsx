import Image, { type StaticImageData } from "next/image";
import { cn } from "@/lib/utils";
import designerInStudio from "@/public/aset/ilustrasi/desainer-di-studio.webp";
import iconContract from "@/public/aset/ikon/kontrak.svg";
import iconRevision from "@/public/aset/ikon/revisi.svg";
import iconLocked from "@/public/aset/ikon/terkunci.svg";

type Note = {
  icon: StaticImageData;
  title: string;
  body: string;
  href: string;
  /** Posisi kartu di layar lebar; di layar kecil kartu disusun di bawah gambar. */
  position: string;
};

// Tiga catatan yang menjelaskan apa yang dijaga KaryaAman, dipasang di sekitar
// ilustrasi utama. Kartu statis (tanpa animasi) supaya tampilan tetap tenang.
const NOTES: Note[] = [
  {
    icon: iconContract,
    title: "Kontrak disetujui",
    body: "Harga, DP, dan jatah revisi disepakati sebelum kerja dimulai.",
    href: "#cara-kerja",
    position: "lg:left-0 lg:top-14",
  },
  {
    icon: iconRevision,
    title: "Revisi terhitung",
    body: "Klien melihat sisa jatah revisinya. Lebih dari itu, ada biayanya.",
    href: "#fitur",
    position: "lg:right-0 lg:top-1/2 lg:-translate-y-1/2",
  },
  {
    icon: iconLocked,
    title: "File asli terkunci",
    body: "Klien hanya melihat preview ber-watermark sampai pembayaran lunas.",
    href: "#keamanan",
    position: "lg:left-6 lg:bottom-12",
  },
];

/**
 * Panel visual di bawah hero: satu ilustrasi di tengah, dikelilingi tiga kartu
 * catatan. Di layar kecil kartu turun ke bawah gambar dalam satu kolom.
 */
export function Showcase() {
  return (
    <div className="relative rounded-[2rem] bg-secondary px-4 pt-8 pb-4 sm:px-8 lg:px-10 lg:py-14">
      <div className="mx-auto max-w-[34rem] overflow-hidden rounded-[1.5rem] border border-border bg-surface p-2">
        <Image
          src={designerInStudio}
          alt="Ilustrator menggambar burung merah di tablet, di studio penuh tanaman dengan secangkir kopi."
          placeholder="blur"
          preload
          sizes="(min-width: 640px) 544px, 100vw"
          className="aspect-[4/3] w-full rounded-[1.1rem] object-cover"
        />
      </div>

      <ul className="mt-4 grid gap-3 sm:grid-cols-3 lg:mt-0 lg:block">
        {NOTES.map((note) => (
          <li
            key={note.title}
            className={cn(
              "flex gap-3.5 rounded-2xl border border-border bg-surface p-3.5 lg:absolute lg:w-[17rem]",
              note.position,
            )}
          >
            <Image src={note.icon} alt="" className="size-14 shrink-0 rounded-xl" />
            <div className="flex flex-col gap-1">
              <h3 className="text-sm font-semibold text-ink">{note.title}</h3>
              <p className="text-xs leading-relaxed text-muted-foreground">{note.body}</p>
              <a href={note.href} className="w-fit text-xs font-semibold text-ink underline underline-offset-4">
                Selengkapnya
              </a>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

import type { ContractArticle } from "@/lib/contract/articles";
import { CONTRACT_DISCLAIMER } from "@/lib/contract/articles";
import { cn } from "@/lib/utils";

/**
 * Menampilkan pasal-pasal kontrak sebagai HTML. Isinya berasal dari
 * buildContractArticles(), fungsi yang sama yang dipakai PDF.
 */
export function ContractArticles({
  articles,
  heading,
  className,
}: {
  articles: ContractArticle[];
  heading?: string;
  className?: string;
}) {
  return (
    <article className={cn("text-sm leading-relaxed text-ink", className)}>
      {heading && (
        <h2 className="mb-4 text-center text-base font-bold tracking-wide uppercase">{heading}</h2>
      )}
      <div className="flex flex-col gap-5">
        {articles.map((a) => (
          <section key={a.number} aria-labelledby={`pasal-${a.number}`}>
            <h3 id={`pasal-${a.number}`} className="font-bold">
              Pasal {a.number} · {a.title}
            </h3>
            {a.paragraphs.map((p, i) => (
              <p key={i} className="mt-1.5 break-words">
                {p}
              </p>
            ))}
            {a.list && (
              <ul className="mt-1.5 list-disc space-y-0.5 pl-5">
                {a.list.map((item, i) => (
                  <li key={i} className="break-words">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
      <p className="mt-6 border-t pt-3 text-xs text-muted-foreground italic">{CONTRACT_DISCLAIMER}</p>
    </article>
  );
}

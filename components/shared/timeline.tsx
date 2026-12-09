import { ACTOR_LABEL, eventLabel, type EventActor } from "@/lib/event-labels";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type TimelineEvent = { id: number; actor: string; type: string; created_at: string };

const ACTOR_DOT: Record<EventActor, string> = {
  freelancer: "bg-primary",
  client: "bg-highlight shadow-[inset_0_0_0_1.5px_var(--ink)]",
  system: "bg-muted-foreground",
};

/**
 * Linimasa aktivitas proyek (PRD F9). Dipakai di dashboard freelancer dan
 * nanti di halaman klien, supaya kedua pihak melihat riwayat yang sama.
 */
export function Timeline({ events }: { events: TimelineEvent[] }) {
  if (events.length === 0) {
    return <p className="text-sm text-muted-foreground">Belum ada aktivitas.</p>;
  }

  return (
    <ol className="relative ml-1.5 border-l-2 border-border">
      {events.map((event) => {
        const actor = (event.actor in ACTOR_LABEL ? event.actor : "system") as EventActor;
        return (
          <li key={event.id} className="relative pb-6 pl-6 last:pb-0">
            <span
              className={cn(
                "absolute top-1 -left-[7px] size-3 rounded-full ring-4 ring-surface",
                ACTOR_DOT[actor],
              )}
              aria-hidden
            />
            <p className="text-sm font-semibold text-ink">{eventLabel(event.type)}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {ACTOR_LABEL[actor]}, <time dateTime={event.created_at}>{formatDateTime(event.created_at)}</time>
            </p>
          </li>
        );
      })}
    </ol>
  );
}

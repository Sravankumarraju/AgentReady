import { Badge, Input, Surface, Text } from "@cloudflare/kumo";
import { TagIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import type { Item, ItemCategory, TripConstraints } from "../types";
import { isItemVetoed } from "../validation";

function formatTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${period}`;
}

export const CATEGORY_ORDER: ItemCategory[] = [
  "lodging",
  "activities",
  "food",
  "transport"
];

export const CATEGORY_LABELS: Record<ItemCategory, string> = {
  lodging: "Lodging",
  activities: "Activities",
  food: "Food",
  transport: "Transport"
};

const CATEGORY_TONES: Record<ItemCategory, string> = {
  lodging: "from-indigo-500/15 to-violet-500/5 text-indigo-700",
  activities: "from-orange-500/15 to-rose-500/5 text-orange-700",
  food: "from-emerald-500/15 to-lime-500/5 text-emerald-700",
  transport: "from-sky-500/15 to-cyan-500/5 text-sky-700"
};

export function ItemCatalog({
  items,
  constraints
}: {
  items: Item[];
  constraints: TripConstraints;
}) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ItemCategory | "all">("all");
  const normalizedQuery = query.trim().toLowerCase();

  const filteredItems = useMemo(
    () =>
      items.filter(
        (item) =>
          (categoryFilter === "all" || item.category === categoryFilter) &&
          (!normalizedQuery ||
            item.name.toLowerCase().includes(normalizedQuery) ||
            item.tags.some((tag) => tag.includes(normalizedQuery)))
      ),
    [categoryFilter, items, normalizedQuery]
  );

  return (
    <Surface className="splittrip-card rounded-3xl p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600">
          <TagIcon size={18} weight="bold" />
        </span>
        <div>
          <Text variant="heading" as="h2">Explore the possibilities</Text>
          <p className="mt-0.5 text-xs text-kumo-subtle">
            Every option is priced, tagged, and checked against your group rules.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <Input
          label="Search candidates"
          placeholder="Search by name or tag…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          {(["all", ...CATEGORY_ORDER] as const).map((category) => (
            <button
              key={category}
              type="button"
              className={`rounded-full border px-3 py-2 text-xs font-medium transition-all ${
                categoryFilter === category
                  ? "border-[#5b5bd6] bg-[#5b5bd6] text-white shadow-md shadow-indigo-500/15"
                  : "border-[var(--splittrip-line)] bg-[var(--splittrip-card-strong)] text-kumo-subtle hover:-translate-y-0.5 hover:text-kumo-default"
              }`}
              onClick={() => setCategoryFilter(category)}
            >
              {category === "all" ? "All" : CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => {
          const vetoed = isItemVetoed(item, constraints);
          return (
            <li
              key={item.id}
              className={`group overflow-hidden rounded-2xl border bg-[var(--splittrip-card-strong)] transition-all hover:-translate-y-1 hover:shadow-xl ${
                vetoed ? "border-red-300/60 opacity-75" : "border-[var(--splittrip-line)]"
              }`}
            >
              <div className={`bg-gradient-to-br px-4 py-3 ${CATEGORY_TONES[item.category]}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em]">
                    {CATEGORY_LABELS[item.category]}
                  </span>
                  <span className="rounded-full bg-white/75 px-2 py-1 text-xs font-semibold text-slate-800 shadow-sm">
                    ${item.price}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <Text size="sm" bold>{item.name}</Text>
                {item.itinerary && (
                  <p className="mt-1 text-[11px] leading-4 text-kumo-subtle">
                    Day {item.itinerary.day} · {formatTime(item.itinerary.startMinutes)} · {item.itinerary.durationMinutes / 60}h · {item.itinerary.location} · capacity {item.itinerary.capacity}
                  </p>
                )}
                {(item.itinerary?.requiredTransportTags.length ?? 0) > 0 && (
                  <p className="mt-0.5 text-[10px] text-kumo-subtle">
                    Needs: {item.itinerary!.requiredTransportTags.join(", ")}
                  </p>
                )}
                {(item.providesTransportTags?.length ?? 0) > 0 && (
                  <p className="mt-0.5 text-[10px] text-kumo-subtle">
                    Provides: {item.providesTransportTags!.join(", ")}
                  </p>
                )}
                <div className="mt-3 flex min-h-6 flex-wrap gap-1">
                  {constraints.mustHaveItemIds.includes(item.id) && <Badge variant="success">must have</Badge>}
                  {constraints.preferredItemIds.includes(item.id) && <Badge variant="info">preferred</Badge>}
                  {vetoed && <Badge variant="error">vetoed</Badge>}
                </div>
                <div className="mt-3 flex flex-wrap gap-1 text-[10px] text-kumo-subtle">
                  {item.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-kumo-elevated px-2 py-1">{tag}</span>
                  ))}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {filteredItems.length === 0 && (
        <div className="mt-4 rounded-xl border border-dashed border-kumo-line px-4 py-8 text-center">
          <Text size="sm" bold>
            No matching candidates
          </Text>
          <p className="mt-1 text-xs text-kumo-subtle">
            Try a different name, tag, or category.
          </p>
        </div>
      )}
    </Surface>
  );
}

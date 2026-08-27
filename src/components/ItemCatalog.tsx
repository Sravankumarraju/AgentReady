import { Badge, Surface, Text } from "@cloudflare/kumo";
import { TagIcon } from "@phosphor-icons/react";
import { useMemo } from "react";
import type { Item, ItemCategory } from "../types";

const CATEGORY_ORDER: ItemCategory[] = [
  "lodging",
  "activities",
  "food",
  "transport"
];

const CATEGORY_LABELS: Record<ItemCategory, string> = {
  lodging: "Lodging",
  activities: "Activities",
  food: "Food",
  transport: "Transport"
};

export function ItemCatalog({ items }: { items: Item[] }) {
  const byCategory = useMemo(() => {
    const grouped = new Map<ItemCategory, Item[]>();
    for (const category of CATEGORY_ORDER) grouped.set(category, []);
    for (const item of items) {
      grouped.get(item.category)?.push(item);
    }
    return grouped;
  }, [items]);

  return (
    <Surface className="rounded-xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <TagIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Candidate catalog
        </Text>
      </div>

      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {CATEGORY_ORDER.map((category) => (
          <div key={category}>
            <Text size="xs" variant="secondary" bold>
              {CATEGORY_LABELS[category]}
            </Text>
            <ul className="mt-1 space-y-1.5">
              {byCategory.get(category)?.map((item) => (
                <li
                  key={item.id}
                  className="rounded-lg border border-kumo-line px-3 py-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <Text size="sm">{item.name}</Text>
                    <Text size="sm" variant="secondary">
                      ${item.price}
                    </Text>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {item.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Surface>
  );
}

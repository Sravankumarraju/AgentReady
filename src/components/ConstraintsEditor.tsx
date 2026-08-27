import { Checkbox, Input, Surface, Text } from "@cloudflare/kumo";
import { SlidersIcon } from "@phosphor-icons/react";
import { useMemo } from "react";
import { FAIRNESS_MIN_COVERAGE } from "../fixtures";
import type { Item, TripConstraints } from "../types";

function ItemCheckboxGroup({
  items,
  legend,
  description,
  value,
  onValueChange,
  disabled
}: {
  items: Item[];
  legend: string;
  description: string;
  value: string[];
  onValueChange: (value: string[]) => void;
  disabled: boolean;
}) {
  return (
    <Checkbox.Group
      legend={legend}
      description={description}
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
    >
      {items.map((item) => (
        <Checkbox.Item
          key={item.id}
          value={item.id}
          label={`${item.name} ($${item.price})`}
        />
      ))}
    </Checkbox.Group>
  );
}

export function ConstraintsEditor({
  items,
  constraints,
  disabled,
  onChange
}: {
  items: Item[];
  constraints: TripConstraints;
  disabled: boolean;
  onChange: (patch: Partial<TripConstraints>) => void;
}) {
  const uniqueTags = useMemo(
    () => Array.from(new Set(items.flatMap((item) => item.tags))).sort(),
    [items]
  );

  return (
    <Surface className="space-y-4 rounded-xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <SlidersIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Group constraints
        </Text>
      </div>

      <Input
        label="Protected buffer ($)"
        description="Kept unspent as a safety margin on top of the pooled budget."
        type="number"
        min={0}
        disabled={disabled}
        value={constraints.buffer}
        onChange={(event) => {
          const buffer = Number(event.target.value);
          onChange({ buffer: Number.isFinite(buffer) ? Math.max(0, buffer) : 0 });
        }}
        className="max-w-48"
      />

      <ItemCheckboxGroup
        items={items}
        legend="Must-have items"
        description="Every locked plan must include these."
        value={constraints.mustHaveItemIds}
        onValueChange={(mustHaveItemIds) => onChange({ mustHaveItemIds })}
        disabled={disabled}
      />

      <Checkbox.Group
        legend="Vetoed tags"
        description="No item carrying any of these tags is ever allowed."
        value={constraints.vetoedTags}
        onValueChange={(vetoedTags) => onChange({ vetoedTags })}
        disabled={disabled}
      >
        {uniqueTags.map((tag) => (
          <Checkbox.Item key={tag} value={tag} label={tag} />
        ))}
      </Checkbox.Group>

      <ItemCheckboxGroup
        items={items}
        legend="Preferences"
        description={`Nice-to-haves. A fair allocation should include at least ${Math.round(FAIRNESS_MIN_COVERAGE * 100)}% of these.`}
        value={constraints.preferredItemIds}
        onValueChange={(preferredItemIds) => onChange({ preferredItemIds })}
        disabled={disabled}
      />
    </Surface>
  );
}

import { Checkbox, Input, Surface, Text } from "@cloudflare/kumo";
import { CaretDownIcon, SlidersIcon } from "@phosphor-icons/react";
import { useMemo, type ReactNode } from "react";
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

function ConstraintSection({
  title,
  summary,
  defaultOpen = false,
  children
}: {
  title: string;
  summary: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  return (
    <details
      className="splittrip-constraint group overflow-hidden rounded-2xl border border-[var(--splittrip-line)] bg-[color-mix(in_srgb,var(--splittrip-card-strong)_90%,var(--splittrip-indigo)_3%)] transition-shadow open:shadow-sm"
      open={defaultOpen}
    >
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 marker:hidden">
        <span>
          <Text size="sm" bold>
            {title}
          </Text>
          <span className="mt-0.5 block text-xs text-kumo-subtle">{summary}</span>
        </span>
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-kumo-elevated text-kumo-subtle transition-transform group-open:rotate-180">
          <CaretDownIcon size={13} weight="bold" />
        </span>
      </summary>
      <div className="max-h-60 overflow-y-auto border-t border-[var(--splittrip-line)] px-4 py-3">
        {children}
      </div>
    </details>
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
    <Surface className="splittrip-card space-y-5 rounded-3xl p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600">
          <SlidersIcon size={18} weight="bold" />
        </span>
        <div>
          <Text variant="heading" as="h2">Shape the perfect compromise</Text>
          <p className="mt-0.5 text-xs text-kumo-subtle">
            Set the non-negotiables. Your agent handles the trade-offs.
          </p>
          <p className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-300">
            Every complete plan must include exactly one lodging.
          </p>
        </div>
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
        className="max-w-56"
      />

      <div className="grid items-start gap-3 lg:grid-cols-3">
        <ConstraintSection
          title="Must-have items"
          summary={`${constraints.mustHaveItemIds.length} selected · every locked plan must include them`}
          defaultOpen
        >
          <ItemCheckboxGroup
            items={items}
            legend="Must-have items"
            description="Every locked plan must include these."
            value={constraints.mustHaveItemIds}
            onValueChange={(mustHaveItemIds) => onChange({ mustHaveItemIds })}
            disabled={disabled}
          />
        </ConstraintSection>

        <ConstraintSection
          title="Vetoed tags"
          summary={`${constraints.vetoedTags.length} selected · matching items are never allowed`}
        >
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
        </ConstraintSection>

        <ConstraintSection
          title="Shared preferences"
          summary={`${constraints.preferredItemIds.length} selected · group target ${Math.round(FAIRNESS_MIN_COVERAGE * 100)}% coverage`}
        >
          <ItemCheckboxGroup
            items={items}
            legend="Shared preferences"
            description={`Group nice-to-haves. A fair allocation should include at least ${Math.round(FAIRNESS_MIN_COVERAGE * 100)}% of these, plus one preference per traveler.`}
            value={constraints.preferredItemIds}
            onValueChange={(preferredItemIds) => onChange({ preferredItemIds })}
            disabled={disabled}
          />
        </ConstraintSection>
      </div>
    </Surface>
  );
}

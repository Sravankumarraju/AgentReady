import { Badge, Button, Surface, Text, useKumoToastManager } from "@cloudflare/kumo";
import { CheckCircleIcon, ClipboardTextIcon, DownloadSimpleIcon, LinkIcon, LockKeyIcon } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { CATEGORY_LABELS, CATEGORY_ORDER } from "./ItemCatalog";
import { createShareUrl, createSnapshotJson } from "../persistence";
import type { Item, ItemCategory, PlanState, Proposal, ValidationResult } from "../types";

function buildSummaryText(
  proposal: Proposal,
  itemsByCategory: Map<ItemCategory, Item[]>,
  validation: ValidationResult
): string {
  const lines: string[] = ["SplitTrip — Locked Plan", ""];

  for (const category of CATEGORY_ORDER) {
    const categoryItems = itemsByCategory.get(category) ?? [];
    if (categoryItems.length === 0) continue;
    lines.push(`${CATEGORY_LABELS[category]}:`);
    for (const item of categoryItems) {
      lines.push(`  - ${item.name} ($${item.price})`);
    }
  }

  lines.push(
    "",
    `Total spent: $${validation.totals.itemsTotal} of $${validation.totals.pooledBudget}`,
    `Buffer preserved: $${validation.totals.remaining}`,
    `Shared preferences honored: ${validation.fairness.preferencesIncluded}/${validation.fairness.preferencesTotal} (${Math.round(validation.fairness.coverage * 100)}%)`,
    `Travelers represented: ${validation.fairness.travelerBreakdown.filter((traveler) => traveler.represented).length}/${validation.fairness.travelerBreakdown.length}`,
    "",
    `Agent rationale: ${proposal.rationale}`
  );

  return lines.join("\n");
}

export function LockedTripSummary({
  proposal,
  items,
  validation,
  planState
}: {
  proposal: Proposal;
  items: Item[];
  validation: ValidationResult;
  planState: PlanState;
}) {
  const toast = useKumoToastManager();
  const [copied, setCopied] = useState(false);

  const itemsByCategory = useMemo(() => {
    const resolved = proposal.itemIds
      .map((id) => items.find((item) => item.id === id))
      .filter((item): item is Item => item !== undefined);
    const grouped = new Map<ItemCategory, Item[]>();
    for (const item of resolved) {
      grouped.set(item.category, [...(grouped.get(item.category) ?? []), item]);
    }
    return grouped;
  }, [items, proposal.itemIds]);

  async function copySummary() {
    const text = buildSummaryText(proposal, itemsByCategory, validation);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.add({
        title: "Trip summary copied",
        description: "Paste it anywhere to share the locked plan.",
        variant: "success",
        timeout: 3000
      });
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.add({
        title: "Couldn't copy to clipboard",
        description: "Your browser blocked clipboard access.",
        variant: "error"
      });
    }
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(createShareUrl(planState));
      toast.add({
        title: "Review link copied",
        description: "The link contains a read-only demo snapshot of this locked plan.",
        variant: "success",
        timeout: 3000
      });
    } catch {
      toast.add({
        title: "Couldn't copy the review link",
        description: "Your browser blocked clipboard access.",
        variant: "error"
      });
    }
  }

  function downloadJson() {
    try {
      const blob = new Blob([createSnapshotJson(planState)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "splittrip-locked-plan.json";
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.add({
        title: "Couldn't export the plan",
        description: "The browser could not create the JSON download.",
        variant: "error"
      });
    }
  }

  return (
    <Surface className="splittrip-card-strong overflow-hidden rounded-[2rem] border-0">
      <div className="splittrip-hero relative overflow-hidden p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-white/15" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-white/75">
              <LockKeyIcon size={18} weight="fill" />
              <span className="text-[11px] font-bold tracking-[0.18em]">PLAN LOCKED</span>
            </div>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-white sm:text-3xl">
              Everyone agreed. It&apos;s official.
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
              Proposed by your agent, approved by your group, and locked in — no more back and
              forth needed.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="secondary" size="sm" onClick={copySummary} icon={copied ? <CheckCircleIcon size={14} /> : <ClipboardTextIcon size={14} />}>
              {copied ? "Copied" : "Copy trip summary"}
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={copyShareLink} icon={<LinkIcon size={14} />}>
              Copy review link
            </Button>
            <Button type="button" variant="secondary" size="sm" onClick={downloadJson} icon={<DownloadSimpleIcon size={14} />}>
              Export JSON
            </Button>
          </div>
        </div>

        <div className="relative mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
            <div className="text-xl font-semibold tabular-nums">
              ${validation.totals.itemsTotal}
            </div>
            <div className="text-[11px] text-white/65">of ${validation.totals.pooledBudget} spent</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
            <div className="text-xl font-semibold tabular-nums">${validation.totals.remaining}</div>
            <div className="text-[11px] text-white/65">buffer preserved</div>
          </div>
          <div className="rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-md">
            <div className="text-xl font-semibold tabular-nums">
              {validation.fairness.travelerBreakdown.filter((traveler) => traveler.represented).length}/{validation.fairness.travelerBreakdown.length}
            </div>
            <div className="text-[11px] text-white/65">travelers represented</div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1.3fr_1fr]">
        <div className="grid gap-4 sm:grid-cols-2">
          {CATEGORY_ORDER.filter((category) => (itemsByCategory.get(category)?.length ?? 0) > 0).map(
            (category) => (
              <div key={category}>
                <Text size="xs" variant="secondary" bold>
                  {CATEGORY_LABELS[category]}
                </Text>
                <ul className="mt-1 space-y-1">
                  {itemsByCategory.get(category)?.map((item) => (
                    <li key={item.id} className="flex items-baseline justify-between gap-2 text-sm">
                      <span className="text-kumo-default">{item.name}</span>
                      <span className="tabular-nums text-kumo-subtle">${item.price}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}
        </div>

        <div className="rounded-2xl border border-[var(--splittrip-line)] bg-[color-mix(in_srgb,var(--splittrip-card-strong)_88%,var(--splittrip-indigo)_4%)] p-4">
          <div className="flex items-center gap-2">
            <Badge variant="success">Zero violations</Badge>
          </div>
          <span className="mt-3 block">
            <Text size="xs" variant="secondary" bold>
              Why the agent picked this
            </Text>
          </span>
          <p className="mt-1 border-l-2 border-[#ff7657] pl-3 text-sm leading-6 text-kumo-default">
            &ldquo;{proposal.rationale}&rdquo;
          </p>
        </div>
      </div>
      <p className="border-t border-[var(--splittrip-line)] px-5 py-3 text-[11px] text-kumo-subtle sm:px-6">
        Demo sharing only — the URL contains the locked fixture snapshot and is not authenticated, private storage, or a booking confirmation.
      </p>
    </Surface>
  );
}

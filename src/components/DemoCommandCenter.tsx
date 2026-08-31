import { Badge, Button, Surface } from "@cloudflare/kumo";
import {
  ArrowClockwiseIcon,
  CheckIcon,
  CopyIcon,
  PlayCircleIcon,
  SparkleIcon
} from "@phosphor-icons/react";
import { useState } from "react";
import type { TripPreset } from "../fixtures";
import type { PlanStatus } from "../types";

const STEPS: Array<{ status: PlanStatus; label: string }> = [
  { status: "setup", label: "Set constraints" },
  { status: "review", label: "Review proposal" },
  { status: "approved", label: "Group approved" },
  { status: "locked", label: "Plan locked" }
];

const STATUS_ORDER: Record<PlanStatus, number> = { setup: 0, review: 1, approved: 2, locked: 3 };

export function DemoCommandCenter({
  presets,
  activePresetId,
  status,
  webMCPReady,
  pooledBudget,
  travelerCount,
  onSelectPreset,
  onReset,
  onSimulate,
  canSimulate,
  isSimulating,
  simulationCaption,
  readOnly
}: {
  presets: TripPreset[];
  activePresetId: string;
  status: PlanStatus;
  webMCPReady: boolean;
  pooledBudget: number;
  travelerCount: number;
  onSelectPreset: (preset: TripPreset) => void;
  onReset: () => void;
  onSimulate: () => void;
  canSimulate: boolean;
  isSimulating: boolean;
  simulationCaption: string;
  readOnly: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const activePreset = presets.find((preset) => preset.id === activePresetId) ?? presets[0];
  const currentStep = STATUS_ORDER[status];

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(activePreset.prompt);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Surface className="splittrip-card-strong overflow-hidden rounded-[2rem] border-0">
      <div className="splittrip-hero relative overflow-hidden p-6 text-white sm:p-9">
        <div className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full border border-white/15" />
        <div className="pointer-events-none absolute -right-2 top-10 size-36 rounded-full border border-white/10" />
        <div className="relative flex flex-wrap items-start justify-between gap-5">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 text-white/75">
              <SparkleIcon size={18} weight="fill" />
              <span className="text-[11px] font-bold tracking-[0.18em]">HUMAN + AGENT PLANNING</span>
            </div>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl">
              One weekend. Three travelers. Zero group-chat chaos.
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-white/72 sm:text-base">
              Blend budgets, must-haves, and vetoes into a fair plan—proposed by your agent,
              approved by your group. SplitTrip coordinates trip decisions; it does not settle
              bills or reimbursements.
            </p>
          </div>

          <div className="min-w-48 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
            <div className="flex items-center gap-2 text-xs text-white/75">
              <span className={`size-2 rounded-full ${webMCPReady ? "bg-emerald-300" : "bg-white/45"}`} />
              {webMCPReady ? "Agent connected" : "Human preview"}
            </div>
            <div className="mt-4 flex items-end justify-between gap-5">
              <div>
                <div className="text-2xl font-semibold tracking-tight">${pooledBudget.toLocaleString()}</div>
                <div className="text-[11px] text-white/60">group budget</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-semibold">{travelerCount}</div>
                <div className="text-[11px] text-white/60">travelers</div>
              </div>
            </div>
          </div>
        </div>

        <ol className="relative mt-7 grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Planning progress">
          {STEPS.map((step, index) => {
            const complete = index < currentStep || status === "locked";
            const current = index === currentStep;
            return (
              <li
                key={step.status}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs ${
                  current
                    ? "border-white/45 bg-white text-[#34349a] shadow-lg"
                    : complete
                      ? "border-white/20 bg-white/15 text-white"
                      : "border-white/10 bg-black/5 text-white/58"
                }`}
                aria-current={current ? "step" : undefined}
              >
                <span
                  className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                    complete
                      ? "bg-[#ff7657] text-white"
                      : current
                        ? "ring-1 ring-[#5b5bd6] text-[#5b5bd6]"
                        : "bg-white/10"
                  }`}
                >
                  {complete ? <CheckIcon size={12} weight="bold" /> : index + 1}
                </span>
                {step.label}
              </li>
            );
          })}
        </ol>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <div className="splittrip-eyebrow text-[10px] font-bold">CHOOSE YOUR TRIP MOOD</div>
          <div className="mt-2 flex flex-wrap gap-2">
            {presets.map((preset) => (
              <Button
                key={preset.id}
                type="button"
                size="sm"
                variant={preset.id === activePreset.id ? "primary" : "secondary"}
                disabled={isSimulating || readOnly}
                onClick={() => onSelectPreset(preset)}
              >
                {preset.name}
              </Button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-5 text-kumo-subtle">{activePreset.description}</p>
        </div>

        <div className="rounded-2xl border border-[var(--splittrip-line)] bg-[color-mix(in_srgb,var(--splittrip-card-strong)_88%,var(--splittrip-indigo)_4%)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="splittrip-eyebrow text-[10px] font-bold">ASK YOUR AGENT</div>
            <div className="flex gap-2">
              <Button type="button" size="sm" variant="ghost" onClick={copyPrompt} icon={copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}>
                {copied ? "Copied" : "Copy prompt"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={isSimulating || readOnly}
                onClick={onReset}
                icon={<ArrowClockwiseIcon size={14} />}
              >
                Start over
              </Button>
            </div>
          </div>
          <p className="mt-3 border-l-2 border-[#ff7657] pl-3 text-sm leading-6 text-kumo-default">
            &ldquo;{activePreset.prompt}&rdquo;
          </p>

          <div className="mt-4 border-t border-dashed border-[color-mix(in_srgb,var(--splittrip-coral)_45%,var(--splittrip-line))] pt-3">
            {isSimulating ? (
              <div className="flex items-center gap-2">
                <span className="relative flex size-2.5">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#ff7657] opacity-60" />
                  <span className="relative inline-flex size-2.5 rounded-full bg-[#ff7657]" />
                </span>
                <p className="text-xs font-medium text-kumo-default" role="status" aria-live="polite">
                  {simulationCaption}
                </p>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-kumo-default">No agent handy?</p>
                  <p className="text-[11px] text-kumo-subtle">
                    Replay the agent calls, pausing for your group&apos;s approvals.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  disabled={!canSimulate}
                  onClick={onSimulate}
                  icon={<PlayCircleIcon size={15} weight="fill" />}
                >
                  Watch a simulated run
                </Button>
              </div>
            )}
            {!canSimulate && !isSimulating && !readOnly && (
              <p className="mt-1.5 text-[11px] text-kumo-subtle">
                Available once a proposal isn&apos;t already in review — <button type="button" className="underline" onClick={onReset}>start over</button> to replay it.
              </p>
            )}
          </div>
        </div>
      </div>

      {isSimulating && (
        <div className="flex items-center gap-2 border-t border-[var(--splittrip-line)] bg-[color-mix(in_srgb,var(--splittrip-coral)_10%,transparent)] px-5 py-2.5 sm:px-6">
          <Badge variant="warning">SIMULATED — NO LIVE AGENT</Badge>
          <span className="text-[11px] text-kumo-subtle">
            Agent steps use the real app actions; approval always comes from you.
          </span>
        </div>
      )}
      {readOnly && (
        <div className="border-t border-[var(--splittrip-line)] bg-kumo-elevated px-5 py-3 text-xs text-kumo-subtle sm:px-6">
          Shared snapshot — read-only demo review. Remove the <code>#plan=</code> link fragment to start a separate plan.
        </div>
      )}
    </Surface>
  );
}

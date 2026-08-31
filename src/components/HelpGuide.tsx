import { Badge, Button, Dialog, Text } from "@cloudflare/kumo";
import {
  CheckCircleIcon,
  LockKeyIcon,
  MagnifyingGlassIcon,
  QuestionIcon,
  RobotIcon,
  UserIcon,
  XIcon
} from "@phosphor-icons/react";
import type { ReactNode } from "react";

type StageActor = {
  who: "human" | "agent";
  text: string;
};

type Stage = {
  status: string;
  title: string;
  summary: string;
  actors: StageActor[];
  tools: string[];
};

const STAGES: Stage[] = [
  {
    status: "setup",
    title: "1 — Setup",
    summary: "No proposal exists yet. The group's ground rules are being set.",
    actors: [
      { who: "human", text: "Sets the buffer, must-haves, vetoes, and preferences — or picks a preset." },
      { who: "agent", text: "Reads context, then proposes one complete allocation with a rationale." }
    ],
    tools: ["get_trip_context", "get_allocation_status", "propose_allocation"]
  },
  {
    status: "review",
    title: "2 — Review",
    summary: "A proposal exists. It may or may not satisfy every hard constraint.",
    actors: [
      { who: "human", text: "Reviews named fairness, then records each traveler's approval or rejects the plan." },
      { who: "agent", text: "Can replace the whole proposal — but cannot lock anything. That tool doesn't exist yet." }
    ],
    tools: ["get_trip_context", "get_allocation_status", "revise_allocation"]
  },
  {
    status: "approved",
    title: "3 — Approved",
    summary: "Every traveler approval was recorded on a currently valid proposal.",
    actors: [
      { who: "human", text: "Can still reject or edit a constraint — either one clears every recorded approval instantly." },
      { who: "agent", text: "lock_allocation now exists to call. It didn't a moment ago, and nothing the agent said made that happen." }
    ],
    tools: ["get_trip_context", "get_allocation_status", "revise_allocation", "lock_allocation"]
  },
  {
    status: "locked",
    title: "4 — Locked",
    summary: "Finalized. The plan is immutable from here.",
    actors: [
      { who: "human", text: "Sees the final trip summary and can copy it, or start over to plan again." },
      { who: "agent", text: "Only read-only tools remain. Nothing can be proposed, revised, or re-locked." }
    ],
    tools: ["get_trip_context", "get_allocation_status"]
  }
];

const TOOL_REFERENCE: Array<{ name: string; when: string; does: string }> = [
  { name: "get_trip_context", when: "Always", does: "Read travelers, budget, constraints, and the catalog." },
  { name: "get_allocation_status", when: "Always", does: "Read the current proposal, its validation, and status." },
  { name: "propose_allocation", when: "No proposal exists yet", does: "Submit a first complete allocation." },
  { name: "revise_allocation", when: "A proposal exists and isn't locked", does: "Replace the allocation entirely." },
  { name: "lock_allocation", when: "Every traveler approved", does: "Finalize — only the group's human clicks unlock it." }
];

function ActorRow({ actor }: { actor: StageActor }) {
  const isHuman = actor.who === "human";
  return (
    <div
      className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs leading-5 ${
        isHuman
          ? "border-[color-mix(in_srgb,var(--splittrip-indigo)_30%,var(--splittrip-line))] bg-[color-mix(in_srgb,var(--splittrip-indigo)_7%,transparent)]"
          : "border-[color-mix(in_srgb,var(--splittrip-coral)_34%,var(--splittrip-line))] bg-[color-mix(in_srgb,var(--splittrip-coral)_8%,transparent)]"
      }`}
    >
      <span
        className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full text-white ${
          isHuman ? "bg-[var(--splittrip-indigo)]" : "bg-[var(--splittrip-coral)]"
        }`}
      >
        {isHuman ? <UserIcon size={13} weight="fill" /> : <RobotIcon size={13} weight="fill" />}
      </span>
      <div>
        <div className="text-[10px] font-bold uppercase tracking-wide text-kumo-subtle">
          {isHuman ? "Human" : "Agent"}
        </div>
        <p className="mt-0.5 text-kumo-default">{actor.text}</p>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-7">
      <div className="splittrip-eyebrow text-[10px] font-bold">{title}</div>
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

export function HelpGuide() {
  return (
    <Dialog.Root>
      <Dialog.Trigger
        render={(triggerProps) => (
          <Button
            {...triggerProps}
            variant="ghost"
            shape="square"
            aria-label="How SplitTrip works"
            icon={<QuestionIcon size={17} weight="bold" />}
          />
        )}
      />
      <Dialog size="xl" className="max-h-[85vh] overflow-y-auto p-0">
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Dialog.Title className="text-xl font-semibold tracking-tight text-kumo-default">
                How SplitTrip works
              </Dialog.Title>
              <Dialog.Description className="mt-1 max-w-xl text-sm text-kumo-subtle">
                One rule underneath everything below: an agent can propose and revise, but only a
                group&apos;s recorded approvals can ever grant permission to finalize.
              </Dialog.Description>
            </div>
            <Dialog.Close
              aria-label="Close"
              render={(closeProps) => (
                <Button
                  {...closeProps}
                  aria-label="Close"
                  variant="ghost"
                  shape="square"
                  icon={<XIcon size={16} />}
                />
              )}
            />
          </div>

          <Section title="THE USER FLOW">
            <div className="grid gap-3 sm:grid-cols-2">
              {STAGES.map((stage) => (
                <div
                  key={stage.status}
                  className="rounded-2xl border border-[var(--splittrip-line)] bg-[var(--splittrip-card-strong)] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Text size="sm" bold>
                      {stage.title}
                    </Text>
                    <Badge variant="neutral">{stage.status}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-kumo-subtle">{stage.summary}</p>
                  <div className="mt-3 space-y-2">
                    {stage.actors.map((actor) => (
                      <ActorRow key={actor.who} actor={actor} />
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stage.tools.map((tool) => (
                      <span
                        key={tool}
                        className="rounded-full border border-[var(--splittrip-line)] px-2 py-0.5 font-mono text-[10px] text-kumo-subtle"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Section>

          <Section title="WHY THIS IS SAFE, NOT JUST POLITE">
            <div className="flex gap-3 rounded-2xl border border-[var(--splittrip-line)] bg-[color-mix(in_srgb,var(--splittrip-card-strong)_88%,var(--splittrip-indigo)_4%)] p-4">
              <LockKeyIcon size={20} weight="bold" className="mt-0.5 shrink-0 text-[var(--splittrip-indigo)]" />
              <p className="text-xs leading-5 text-kumo-default">
                <code className="rounded bg-kumo-elevated px-1 py-0.5 font-mono text-[11px]">
                  lock_allocation
                </code>{" "}
                isn&apos;t hidden behind a permission check the agent could argue its way past — it
                simply doesn&apos;t exist as a callable tool until every traveler approval is recorded, and stops
                existing again the moment the plan is rejected or a constraint changes. There is
                no server in between to route around. Watch it happen live in the tool inspector below.
              </p>
            </div>
          </Section>

          <Section title="THE FIVE TOOLS, PLAIN LANGUAGE">
            <div className="overflow-x-auto rounded-2xl border border-[var(--splittrip-line)]">
              <table className="w-full min-w-[520px] border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[var(--splittrip-line)] bg-kumo-elevated text-left text-[10px] uppercase tracking-wide text-kumo-subtle">
                    <th className="px-3 py-2 font-semibold">Tool</th>
                    <th className="px-3 py-2 font-semibold">Available when</th>
                    <th className="px-3 py-2 font-semibold">What it does</th>
                  </tr>
                </thead>
                <tbody>
                  {TOOL_REFERENCE.map((tool, index) => (
                    <tr
                      key={tool.name}
                      className={index < TOOL_REFERENCE.length - 1 ? "border-b border-[var(--splittrip-line)]" : ""}
                    >
                      <td className="px-3 py-2 font-mono text-[11px] text-kumo-default">{tool.name}</td>
                      <td className="px-3 py-2 text-kumo-subtle">{tool.when}</td>
                      <td className="px-3 py-2 text-kumo-default">{tool.does}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Section>

          <Section title="SEE IT WITHOUT AN AGENT">
            <div className="flex gap-3 rounded-2xl border border-[color-mix(in_srgb,var(--splittrip-coral)_34%,var(--splittrip-line))] bg-[color-mix(in_srgb,var(--splittrip-coral)_8%,transparent)] p-4">
              <MagnifyingGlassIcon size={20} weight="bold" className="mt-0.5 shrink-0 text-[var(--splittrip-coral)]" />
              <p className="text-xs leading-5 text-kumo-default">
                No WebMCP-capable browser handy? Click{" "}
                <strong>&ldquo;Watch a simulated run&rdquo;</strong> above the trip presets — it plays
                the whole loop above using the same agent-facing actions, pausing for all three
                human approval controls. Have a real agent connected instead? Click{" "}
                <strong>&ldquo;Copy prompt&rdquo;</strong> on any trip mood and paste it in.
              </p>
            </div>
          </Section>

          <div className="mt-6 flex items-center gap-2 text-[11px] text-kumo-subtle">
            <CheckCircleIcon size={14} weight="bold" className="text-[var(--splittrip-mint)]" />
            Close this and scroll down — the tool inspector and trace panel show all of this
            happening live.
          </div>
        </div>
      </Dialog>
    </Dialog.Root>
  );
}

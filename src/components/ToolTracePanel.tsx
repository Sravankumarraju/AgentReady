import { Badge, Code, Surface, Text } from "@cloudflare/kumo";
import { ListMagnifyingGlassIcon } from "@phosphor-icons/react";
import type { ToolTraceEntry } from "../types";

export function ToolTracePanel({ trace }: { trace: ToolTraceEntry[] }) {
  const reversed = [...trace].reverse();

  return (
    <Surface className="rounded-2xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <ListMagnifyingGlassIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Tool trace
        </Text>
      </div>

      {reversed.length === 0 ? (
        <div className="mt-3 flex flex-col items-center gap-2 py-10 text-center">
          <ListMagnifyingGlassIcon size={28} className="text-kumo-inactive" />
          <Text size="sm" bold>
            No tool calls yet
          </Text>
          <Text size="xs" variant="secondary">
            Agent tool calls will appear here as they happen.
          </Text>
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {reversed.map((entry) => (
            <li key={entry.id} className="min-w-0 max-w-full rounded-lg border border-kumo-line">
              <details className="group min-w-0">
                <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-3 marker:hidden">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="text-xs text-kumo-subtle transition-transform group-open:rotate-180">
                      ⌄
                    </span>
                    <Text variant="mono">{entry.tool}</Text>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={entry.error ? "error" : "success"}>
                      {entry.error ? "error" : "ok"}
                    </Badge>
                    <Text size="xs" variant="secondary">
                      {new Date(entry.timestamp).toLocaleTimeString()}
                    </Text>
                  </div>
                </summary>
                <div className="tool-trace-code min-w-0 max-w-full overflow-hidden border-t border-kumo-line p-3">
                  <Text size="xs" variant="secondary" bold>
                    INPUT
                  </Text>
                  <Code lang="jsonc" code={JSON.stringify(entry.args, null, 2)} />
                  <Text size="xs" variant="secondary" bold>
                    RESULT
                  </Text>
                  <Code
                    lang="jsonc"
                    code={JSON.stringify(entry.error ?? entry.result, null, 2)}
                  />
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </Surface>
  );
}

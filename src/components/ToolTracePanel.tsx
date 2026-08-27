import { Badge, Code, Empty, Surface, Text } from "@cloudflare/kumo";
import { ListMagnifyingGlassIcon } from "@phosphor-icons/react";
import type { ToolTraceEntry } from "../types";

export function ToolTracePanel({ trace }: { trace: ToolTraceEntry[] }) {
  const reversed = [...trace].reverse();

  return (
    <Surface className="rounded-xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <ListMagnifyingGlassIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Tool trace
        </Text>
      </div>

      {reversed.length === 0 ? (
        <div className="mt-3">
          <Empty
            icon={<ListMagnifyingGlassIcon size={28} />}
            title="No tool calls yet"
            description="Agent tool calls will appear here as they happen."
          />
        </div>
      ) : (
        <ul className="mt-3 space-y-3">
          {reversed.map((entry) => (
            <li key={entry.id} className="rounded-lg border border-kumo-line p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Text variant="mono">{entry.tool}</Text>
                <div className="flex items-center gap-2">
                  <Badge variant={entry.error ? "error" : "success"}>
                    {entry.error ? "error" : "ok"}
                  </Badge>
                  <Text size="xs" variant="secondary">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </Text>
                </div>
              </div>
              <Code lang="jsonc" code={JSON.stringify(entry.args, null, 2)} />
              <Code
                lang="jsonc"
                code={JSON.stringify(entry.error ?? entry.result, null, 2)}
              />
            </li>
          ))}
        </ul>
      )}
    </Surface>
  );
}

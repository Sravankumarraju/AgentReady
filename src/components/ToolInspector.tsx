import { Badge, Surface, Text } from "@cloudflare/kumo";
import { WrenchIcon } from "@phosphor-icons/react";
import { toolNamesForStatus } from "../useWebMCPTools";
import type { PlanStatus } from "../types";

export function ToolInspector({
  webMCPSupported,
  status,
  registeredTools
}: {
  webMCPSupported: boolean;
  status: PlanStatus;
  registeredTools: string[];
}) {
  return (
    <Surface className="rounded-2xl p-4 ring ring-kumo-line">
      <div className="flex items-center gap-2">
        <WrenchIcon size={18} weight="bold" className="text-kumo-accent" />
        <Text variant="heading" as="h2">
          Registered WebMCP tools
        </Text>
      </div>

      {webMCPSupported ? (
        <ul className="mt-3 flex flex-wrap gap-2">
          {toolNamesForStatus(status).map((name) => {
            const isRegistered = registeredTools.includes(name);
            return (
              <li key={name}>
                <Badge variant={isRegistered ? "success" : "neutral"}>
                  {isRegistered ? name : `${name} (unavailable)`}
                </Badge>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-kumo-subtle">
          Enable WebMCP support in the browser to see live tool registration here.
        </p>
      )}
    </Surface>
  );
}

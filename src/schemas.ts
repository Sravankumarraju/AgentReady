import * as z from "zod/mini";

z.config(z.locales.en());

export const itemIdSchema = z
  .string()
  .check(
    z.minLength(1, "An item ID is required."),
    z.maxLength(80, "Item IDs must be 80 characters or fewer."),
    z.describe("A catalog item ID.")
  );

export const rationaleSchema = z
  .string()
  .check(
    z.trim(),
    z.minLength(1, "A rationale is required."),
    z.maxLength(500, "Rationale must be 500 characters or fewer."),
    z.describe("A short explanation of why this allocation satisfies the group's constraints.")
  );

export const allocationArgsSchema = z.object({
  itemIds: z
    .array(itemIdSchema)
    .check(
      z.minLength(1, "At least one item ID is required."),
      z.maxLength(50, "An allocation can contain at most 50 item IDs."),
      z.describe("The complete set of catalog item IDs in this allocation.")
    ),
  rationale: rationaleSchema
});

export const emptyArgsSchema = z.object({});

export function parseArgs<Schema extends z.ZodMiniType>(
  schema: Schema,
  input: unknown
): z.output<Schema> {
  const result = schema.safeParse(input);
  if (!result.success) {
    throw new Error(z.prettifyError(result.error));
  }
  return result.data;
}

// Generate the JSON Schemas agents discover from the same contracts used to
// validate tool calls at runtime.
export const toolInputSchemas = {
  getTripContext: z.toJSONSchema(emptyArgsSchema, { target: "draft-07", io: "input" }),
  getAllocationStatus: z.toJSONSchema(emptyArgsSchema, { target: "draft-07", io: "input" }),
  proposeAllocation: z.toJSONSchema(allocationArgsSchema, { target: "draft-07", io: "input" }),
  reviseAllocation: z.toJSONSchema(allocationArgsSchema, { target: "draft-07", io: "input" }),
  lockAllocation: z.toJSONSchema(emptyArgsSchema, { target: "draft-07", io: "input" })
} as const;

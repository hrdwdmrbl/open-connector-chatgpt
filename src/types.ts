import type { CustomProvider } from "@oomol-lab/open-connector/provider";

export type ActionDefinition = ProviderDefinition["actions"][number];
export type ProviderDefinition = CustomProvider["definition"];
export type ProviderExecutors = Awaited<ReturnType<CustomProvider["load"]>>["executors"];
export type ProviderRuntimeHandler<T> = (input: Record<string, unknown>, context: T) => Promise<unknown>;
export type TransitFileWriter = NonNullable<Parameters<ProviderExecutors[keyof ProviderExecutors]>[1]["transitFiles"]>;
export interface BrowserResult {
  accountId: string;
  data: Record<string, unknown>;
}

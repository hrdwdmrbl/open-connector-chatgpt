import { createConnectorRuntime } from "@oomol-lab/open-connector";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it, vi } from "vitest";
import provider from "./index.ts";

it("registers with the published runtime and loads every declared action lazily", async () => {
  const dataDir = await mkdtemp(join(tmpdir(), "provider-test-"));
  const publicOrigin = "http://127.0.0.1:3000";
  const load = vi.fn(provider.load);
  try {
    const host = await createConnectorRuntime({ dataDir, publicOrigin, customProviders: [{ ...provider, load }] });
    try {
      expect(provider.definition.service).toBe("chatgpt");
      const response = await host.fetch(new Request(publicOrigin + "/v1/actions?service=chatgpt"));
      expect(response.status).toBe(200);
      const { data } = (await response.json()) as { data: Array<{ id: string }> };
      const ids = data.map(({ id }) => id).sort();
      expect(ids.length).toBeGreaterThan(0);
      expect(ids).toEqual(provider.definition.actions.map((action) => action.id).sort());
      expect(load).not.toHaveBeenCalled();
      const { executors } = await load();
      expect(Object.keys(executors).sort()).toEqual(ids);
      for (const executor of Object.values(executors)) expect(executor).toBeTypeOf("function");
    } finally {
      await host.close();
    }
  } finally {
    await rm(dataDir, { recursive: true, force: true });
  }
});

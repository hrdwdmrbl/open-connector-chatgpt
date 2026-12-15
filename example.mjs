import { createConnectorRuntime } from "@oomol-lab/open-connector";
import chatgpt from "open-connector-chatgpt";

const publicOrigin = "http://127.0.0.1:3000";
const host = await createConnectorRuntime({
  dataDir: process.env.OOMOL_CONNECT_DATA_DIR ?? "./data",
  publicOrigin,
  customProviders: [chatgpt],
});

try {
  const response = await host.fetch(new Request(publicOrigin + "/v1/actions?service=chatgpt"));
  if (!response.ok) throw new Error("Catalog request failed");
  const { data } = await response.json();
  console.log(data.map((action) => action.id));
} finally {
  await host.close();
}

# ChatGPT History for OpenConnector

Read new and updated ChatGPT conversations from a signed-in desktop account.

This [OpenConnector custom provider](https://github.com/oomol-lab/open-connector/blob/v1.12.0/docs/headless.md#custom-providers) registers as `chatgpt`. It loads the executor on first use. The host keeps its built-in providers and action catalog.

## Install

Use Node.js 24.22.1 or later, npm and Git. In your Node application, install the provider directly from GitHub. The package builds during installation.

```sh
npm install @oomol-lab/open-connector@1.12.0 github:hrdwdmrbl/open-connector-chatgpt
```

In an existing host, import `chatgpt` and add it to the `customProviders` array passed to `createConnectorRuntime`. Register each service ID once. If you previously copied this provider into the host's source, start with a clean upstream host to avoid a duplicate ID.

## Check registration

Save this as [example.mjs](example.mjs) and run `node example.mjs` in your application directory. It lists the actions in process, without opening a port or reading personal records.

```js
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
```

## Set up ChatGPT History

Run the host on your own Mac under the user signed in with ChatGPT. The provider reads the existing owner-only `~/.codex/auth.json` file. Session renewal uses the account service bundled in `/Applications/ChatGPT.app`. The provider depends on the desktop client and undocumented ChatGPT endpoints, so compatibility can change.

Keep the runtime private. Every authorized caller of this provider can access the same account’s conversations. Captured messages and revisions stay in an account-bound SQLite database under `~/.local/share/open-connector/chatgpt-desktop`. Never copy authentication files into either repository.

## Make a first request

After setup, replace the body of the example's `try` block with the following read. The response may contain private data. Inspect `result.data` only in a trusted environment.

```js
const response = await host.fetch(new Request(publicOrigin + "/v1/actions/chatgpt.get_profile", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ input: {} }),
}));
const result = await response.json();
console.log(response.status, result.success);
```

Call `get_profile` first to initialize capture for the signed-in account. Use `list_conversations` to discover new or updated threads and pass a `conversationId` to `list_messages`. Follow the returned cursors to read further pages. `export_messages` and `download_attachment` use the host’s temporary file service.

Capture happens on request and starts when you initialize the provider. It does not perform a complete historical backfill.

The [action definitions](src/actions.ts) describe the inputs and outputs. For a long-running server, follow the [Node host guide](https://github.com/oomol-lab/open-connector/blob/v1.12.0/docs/headless.md). Restrict both management and runtime access. The provider uses the host user's local permissions.

## Development

From a clone of this repository, run the following commands. Tests use fixtures.

```sh
npm ci
npm run check
npm test
node example.mjs
```

## License

This provider carries the [Apache 2.0 license](LICENSE.txt) and [notices](NOTICE.md) of its original source tree. OpenConnector and third-party dependencies are distributed separately under their own terms.

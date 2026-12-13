# ChatGPT History for OpenConnector

Read new and updated ChatGPT conversations from a signed-in desktop account.

This community provider runs inside [OpenConnector](https://github.com/oomol-lab/open-connector) under the service ID `chatgpt`. The host supplies the server, shared modules and action catalog.

## Install and test

Use Node.js 24.22.1 and npm. Run these commands from the root of this repository in a POSIX shell. They create a new sibling checkout of the [tested host revision](https://github.com/oomol-lab/open-connector/commit/f7a2eb3eb691d8be87ca50d34407946ce394f058). Choose an unused directory for the host.

```sh
host="../open-connector-chatgpt-host"
git clone --no-checkout --filter=blob:none https://github.com/oomol-lab/open-connector.git "$host"
git -C "$host" checkout --detach f7a2eb3eb691d8be87ca50d34407946ce394f058
cp -R src/providers/chatgpt "$host/src/providers/"
cd "$host"
npm ci
npm run generate:catalog
npx vitest run src/providers/chatgpt
```

## Set up ChatGPT History

Run the host on your own Mac under the user signed in with ChatGPT. The provider reads the existing owner-only `~/.codex/auth.json` file. Session renewal uses the account service bundled in `/Applications/ChatGPT.app`. The provider depends on the desktop client and undocumented ChatGPT endpoints, so compatibility can change.

Keep the runtime private. Every authorized caller of this provider can access the same account’s conversations. Captured messages and revisions stay in an account-bound SQLite database under `~/.local/share/open-connector/chatgpt-desktop`. Never copy authentication files into either repository.

## Try it

Start the host from the same checkout. Keep the server on loopback and restrict access to trusted clients. See the [host settings](https://github.com/oomol-lab/open-connector/blob/f7a2eb3eb691d8be87ca50d34407946ce394f058/docs/quickstart.md#runtime-settings) for access tokens and storage.

```sh
HOST=127.0.0.1 npm start
```

In another terminal, try this read on a default local installation. If you configured runtime authentication, include your bearer token.

```sh
curl -sS -X POST http://127.0.0.1:3000/v1/actions/chatgpt.get_profile \
  -H 'content-type: application/json' \
  -d '{"input":{}}'
```

Call `get_profile` first to initialize capture for the signed-in account. Use `list_conversations` to discover new or updated threads and pass a `conversationId` to `list_messages`. Follow the returned cursors to read further pages. `export_messages` and `download_attachment` use the host’s temporary file service.

Capture happens on request and starts when you initialize the provider. It does not perform a complete historical backfill.

See the [provider source](src/providers/chatgpt) and the [local API reference](http://127.0.0.1:3000/docs) for the full input and output schemas.

## License

This provider carries the [Apache 2.0 license](LICENSE.txt) and [notices](NOTICE.md) of its original source tree. OpenConnector and third-party dependencies are distributed separately under their own terms.

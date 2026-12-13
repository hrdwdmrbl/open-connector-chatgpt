import type { ProviderExecutors } from "../../core/types.ts";

import { defineProviderExecutors } from "../provider-executors.ts";
import { desktopHandlers } from "./desktop-runtime.ts";

export const executors: ProviderExecutors = defineProviderExecutors({
  service: "chatgpt",
  handlers: desktopHandlers,
  createContext(context) {
    return {
      transitFiles: context.transitFiles,
      signal: context.signal,
    };
  },
  fallbackMessage: "ChatGPT history request failed",
});

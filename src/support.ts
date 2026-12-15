import { ProviderRequestError } from "@oomol-lab/open-connector/provider";

export function providerResponseError(message: string) {
  return new ProviderRequestError(502, message);
}

export function providerInputError(message: string) {
  return new ProviderRequestError(400, message);
}

export function requiredInputString(value: unknown, fieldName: string) {
  return requiredString(value, fieldName, providerInputError);
}

function isAbortLikeError(error: unknown) {
  return error instanceof Error && (error.name === "AbortError" || error.name === "TimeoutError");
}

export async function runProviderRequest<T>(
  { signal, label, timeoutMs = 30_000 }: { signal?: AbortSignal; label: string; timeoutMs?: number },
  run: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const timeout = AbortSignal.timeout(timeoutMs);
  const active = signal ? AbortSignal.any([signal, timeout]) : timeout;
  try {
    active.throwIfAborted();
    return await run(active);
  } catch (error) {
    if (error instanceof ProviderRequestError) throw error;
    if (active.aborted || isAbortLikeError(error)) throw new ProviderRequestError(504, `${label} request timed out`);
    throw new ProviderRequestError(502, `${label} request failed`);
  }
}

export function optionalString(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  return value.trim() || undefined;
}

export function optionalInteger(value: unknown): number | undefined {
  return typeof value === "number" && Number.isInteger(value) ? value : undefined;
}

export function optionalNumber(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

export function optionalRecord(value: unknown): Record<string, unknown> | undefined {
  if (typeof value !== "object" || value == null || Array.isArray(value)) {
    return undefined;
  }

  return value as Record<string, unknown>;
}

export function optionalBoolean(value: unknown): boolean | undefined {
  return typeof value === "boolean" ? value : undefined;
}

export function requiredString(
  value: unknown,
  fieldName: string,
  createError: (message: string) => Error = (message) => new Error(message),
): string {
  const result = optionalString(value);
  if (result) {
    return result;
  }

  throw createError(`${fieldName} is required.`);
}

export function requiredRecord(
  value: unknown,
  fieldName: string,
  createError: (message: string) => Error = (message) => new Error(message),
): Record<string, unknown> {
  const result = optionalRecord(value);
  if (result) {
    return result;
  }

  throw createError(`${fieldName} must be an object`);
}

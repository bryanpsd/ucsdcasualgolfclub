import { createHash, timingSafeEqual } from "node:crypto";

/** Header names accepted for the shared webhook secret. */
export const WEBHOOK_SECRET_HEADERS = [
	"x-contentful-webhook-secret",
	"x-cf-webhook-secret",
] as const;

/**
 * Compare a provided secret with the expected one in constant time.
 *
 * Fails closed: when no secret is configured, every request is rejected, so a
 * missing environment variable can never leave an endpoint open.
 */
export function isValidWebhookSecret(
	provided: string | null | undefined,
	expected: string | null | undefined,
): boolean {
	if (!expected || !provided) return false;

	// Hash both sides so the buffers have equal length for timingSafeEqual.
	const a = createHash("sha256").update(provided).digest();
	const b = createHash("sha256").update(expected).digest();
	return timingSafeEqual(a, b);
}

/** Read the webhook secret from a header lookup function (Fetch or Netlify style). */
export function getProvidedSecret(getHeader: (name: string) => string | null | undefined) {
	for (const name of WEBHOOK_SECRET_HEADERS) {
		const value = getHeader(name);
		if (value) return value;
	}
	return undefined;
}

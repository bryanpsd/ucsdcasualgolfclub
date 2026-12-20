import { describe, expect, it } from "vitest";
import { getProvidedSecret, isValidWebhookSecret } from "../webhookAuth";

describe("isValidWebhookSecret", () => {
	it("accepts a matching secret", () => {
		expect(isValidWebhookSecret("s3cret", "s3cret")).toBe(true);
	});

	it("rejects a wrong or differently sized secret", () => {
		expect(isValidWebhookSecret("s3creT", "s3cret")).toBe(false);
		expect(isValidWebhookSecret("s3cret-longer", "s3cret")).toBe(false);
	});

	it("fails closed when no secret is configured", () => {
		expect(isValidWebhookSecret("anything", undefined)).toBe(false);
		expect(isValidWebhookSecret("", "")).toBe(false);
	});

	it("rejects a missing provided secret", () => {
		expect(isValidWebhookSecret(undefined, "s3cret")).toBe(false);
		expect(isValidWebhookSecret(null, "s3cret")).toBe(false);
	});
});

describe("getProvidedSecret", () => {
	it("reads either supported header", () => {
		const headers = new Headers({ "x-cf-webhook-secret": "a" });
		expect(getProvidedSecret((n) => headers.get(n))).toBe("a");
		const primary = new Headers({ "x-contentful-webhook-secret": "b", "x-cf-webhook-secret": "a" });
		expect(getProvidedSecret((n) => primary.get(n))).toBe("b");
	});

	it("returns undefined when no header is present", () => {
		expect(getProvidedSecret(() => null)).toBeUndefined();
	});
});

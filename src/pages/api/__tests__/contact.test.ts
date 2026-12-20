import type { APIContext } from "astro";
import { beforeEach, describe, expect, it, vi } from "vitest";

const validateCaptcha = vi.fn();
vi.mock("~actions/utils/captcha", () => ({
	validateCaptcha: (...a: unknown[]) => validateCaptcha(...a),
}));
vi.mock("~/utils/logger", () => ({ log: { info: vi.fn(), warn: vi.fn(), error: vi.fn() } }));

const { POST } = await import("../contact");

const call = (body: unknown) =>
	POST({
		request: new Request("https://example.com/api/contact", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: typeof body === "string" ? body : JSON.stringify(body),
		}),
	} as APIContext) as Promise<Response>;

const valid = { name: "Pat", email: "pat@example.com", message: "Hello", captchaToken: "t" };

describe("POST /api/contact", () => {
	beforeEach(() => {
		validateCaptcha.mockReset().mockResolvedValue({ success: true, score: 0.9 });
	});

	it("rejects malformed JSON", async () => {
		expect((await call("{not json")).status).toBe(400);
	});

	it("rejects an invalid email with a readable message", async () => {
		const res = await call({ ...valid, email: "nope" });
		expect(res.status).toBe(400);
		expect(await res.json()).toEqual({ error: "Enter a valid email address." });
		expect(validateCaptcha).not.toHaveBeenCalled();
	});

	it("rejects an overly long message", async () => {
		expect((await call({ ...valid, message: "x".repeat(5001) })).status).toBe(400);
	});

	it("rejects honeypot submissions", async () => {
		expect((await call({ ...valid, "bot-field": "spam" })).status).toBe(400);
	});

	it("rejects low captcha scores", async () => {
		validateCaptcha.mockResolvedValue({ success: true, score: 0.2 });
		const res = await call(valid);
		expect(res.status).toBe(400);
		expect(await res.json()).toEqual({ error: "Captcha validation failed." });
	});

	it("rejects failed captcha validation", async () => {
		validateCaptcha.mockResolvedValue({ success: false });
		expect((await call(valid)).status).toBe(400);
	});

	it("accepts a valid submission (dev mode skips Netlify Forms)", async () => {
		const res = await call(valid);
		expect(res.status).toBe(200);
		expect(await res.json()).toEqual({ success: true });
	});
});

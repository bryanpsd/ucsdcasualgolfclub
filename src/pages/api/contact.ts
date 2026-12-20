import type { APIRoute } from "astro";
import { z } from "astro/zod";
import { log } from "~/utils/logger";
import { validateCaptcha } from "~actions/utils/captcha";

// reCAPTCHA Enterprise scores run from 0.0 (likely a bot) to 1.0 (likely human).
// 0.5 is Google's recommended starting point.
export const CAPTCHA_THRESHOLD = Number(import.meta.env.RECAPTCHA_THRESHOLD) || 0.5;

const contactSchema = z.object({
	name: z.string().trim().min(1, "Enter a name.").max(200, "Name is too long."),
	email: z.string().trim().email("Enter a valid email address.").max(320),
	message: z.string().trim().min(1, "Enter a message.").max(5000, "Message is too long."),
	captchaToken: z.string().max(10000).optional(),
	"bot-field": z.string().optional(),
});

const json = (body: unknown, status: number) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { "Content-Type": "application/json" },
	});

export const POST: APIRoute = async ({ request }) => {
	try {
		let body: unknown;
		try {
			body = await request.json();
		} catch {
			return json({ error: "Invalid request." }, 400);
		}

		const parsed = contactSchema.safeParse(body);
		if (!parsed.success) {
			const firstIssue = parsed.error.issues[0]?.message ?? "Invalid form data.";
			return json({ error: firstIssue }, 400);
		}

		const { name, email, message, captchaToken, "bot-field": botField } = parsed.data;

		// Honeypot check
		if (botField) {
			return json({ error: "Bot detected." }, 400);
		}

		// Validate captcha on the server
		const captchaResponse = (await validateCaptcha({ token: captchaToken ?? "" })) as {
			success: boolean;
			score?: number;
		};

		if (
			captchaResponse?.success !== true ||
			(typeof captchaResponse.score === "number" && captchaResponse.score < CAPTCHA_THRESHOLD)
		) {
			log.warn("Contact form captcha rejected", { score: captchaResponse?.score });
			return json({ error: "Captcha validation failed." }, 400);
		}

		// Never forward submissions from local dev into the production inbox.
		if (import.meta.env.DEV) {
			log.info("Dev mode: skipping Netlify Forms submission", { formName: "contact" });
			return json({ success: true }, 200);
		}

		// Post to the Netlify Forms handler on the site that served this request,
		// so deploy previews don't write into the production form.
		const netlifyUrl = new URL("/contact/", request.url).toString();
		const netlifyFormData = new URLSearchParams({
			"form-name": "contact",
			name,
			email,
			message,
		});

		let netlifyResponse: Response | undefined;
		try {
			netlifyResponse = await fetch(netlifyUrl, {
				method: "POST",
				headers: { "Content-Type": "application/x-www-form-urlencoded" },
				body: netlifyFormData.toString(),
			});
		} catch (err) {
			log.error("Netlify Forms POST failed", err, { url: netlifyUrl, formName: "contact" });
		}

		if (!netlifyResponse?.ok) {
			const netlifyText = await netlifyResponse?.text().catch(() => undefined);
			log.error("Netlify Forms submission failed", undefined, {
				status: netlifyResponse?.status,
				body: netlifyText?.substring(0, 200), // Truncate long responses
				formName: "contact",
			});
			return json({ error: "Sorry, we couldn't send your message. Please try again later." }, 502);
		}

		return json({ success: true }, 200);
	} catch (error) {
		log.error("Contact form server error", error);
		return json({ error: "Server error. Please try again." }, 500);
	}
};

import type { APIRoute } from "astro";

// Only Contentful's Images API is proxied. Anything else would turn this route
// into an open proxy that caches arbitrary third-party content on our domain.
const ALLOWED_HOST = "images.ctfassets.net";

/**
 * Parse the `url` query param (a protocol-relative Contentful URL such as
 * `//images.ctfassets.net/...`) and return it only if it points at Contentful.
 */
export function toContentfulImageUrl(raw: string | null): URL | null {
	if (!raw?.startsWith("//")) return null;

	let target: URL;
	try {
		// Contentful uses protocol-relative URLs
		// https://www.paulirish.com/2010/the-protocol-relative-url/
		target = new URL(`https:${raw}`);
	} catch {
		return null;
	}

	if (target.hostname !== ALLOWED_HOST || target.username || target.password || target.port) {
		return null;
	}

	return target;
}

/**
 * Proxy for retrieving images from Contentful with aggressive caching.
 * Images are cached for 1 year at CDN/browser level since Contentful URLs are immutable.
 */
export const GET: APIRoute = async ({ url }) => {
	const target = toContentfulImageUrl(url.searchParams.get("url"));

	if (!target) {
		return new Response(null, { status: 404 });
	}

	try {
		const response = await globalThis.fetch(target, { redirect: "error" });

		if (!response.ok) {
			return new Response(null, { status: response.status });
		}

		const contentType = response.headers.get("content-type") ?? "";
		if (!contentType.startsWith("image/")) {
			return new Response(null, { status: 415 });
		}

		const imageBlob = await response.blob();

		// Aggressive caching: 1 year (images are immutable in Contentful)
		return new Response(imageBlob, {
			status: 200,
			headers: {
				"Content-Type": contentType,
				"X-Content-Type-Options": "nosniff",
				"Cache-Control": "public, max-age=31536000, immutable",
				"CDN-Cache-Control": "public, max-age=31536000, immutable",
				"Netlify-CDN-Cache-Control": "public, max-age=31536000, immutable",
			},
		});
	} catch (error) {
		console.error("Image proxy error:", error);
		return new Response(null, { status: 500 });
	}
};

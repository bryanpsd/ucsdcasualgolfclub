import { describe, expect, it } from "vitest";
import { toContentfulImageUrl } from "../contentful-image";

describe("toContentfulImageUrl", () => {
	it("accepts protocol-relative Contentful image URLs", () => {
		const url = toContentfulImageUrl(
			"//images.ctfassets.net/space/id/hash/photo.jpg?fm=avif&w=640",
		);
		expect(url?.toString()).toBe(
			"https://images.ctfassets.net/space/id/hash/photo.jpg?fm=avif&w=640",
		);
	});

	it.each([
		null,
		"",
		"//evil.example.com/x.png",
		"//images.ctfassets.net.evil.example.com/x.png",
		"//evil.example.com@images.ctfassets.net/x.png",
		"//images.ctfassets.net@evil.example.com/x.png",
		"//images.ctfassets.net:8080/x.png",
		"https://images.ctfassets.net/x.png",
		"/images.ctfassets.net/x.png",
		"//assets.ctfassets.net/x.pdf",
	])("rejects %s", (input) => {
		expect(toContentfulImageUrl(input)).toBeNull();
	});
});

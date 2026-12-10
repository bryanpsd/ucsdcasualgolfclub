import { describe, expect, it } from "vitest";
import type { TypeBannerProps } from "~types/contentful/TypeBanner";
import { selectBanner } from "../selectBanner";

const globalBanner = { name: "Global", global: true } as TypeBannerProps;
const pageBanner = {
	name: "Page",
	global: false,
	pages: ["/tournaments/2022/st-mark", "/tournaments/2022/st-mark/"],
} as TypeBannerProps;

describe("selectBanner", () => {
	it("shows the global banner on any page", () => {
		expect(selectBanner([globalBanner], "/about")).toBe(globalBanner);
	});

	it("prefers a page banner over the global banner", () => {
		expect(selectBanner([globalBanner, pageBanner], "/tournaments/2022/st-mark")).toBe(pageBanner);
	});

	it("hides the global banner on an excluded page", () => {
		const banner = { ...globalBanner, excludePages: ["/contact"] } as TypeBannerProps;
		expect(selectBanner([banner], "/contact")).toBeUndefined();
		expect(selectBanner([banner], "/about")).toBe(banner);
	});

	it("ignores trailing slashes when matching excluded pages", () => {
		const banner = { ...globalBanner, excludePages: ["/contact/"] } as TypeBannerProps;
		expect(selectBanner([banner], "/contact")).toBeUndefined();
		const banner2 = { ...globalBanner, excludePages: ["/contact"] } as TypeBannerProps;
		expect(selectBanner([banner2], "/contact/")).toBeUndefined();
	});

	it("falls back to the global banner when the page banner excludes the path", () => {
		const excluded = {
			...pageBanner,
			excludePages: ["/tournaments/2022/st-mark"],
		} as TypeBannerProps;
		expect(selectBanner([globalBanner, excluded], "/tournaments/2022/st-mark")).toBe(globalBanner);
	});
});

import type { TypeBannerProps } from "~types/contentful/TypeBanner";

// Treat "/foo" and "/foo/" as the same path
const normalizePath = (path: string) => {
	const trimmed = path.trim();
	return trimmed.length > 1 ? trimmed.replace(/\/+$/, "") : trimmed;
};

const matchesPath = (paths: string[] | undefined, currentPath: string) =>
	paths?.some((path) => normalizePath(path) === currentPath) ?? false;

/**
 * Picks the banner to show for the current path. Banners whose `excludePages`
 * include the path are skipped; a page-specific banner wins over a global one.
 */
export const selectBanner = (banners: TypeBannerProps[], currentPath: string) => {
	const path = normalizePath(currentPath);
	const eligible = banners.filter((item) => !matchesPath(item.excludePages, path));
	const pageBanner = eligible.find((item) => matchesPath(item.pages, path));
	const globalBanner = eligible.find((item) => item.global);
	return pageBanner || globalBanner;
};

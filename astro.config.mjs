import netlify from "@astrojs/netlify";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { defineConfig } from "astro/config";
import icon from "astro-icon";
import robotsTxt from "astro-robots-txt";
import svgr from "vite-plugin-svgr";
import viteTsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
	site: "https://ucsdcasualgolfclub.com",
	adapter: netlify(),
	output: "server",
	integrations: [react(), icon(), sitemap(), robotsTxt()],
	vite: {
		plugins: [viteTsconfigPaths(), vanillaExtractPlugin(), svgr()],
		resolve: {
			alias: {
				"~styles": "/src/styles",
				"~": "/src",
			},
		},
		optimizeDeps: {
			// Pre-bundle these to speed up dev
			include: [
				"react",
				"react-dom",
				"react-dom/client",
				"@radix-ui/react-navigation-menu",
				"@radix-ui/react-dialog",
				"@vanilla-extract/recipes",
			],
			exclude: ["@astrojs/react"],
			// Force Vite to optimize deps on server start, not on-demand
			force: false,
		},
		ssr: {
			noExternal: [
				"@vanilla-extract/css",
				"@vanilla-extract/recipes",
				// These ship ESM in a .js file without "type": "module", so Node in the
				// Netlify function loads them as CommonJS and named imports fail.
				// Bundling them lets Vite resolve the ESM build correctly.
				"@contentful/rich-text-react-renderer",
				"@contentful/rich-text-html-renderer",
			],
		},
		server: {
			// Warm up frequently used modules
			warmup: {
				clientFiles: [
					"./src/components/**/*.tsx",
					"./src/layouts/**/*.astro",
					"./src/pages/**/*.astro",
				],
			},
		},
	},
});

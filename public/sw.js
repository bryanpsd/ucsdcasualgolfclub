// Minimal service worker for Astro PWA
self.addEventListener("install", (_event) => {
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		Promise.all([
			// Disable navigation preload if it's enabled
			self.registration.navigationPreload
				? self.registration.navigationPreload.disable()
				: Promise.resolve(),
			self.clients.claim()
		])
	);
});

self.addEventListener("fetch", (event) => {
	// Don't intercept navigation requests (e.g., page loads, redirects to external URLs)
	if (event.request.mode === 'navigate') {
		return;
	}

	// Don't intercept cross-origin requests (Contentful images, Google Maps, etc.).
	// A fetch() made from the worker is governed by the CSP's connect-src rather
	// than img-src, so re-fetching these here gets them blocked (notably in Safari).
	if (new URL(event.request.url).origin !== self.location.origin) {
		return;
	}

	// For other requests, just pass through to network
	event.respondWith(fetch(event.request));
});

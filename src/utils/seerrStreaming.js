// Where a title streams, the way Seerr's own page works it out. The viewer's region wins, then
// the server's, then the US, and a blank setting counts as none.

const filled = (value) => (typeof value === 'string' ? value.trim() : '');

export const streamingRegion = (user, publicSettings) =>
	filled(user?.settings?.streamingRegion) || filled(publicSettings?.streamingRegion) || 'US';

// Age ratings are filed by the discovery country, which Seerr reads the same way.
export const discoverRegion = (user, publicSettings) =>
	filled(user?.settings?.discoverRegion) || filled(publicSettings?.discoverRegion) || 'US';

// The rating Seerr's own page shows: the country's first release that has one for a movie, its
// rating for a show, and otherwise the single US rating Silo sends.
export const parentalRating = (details, region) => {
	for (const entry of details?.releases?.results || []) {
		if (entry?.iso_3166_1 !== region) continue;
		for (const release of entry.release_dates || []) {
			const rating = filled(release?.certification);
			if (rating) return rating;
		}
	}
	for (const entry of details?.contentRatings?.results || []) {
		const rating = entry?.iso_3166_1 === region ? filled(entry.rating) : '';
		if (rating) return rating;
	}
	return filled(details?.contentRating) || null;
};

// Only the subscription services, in the order Seerr sends them.
export const streamingProviders = (details, region) =>
	details?.watchProviders?.find((entry) => entry.iso_3166_1 === region)?.flatrate || [];

// Seerr's subscription services plus the free ones Moonbase finds on TMDB (Seerr leaves those
// out), each once. `own` marks the household's services, as an admin set them in Moonbase, and
// those come first. `free` counts free services as the household's own too.
export const withOwnServices = (flatrate, free, ownedIds, freeCounts) => {
	const ids = new Set((flatrate || []).map((p) => p.id))
	const owned = new Set(ownedIds || [])
	const all = [
		...(flatrate || []).map((p) => ({ ...p, free: false })),
		...(free || []).filter((p) => !ids.has(p.id)).map((p) => ({ ...p, free: true })),
	].map((p) => ({ ...p, own: owned.has(p.id) || (p.free && freeCounts === true) }))
	return [...all.filter((p) => p.own), ...all.filter((p) => !p.own)]
}

// Moonbase's answer for a title's free offers, with ads or without, each service once.
export const freeOffers = (response) => {
	if (!response || response.success !== true) return []
	const seen = new Set()
	return [...(response.free || []), ...(response.ads || [])].filter((p) =>
		p && typeof p.id === 'number' && typeof p.name === 'string' && !seen.has(p.id) && seen.add(p.id))
}

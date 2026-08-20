/**
 * ────────────────────────────────────────────────────────────────────────────
 *  TEAM / FOUNDERS — single source of truth
 * ────────────────────────────────────────────────────────────────────────────
 *
 *  This file drives the public "Jamoa / Team" section (homepage `#team`) AND the
 *  dedicated `/about` page, plus the schema.org `Person` JSON-LD that Google's
 *  startup-verification crawler reads.
 *
 *  ⚠️  GOOGLE START-TIER VERIFICATION REQUIREMENTS — every founder MUST have:
 *      1. `name`     — full name, EXACTLY as it appears on their LinkedIn.
 *      2. `role`     — job title (e.g. "Co-founder & CEO").
 *      3. `linkedin` — a real, public LinkedIn profile URL.
 *      4. `photo`    — a real professional photo in `public/images/team/`.
 *      Additionally: each LinkedIn profile's *Experience* section must list
 *      "Edumon" (the startup name). Google cross-checks this — placeholder or
 *      inconsistent data will fail the review.
 *
 *  ➡️  TO GO LIVE: replace every `TODO` below with real values and drop the
 *      matching photo files into `public/images/team/`. Delete or duplicate
 *      entries as needed. `linkedin` MUST be a real URL — do not ship `#`.
 *
 *  Names/roles are locale-agnostic (proper nouns). Bios are i18n keys resolved
 *  via `t(bioKey)` so they translate across uz/ru/en (add the keys to the three
 *  translation.json files).
 */

export interface TeamMember {
	/** Stable slug — used as React key, photo filename, and JSON-LD @id fragment. */
	id: string;
	/** Full name, exactly as on LinkedIn. */
	name: string;
	/** Job title, e.g. "Co-founder & CEO". */
	role: string;
	/** Public LinkedIn profile URL. MUST be real for verification — never `#`. */
	linkedin: string;
	/** Path under /public. Drop a square (≥400×400) professional photo here. */
	photo: string;
	/** i18n key for a one-line bio (add to uz/ru/en translation.json). */
	bioKey: string;
	/** City, e.g. "Toshkent". Optional. */
	location?: string;
	/** `true` marks the person as a founder (drives the "Founder" badge + JSON-LD founder link). */
	founder?: boolean;
}

export const TEAM: TeamMember[] = [
	{
		id: 'furkat-teshaev',
		// Matches the LinkedIn vanity slug (furkat-teshaev). Confirm this is the
		// exact display name shown on the profile — Google matches on it.
		name: 'Furkat Teshaev',
		// TODO: confirm the exact title you use publicly (e.g. "Founder & CEO").
		role: 'Founder & CEO',
		linkedin: 'https://www.linkedin.com/in/furkat-teshaev-b16701199/',
		photo: '/images/team/furkat-teshaev.jpg',
		bioKey: 'team.bio.furqat',
		location: 'Toshkent',
		founder: true,
	},
	{
		id: 'dilshodbek-khodjakov',
		name: 'Dilshodbek Khodjakov',
		// TODO: confirm the exact title (e.g. "Co-founder & CTO" / "Co-founder & COO").
		role: 'Co-founder',
		linkedin: 'https://www.linkedin.com/in/dilshodbek-khodjakov/',
		photo: '/images/team/dilshodbek-khodjakov.jpg',
		bioKey: 'team.bio.dilshodbek',
		location: 'Toshkent',
		founder: true,
	},
	{
		id: 'umid-sultonov',
		name: 'Umid Sultonov',
		role: 'Technical Lead',
		linkedin: 'https://www.linkedin.com/in/umidsultonov/',
		photo: '/images/team/umid-sultonov.jpg',
		bioKey: 'team.bio.umid',
		location: 'Toshkent',
	},
	// ── Add each co-founder / key team member below. Duplicate a block above. ──
];

/** Company-level facts surfaced on the About page. Numbers are strings so copy stays flexible. */
export const COMPANY_FACTS = {
	/** Year the company / product started. */
	foundedYear: '2025',
	/** Headline stat: education centers using the product. */
	centers: '80+',
	/** Cities / regions served. */
	regions: '12+',
	city: 'Toshkent, Oʻzbekiston',
} as const;

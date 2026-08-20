import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from 'react';
import { KIDS } from '../data/fixtures';
import type { DebtStatus, Kid, Lang } from '../data/types';
import {
	type ParentChild,
	type ParentChildBranch,
	type ParentInfo,
	useParentStore,
} from './use-parent-store';

export const ALL_KIDS_ID = '__all__';

export type Theme = 'dark' | 'light';

// Re-export the canonical Zustand-store types so existing
// `import { ParentInfo } from '../store/app-store'` usages stay working.
export type { ParentChild, ParentChildBranch, ParentInfo };

interface AppState {
	activeKidId: string;
	setActiveKidId: (id: string) => void;
	activeKid: Kid;
	visibleKids: Kid[];
	kids: Kid[];
	isAllChildren: boolean;
	debtState: 'paid' | 'debt' | 'discount';
	theme: Theme;
	setTheme: (t: Theme) => void;
	toggleTheme: () => void;
	parentInfo: ParentInfo | null;
	setParentInfo: (info: ParentInfo | null) => void;
}

const AppCtx = createContext<AppState | null>(null);

const THEME_KEY = 'esm-parent:theme';

const AVATAR_PALETTE = [
	'linear-gradient(135deg, hsl(174 60% 45%), hsl(195 65% 50%))',
	'linear-gradient(135deg, hsl(330 65% 60%), hsl(280 55% 55%))',
	'linear-gradient(135deg, hsl(34 90% 55%), hsl(20 85% 55%))',
	'linear-gradient(135deg, hsl(212 70% 50%), hsl(220 65% 55%))',
	'linear-gradient(135deg, hsl(141 70% 45%), hsl(168 60% 50%))',
] as const;

// Fallback Kid returned when both real children AND the KIDS fixture are
// empty. Pages should read `kids.length === 0` to render an empty state;
// this exists only so reads of `activeKid.<field>` don't throw in the
// pre-empty-state render frame.
const PLACEHOLDER_KID: Kid = {
	id: '__placeholder__',
	firstName: '',
	fullName: '',
	initials: '',
	age: 0,
	avatarBg: AVATAR_PALETTE[0],
	course: '—',
	courseShort: '—',
	level: '—',
	teacher: { name: '—', subject: '—', initials: '—', color: 'hsl(220 10% 50%)' },
	branch: '—',
	group: '—',
	schedule: '—',
	mode: 'OFFLINE',
	room: '—',
	balance: 0,
	debt: 0,
	status: 'NO_DEBT',
	nextLesson: { date: '', time: '', topic: '', minutesAway: null },
	todayStatus: 'NONE',
	weekAttendance: [],
	monthAttendance: {
		rate: 0,
		present: 0,
		late: 0,
		absent: 0,
		total: 0,
		deltaPct: 0,
	},
	scores: {
		homework: 0,
		practice: 0,
		activeness: 0,
		deltaHw: 0,
		deltaPr: 0,
		deltaAc: 0,
	},
	coins: 0,
};

function hashStr(s: string): number {
	let h = 0;
	for (let i = 0; i < s.length; i++) {
		h = ((h << 5) - h + s.charCodeAt(i)) | 0;
	}
	return Math.abs(h);
}

function ageFromBirthDay(iso: string | null): number {
	if (!iso) return 0;
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return 0;
	const now = new Date();
	let age = now.getFullYear() - d.getFullYear();
	const m = now.getMonth() - d.getMonth();
	if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
	return age;
}

function initialsFromNames(first: string, last: string): string {
	const f = first?.trim()?.[0] ?? '';
	const l = last?.trim()?.[0] ?? '';
	return (f + l).toUpperCase() || '·';
}

function debtStatusFrom(financial_status: string[]): DebtStatus {
	if (financial_status.includes('WITH_DEBT')) return 'WITH_DEBT';
	if (financial_status.includes('WITH_DISCOUNT')) return 'WITH_DISCOUNT';
	return 'NO_DEBT';
}

// Adapts the rich Student-row shape from /auth/info into the local `Kid`
// shape the dashboard pages consume. Fields the user-microservice can't
// supply yet (course, group, schedule, attendance, scores, IELTS) are
// rendered as visual placeholders — Phase 2.x will hydrate them per-child
// from the general/course microservices.
function mapChildToKid(child: ParentChild): Kid {
	return {
		id: child.id,
		firstName: child.first_name,
		fullName: `${child.first_name} ${child.last_name}`.trim(),
		initials: initialsFromNames(child.first_name, child.last_name),
		age: ageFromBirthDay(child.birth_day),
		avatarBg: AVATAR_PALETTE[hashStr(child.id) % AVATAR_PALETTE.length],
		course: '—',
		courseShort: '—',
		level: '—',
		teacher: {
			name: '—',
			subject: '—',
			initials: '—',
			color: 'hsl(220 10% 50%)',
		},
		branch: child.branch.name,
		group: '—',
		schedule: '—',
		mode: 'OFFLINE',
		room: '—',
		balance: child.balance,
		debt: child.balance < 0 ? Math.abs(child.balance) : 0,
		status: debtStatusFrom(child.financial_status),
		nextLesson: { date: '—', time: '—', topic: '—', minutesAway: null },
		todayStatus: 'NONE',
		weekAttendance: ['NONE', 'NONE', 'NONE', 'NONE', 'NONE', 'NONE', 'NONE'],
		monthAttendance: {
			rate: 0,
			present: 0,
			late: 0,
			absent: 0,
			total: 0,
			deltaPct: 0,
		},
		scores: {
			homework: 0,
			practice: 0,
			activeness: 0,
			deltaHw: 0,
			deltaPr: 0,
			deltaAc: 0,
		},
		coins: child.coins,
	};
}

export function AppProvider({ children }: { children: ReactNode }) {
	// Source of truth for `parentInfo` + `activeKidId` lives in the Zustand
	// store (persisted to localStorage via the persist middleware). The
	// Context still serves derived state (`kids`, `activeKid`, `debtState`)
	// and owns the UI-only `theme`. New code can `useParentStore(...)`
	// directly without going through Context.
	const parentInfo = useParentStore((s) => s.parentInfo);
	const setParentInfo = useParentStore((s) => s.setParentInfo);
	const activeKidId = useParentStore((s) => s.activeKidId);
	const setActiveKidId = useParentStore((s) => s.setActiveKidId);

	const [theme, setThemeState] = useState<Theme>(() => {
		if (typeof window === 'undefined') return 'dark';
		// Dark-first by design. We don't auto-match the Telegram client's
		// colorScheme — landing in light mode looks pale against the
		// neon-glass design language, so dark is the canonical default.
		// The user's explicit toggle persists in localStorage.
		const stored = window.localStorage.getItem(THEME_KEY) as Theme | null;
		return stored ?? 'dark';
	});

	useEffect(() => {
		window.localStorage.setItem(THEME_KEY, theme);
		const root = document.documentElement;
		root.classList.remove('light', 'dark');
		root.classList.add(theme);
	}, [theme]);

	const setTheme = useCallback((t: Theme) => setThemeState(t), []);
	const toggleTheme = useCallback(
		() => setThemeState((t) => (t === 'dark' ? 'light' : 'dark')),
		[],
	);

	const value = useMemo<AppState>(() => {
		// Prefer real children from /auth/info; fall back to the fixture so the
		// page still renders during dev (e.g. before the user has any kids
		// attached, or when running the UI without a backend).
		const realKids = parentInfo?.children?.map(mapChildToKid) ?? [];
		const kids: Kid[] = realKids.length > 0 ? realKids : KIDS;

		const isAllChildren = activeKidId === ALL_KIDS_ID;
		// activeKidId is persisted in localStorage and may point at a stale
		// fixture id (e.g. "akmal") after a login switches to real data.
		// Sentinel `PLACEHOLDER_KID` is used when both `realKids` AND `KIDS`
		// are empty so the rest of the dashboard doesn't crash on .status /
		// .firstName reads. Pages that need to gate render on "no children"
		// should check `kids.length === 0` instead.
		const activeKid: Kid =
			kids.find((k) => k.id === activeKidId) ?? kids[0] ?? PLACEHOLDER_KID;
		const visibleKids = isAllChildren ? kids : [activeKid];
		const debtState: 'paid' | 'debt' | 'discount' =
			activeKid.status === 'WITH_DEBT'
				? 'debt'
				: activeKid.status === 'WITH_DISCOUNT'
					? 'discount'
					: 'paid';
		return {
			activeKidId,
			setActiveKidId,
			activeKid,
			visibleKids,
			kids,
			isAllChildren,
			debtState,
			theme,
			setTheme,
			toggleTheme,
			parentInfo,
			setParentInfo,
		};
	}, [
		activeKidId,
		setActiveKidId,
		theme,
		setTheme,
		toggleTheme,
		parentInfo,
		setParentInfo,
	]);

	return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): AppState {
	const v = useContext(AppCtx);
	if (!v) throw new Error('useApp must be used inside AppProvider');
	return v;
}

export function formatUZS(n: number): string {
	const abs = Math.abs(n);
	const formatted = abs.toLocaleString('ru-RU').replace(/ /g, ' ');
	return n < 0 ? `−${formatted}` : formatted;
}

export const LANGS: { id: Lang; label: string; native: string }[] = [
	{ id: 'uz', label: 'UZ', native: "O'zbek" },
	{ id: 'ru', label: 'RU', native: 'Русский' },
	{ id: 'en', label: 'EN', native: 'English' },
];

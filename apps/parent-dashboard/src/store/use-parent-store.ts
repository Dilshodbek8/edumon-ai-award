import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

// Shape returned by GET /api/auth/info?user_type=PARENT — see backend
// libs/shared/src/types/auth/index.ts (ExtendedUserInfo + ParentChildSummary +
// ParentProfileSummary). Kept narrow here; widen as more fields are consumed.
export interface ParentChildBranch {
	id: string;
	name: string;
	org_id: string;
}

export interface ParentChild {
	id: string;
	first_name: string;
	last_name: string;
	photo: string | null;
	branch_id: string;
	branch: ParentChildBranch;
	birth_day: string | null;
	gender: number | null;
	phone_number: string | null;
	is_active: boolean;
	balance: number;
	coins: number;
	financial_status: string[];
	status: string[];
}

export interface ParentInfo {
	id: string;
	phone_number: string;
	first_name?: string | null;
	last_name?: string | null;
	photo?: unknown;
	// User.telegram_chat_id / telegram_phone_number. Truthy chat_id =
	// Telegram bound. Set after a successful /api/auth/verify-telegram-verification.
	telegram_chat_id?: string | null;
	telegram_phone_number?: string | null;
	// True when the parent still has the initial phone-as-password.
	// Set by /auth/info PARENT branch from any matching UserRoles row.
	// Optimistically flipped to false on a successful change-password.
	is_default_password?: boolean;
	children?: ParentChild[];
	parent_profiles?: Array<{
		// Parent row id — required by the Telegram binding flow to scope
		// the verification record to a specific parent profile.
		id?: string;
		branch_id: string;
		branch_name: string;
		org_id: string;
		org_name: string;
		first_name: string;
		last_name: string;
		email: string | null;
		type: 'MOTHER' | 'FATHER' | 'OTHER';
	}>;
}

interface ParentStoreState {
	parentInfo: ParentInfo | null;
	activeKidId: string;
	setParentInfo: (info: ParentInfo | null) => void;
	setActiveKidId: (id: string) => void;
	// Overlays just the `children` slice of `parentInfo`. Used by the
	// uncached `/auth/parent/children` fetch so balance/coins/status
	// updates land in the store without re-bootstrapping the full
	// parent profile from the 60-min-cached `/auth/info`.
	setParentChildren: (children: ParentChild[]) => void;
}

const STORE_KEY = 'esm-parent:store';

export const useParentStore = create<ParentStoreState>()(
	persist(
		(set) => ({
			parentInfo: null,
			activeKidId: '',
			setParentInfo: (info) => set({ parentInfo: info }),
			setActiveKidId: (id) => set({ activeKidId: id }),
			setParentChildren: (children) =>
				set((state) =>
					state.parentInfo
						? { parentInfo: { ...state.parentInfo, children } }
						: state,
				),
		}),
		{
			name: STORE_KEY,
			storage: createJSONStorage(() => localStorage),
			partialize: (state) => ({
				parentInfo: state.parentInfo,
				activeKidId: state.activeKidId,
			}),
		},
	),
);

export type StudentStoreType = {
	id: string;
	phone_number: string;
	first_name: string;
	last_name: string;
	active_branch_id: string;
	active_org_id: string;
	photo: {
		id: string;
		url: string;
		size: number;
		type: string;
	};
	created_at: string;
	updated_at: string;
	isBusinessOwner: boolean;
	email: string;
	birth_day: string;
	student_id: string;
	coins: number;
	balance: number;
	education_centers: TEducationCenter[];
	user_permissions: string[];
	user_role: null;
	branches: string[];
	today: Date;
	telegram_chat_id?: string;
	// True when the student still has the initial phone-as-password.
	// Surfaced from the STUDENT branch of /auth/info. Optimistically
	// flipped to false on a successful change-password.
	is_default_password?: boolean;
};

type TEducationCenter = {
	branch: {
		name: string;
		id: string;
		org_id: string;
		organization: {
			name: string;
			subscription: Array<{
				status: string;
			}>;
		};
	};
};

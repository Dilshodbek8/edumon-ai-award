import type { LocalizedName } from '../base-name/localized-name';

export type CountryType = LocalizedName & {
	id: number;
	created_at: string;
	updated_at: string;
};

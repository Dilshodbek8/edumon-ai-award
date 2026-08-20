import type { LocalizedName } from '../base-name/localized-name';

export type GroupPaymentType = LocalizedName & {
	id: number;
	description_uz?: string;
	description_ru?: string;
	description_en?: string;
	type: string;
};

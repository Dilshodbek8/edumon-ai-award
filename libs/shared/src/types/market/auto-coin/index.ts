import type { AutoCoinTypeEnum } from '../../../generated/query-hooks-esm';

export type TAutoCoin = {
	id: string;
	is_fixed: boolean;
	auto_coin_type_id: string;
	max: number;
	min?: number;
	created_at: string;
	updated_at: string;
	branches: string[];
	auto_coin_type: {
		id: string;
		name_uz: string;
		name_ru: string;
		name_en: string;
		type: AutoCoinTypeEnum;
		description_uz: string;
		description_ru: string;
		description_en: string;
	};
};

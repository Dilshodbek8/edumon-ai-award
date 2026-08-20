import type { CurrencyEnums } from '@esm-front/shared/enum';

export type CurrencyEntity = {
	currency_code: CurrencyEnums;
	currency_name_uz: string;
	currency_name_ru: string;
	currency_name_en: string;
	minimal_currency_pair_name_uz: string;
	minimal_currency_pair_name_ru: string;
	minimal_currency_pair_name_en: string;
	conversion_rate: number;
	created_at: string;
	updated_at: string;
};

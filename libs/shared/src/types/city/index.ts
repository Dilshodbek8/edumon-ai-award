import type { LocalizedName } from '../base-name/localized-name';
import type { CountryType } from '../country';

export type CityType = LocalizedName & {
	id: number;
	country_id: number;
	country: CountryType;
};

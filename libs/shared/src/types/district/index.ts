import type { LocalizedName } from '../base-name/localized-name';
import type { CityType } from '../city';

export type DistrictType = LocalizedName & {
	id: string;
	city_id: string;
	city: CityType;
	created_at?: string;
	updated_at?: string;
};

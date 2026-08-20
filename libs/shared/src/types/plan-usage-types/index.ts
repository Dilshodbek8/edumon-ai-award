import type { UsageType } from '@esm-front/shared';
import type { LocalizedDescription } from '../base-name/localized-name';

type TPlanUsageTypeBase = LocalizedDescription & {
	id: string;
	measurement_unit_uz?: string;
	measurement_unit_ru?: string;
	measurement_unit_en?: string;
	usage_type?: UsageType;
	is_renewable?: boolean;
};

export type TPlanUsageType = Partial<TPlanUsageTypeBase>;

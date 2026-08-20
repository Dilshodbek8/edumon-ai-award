import type { PlanFeatureEnum } from '@esm-front/shared';
import type {
	LocalizedDescription,
	LocalizedName,
} from '../base-name/localized-name';

export type TPlanFeatures = LocalizedName &
	LocalizedDescription & {
		id: string;
		type?: PlanFeatureEnum;
		created_at: string;
		updated_at: string;
	};

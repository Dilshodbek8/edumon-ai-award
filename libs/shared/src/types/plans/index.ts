import type { BillingInterval } from '../../generated/query-hooks-esm';
import type { ExtendedBillingInterval } from '@esm-front/shared/enum';
import type { TPlanFeatures } from '../plan-features';
import type { TPlanUsageType } from '../plan-usage-types';

export type TPlanPrice = {
	id: string;
	plan_id: string;
	amount: number;
	currency_id: string;
	interval: BillingInterval | ExtendedBillingInterval;
	interval_count?: number;
	created_at: string;
	updated_at: string;
};

type TPlanLimits = {
	id: string;
	plan_id: string;
	limit: number;
	plan_usage_type_id: string;
	created_at: string;
	updated_at: string;
	plan_usage_type: TPlanUsageType;
};

export type TPlanType = {
	id: string;
	name: string;
	description: string;
	created_at: string;
	updated_at: string;
	plan_features: TPlanFeatures[];
	plan_prices: TPlanPrice[];
	plan_limits: TPlanLimits[];
	isPublic: boolean;
	isPopular: boolean;
};

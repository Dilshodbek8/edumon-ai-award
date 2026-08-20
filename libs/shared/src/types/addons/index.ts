import type { BillingInterval } from '../../generated/query-hooks-esm';
import type { TPlanUsageType } from '../plan-usage-types';

export type TAddOnsDto = {
	id: string;
	name_uz: string;
	name_ru: string;
	name_en: string;
	price: number;
	quantity: number;
	is_recurring: boolean;
	created_at: string;
	updated_at: string;
	billing_interval: BillingInterval;
	credits_per_period: number;
	usage_type_id: string;
	usage_type: TPlanUsageType;
	description_uz: string;
	description_ru: string;
	description_en: string;
	currency_id: string;
};

export type TSubscriptionAddOnStatus = 'ACTIVE' | 'USED_UP' | 'EXPIRED';

/**
 * Shape returned by GET /subscription/addons/purchased — a SubscriptionAddOn
 * row (the org's owned credits) with the catalog AddOn nested under `addOn`.
 * Note: `id` here is the SubscriptionAddOn id, NOT the AddOn id (`addon_id`).
 */
export type TPurchasedAddOnDto = {
	id: string;
	subscription_id: string;
	addon_id: string;
	used_amount: number | null;
	remaining_amount: number | null;
	status: TSubscriptionAddOnStatus;
	billing_cycle_start: string | null;
	billing_cycle_end: string | null;
	next_billing_date: string | null;
	created_at: string;
	updated_at: string;
	addOn: TAddOnsDto;
};

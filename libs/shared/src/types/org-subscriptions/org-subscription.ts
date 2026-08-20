import type { OrgSubsStatus } from '@esm-front/shared/enum';
import type { TPlanPrice, TPlanType } from '../plans';
import type { OrgSubsUsageType } from './subs-usage';

export type OrgSubscriptionType = {
	created_at: string;
	plan_id: string;
	end_date: string;
	id: string;
	start_date: string;
	status: OrgSubsStatus;
	plan_price_id: string;
	startDate: string;
	endDate: string | null;
	organization_id: string;
	updated_at: string;
	subscription_usage: OrgSubsUsageType[];
	plan: TPlanType;
	plan_price: TPlanPrice;
};

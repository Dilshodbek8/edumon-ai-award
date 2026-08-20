import type { TransactionsTypeEnum } from '@esm-front/shared/enum';
import type { LocalizedName } from '../base-name/localized-name';

export type TransactionsCategory = LocalizedName & {
	id: number;
	type: TransactionsTypeEnum;
};

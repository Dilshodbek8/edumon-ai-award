import type { TransactionTypesCreator } from '@esm-front/shared/enum';
import type { LocalizedName } from '../base-name/localized-name';

export type PaymentMethodType = LocalizedName & {
	branches: string[];
	creator_type: TransactionTypesCreator;
	id: number;
};

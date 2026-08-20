import type { AutoCoinTypeEnum } from '../../generated/query-hooks-esm';
import type {
	LocalizedDescription,
	LocalizedName,
} from '../base-name/localized-name';

export type AutoCoinTypeType = LocalizedName &
	LocalizedDescription & {
		id: string;
		type: AutoCoinTypeEnum;
	};

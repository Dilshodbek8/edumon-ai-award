import { DataTable, type ExtendedColumnDef } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TAutoCoin } from '@esm-front/shared/types';
import type { FC } from 'react';
import { MobileAutoCoinCard } from './mobile-auto-coin-card';

interface Props {
	readonly isLoading: boolean;
	readonly data: TAutoCoin[];
	readonly columns: ExtendedColumnDef<TAutoCoin, string[]>[];
	readonly setActions: SetPageActions;
}

export const AutoCoinTable: FC<Props> = ({
	columns,
	isLoading,
	data,
	setActions,
}) => {
	return (
		<DataTable
			responsiveComponent={
				<MobileAutoCoinCard data={data} setActions={setActions} />
			}
			data={data || []}
			isLoading={isLoading}
			columns={columns}
		/>
	);
};

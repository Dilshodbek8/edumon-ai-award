import { Button, DataTable } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import { KanbanSquareDashed } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MobileDiscountCard } from '../mobile-discount-card';
import { groupDiscountColumns } from './group-discount-columns';

type Props = {
	readonly setActions: SetPageActions;
	readonly data: TStudentDiscountResult[];
	readonly isLoading: boolean;
};

export function GroupDiscountTable({ setActions, data, isLoading }: Props) {
	const { t } = useTranslation();
	const { columns } = groupDiscountColumns({ setActions });

	return (
		<DataTable
			empty={{
				title: t("Siz hali hech qanday malumot qo'shmagansiz"),
				subtitle: t("Hech qanday ma'lumot qo'shilmagan"),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<KanbanSquareDashed className="h-6 w-6" />
					</Button>
				),
			}}
			responsiveComponent={
				<MobileDiscountCard data={data} setActions={setActions} />
			}
			columns={columns}
			data={data}
			isLoading={isLoading}
		/>
	);
}

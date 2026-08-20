import { Button, DataTable } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { LeadSourceType } from '@esm-front/shared/types';
import { KanbanSquareDashed } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LeadSourceColumns } from './lead-source-columns';
import { MobileLeadSource } from './mobile-lead-source';

type leadSourceProps = {
	setActions: SetPageActions;
	data: LeadSourceType[];
	isLoading: boolean;
};

export function LeadSourceTable({
	setActions,
	data,
	isLoading,
}: leadSourceProps) {
	const { columns } = LeadSourceColumns({ setActions });
	const { t } = useTranslation();
	return (
		<DataTable
			empty={{
				subtitle: t("Mijoz manbalar ro'yhati mavjud emas"),
				title: t("Siz hali hech qanday manba qo'shmagansiz"),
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
				<MobileLeadSource data={data} setActions={setActions} />
			}
			columns={columns}
			data={data}
			isLoading={isLoading}
		/>
	);
}

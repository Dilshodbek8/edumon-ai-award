import { Button, DataTable } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { LeadCommentType } from '@esm-front/shared/types';
import { KanbanSquareDashed } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import leadCommentDataTableColumns from './entity-comments-data-table-columns';
import MobileLeadCommentsDataTable from './entity-data-table-mobile';

type Props = {
	readonly setActions: SetPageActions;
	readonly data: Array<LeadCommentType>;
	readonly isLoading: boolean;
};

export default function LeadCommentDataTable({
	setActions,
	data,
	isLoading,
}: Props) {
	const { t } = useTranslation();

	const columns = leadCommentDataTableColumns({ setActions });

	return (
		<DataTable
			empty={{
				subtitle: t('Siz hali hech qanday fikr bildirmadingiz'),
				title: t('Mijoz eslatmalari topilmadi'),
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
			columns={columns}
			data={data}
			responsiveComponent={
				<MobileLeadCommentsDataTable
					comments={data || []}
					setActions={setActions}
				/>
			}
			isLoading={isLoading}
		/>
	);
}

import { Button, DataTable } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { GroupNotesType } from '@esm-front/shared/types';
import { KanbanSquareDashed } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MobileGroupNotes } from '../mobile-group-notes';
import { GroupNotesColumns } from './group-notes-cols';

type Props = {
	readonly setActions: SetPageActions;
	readonly data: GroupNotesType[];
	readonly isLoading: boolean;
};

export function GroupNotesTable({ setActions, data, isLoading }: Props) {
	const { columns } = GroupNotesColumns({ setActions });
	const { t } = useTranslation();
	return (
		<DataTable
			empty={{
				title: t("Siz hali hech qanday malumot qo'shmagansiz"),
				subtitle: t("hech qanday ma'lumot qo'shilmagan!"),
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
				<MobileGroupNotes setActions={setActions} data={data} />
			}
			isLoading={isLoading}
		/>
	);
}

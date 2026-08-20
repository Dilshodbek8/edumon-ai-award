import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { StudentNotesType } from '@esm-front/shared/types';
import { PenIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { NotesMobileResponsiveCard } from '../notes-mobile-card';

interface StudentNotesTableProps {
	columns: ExtendedColumnDef<StudentNotesType, string[]>[];
	isLoading: boolean;
	data: StudentNotesType[];
	setActions: SetPageActions;
}

export const StudentNotesTable: FC<StudentNotesTableProps> = ({
	columns,
	isLoading,
	data,
	setActions,
}) => {
	const { t } = useTranslation();
	return (
		<DataTable
			columns={columns}
			empty={{
				title: t("Izohlar ro'yhati mavjud emas"),
				subtitle: t('Siz hali hech qanday student note qoʻshmagansiz'),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<PenIcon />
					</Button>
				),
			}}
			responsiveComponent={
				<NotesMobileResponsiveCard data={data || []} setActions={setActions} />
			}
			isLoading={isLoading}
			data={data || []}
		/>
	);
};

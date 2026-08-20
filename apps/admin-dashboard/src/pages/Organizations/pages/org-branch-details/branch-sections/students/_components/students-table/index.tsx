import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { StudentType } from '@esm-front/shared/types';
import { GraduationCap } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileStudentCard } from './mobile-student-view';

interface StudentTableProps {
	columns: ExtendedColumnDef<Partial<StudentType>, string>[];
	isLoading: boolean;
	data: StudentType[];
}
export const StudentTable: FC<StudentTableProps> = ({
	columns,
	isLoading,
	data,
}) => {
	const { t } = useTranslation();
	return (
		<DataTable
			columns={columns}
			empty={{
				title: t("Talabalar ro'yhati mavjud emas"),
				subtitle: t('Bu filialga hali tabala qo`shilmagan'),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<GraduationCap className="h-6 w-6" />
					</Button>
				),
			}}
			isLoading={isLoading}
			data={data}
			responsiveComponent={<MobileStudentCard students={data || []} />}
		/>
	);
};

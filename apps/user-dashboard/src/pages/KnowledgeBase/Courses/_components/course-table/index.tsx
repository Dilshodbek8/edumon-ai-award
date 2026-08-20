import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TCourse } from '@esm-front/shared/types';
import { BookOpen } from 'lucide-react';
import type { Dispatch, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { CourseResponsiveCard } from '../responsive-card';

interface Props {
	columns: ExtendedColumnDef<TCourse, string[]>[];
	data?: TCourse[];
	isLoading?: boolean;
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export function CourseTable({ columns, isLoading, data, setOpen }: Props) {
	const navigate = useNavigate();
	const { t } = useTranslation();

	return (
		<DataTable
			columns={columns}
			isLoading={isLoading}
			empty={{
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<BookOpen className="h-6 w-6" />
					</Button>
				),
				title: t("Kurslar ro'yhati mavjud emas"),
				subtitle: t("Siz hali hech qanday kurs qo'shmadingiz"),
			}}
			data={data ? data : []}
			responsiveComponent={
				<CourseResponsiveCard setOpen={setOpen} courses={data!} />
			}
			onRowClick={(row) => {
				navigate(`/learning-hub/courses/${row.id}`);
			}}
		/>
	);
}

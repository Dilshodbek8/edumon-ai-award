import { Button, DataTable } from '@esm-front/shared-ui';
import type { ResultUseQuerySyllabusThemeType } from '@esm-front/shared/types';
import { BookOpenText } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useHandleUpdateSyllabusTheme } from '../../hooks/useHandleUpdateSyllabusTheme';
import { SyllabusMobileCard } from './syllabus-mobile-card';
import { SyllabusThemeTableColumns } from './syllabus-theme-table-columns';

interface Props {
	readonly data: ResultUseQuerySyllabusThemeType;
	readonly isLoading: boolean;
	readonly courseId?: string;
}

export const SyllabusThemeDataTable: FC<Props> = ({
	data,
	isLoading,
	courseId,
}) => {
	const { t } = useTranslation();
	const { columns } = SyllabusThemeTableColumns(courseId);

	const { handleUpdateSyllabusTheme } = useHandleUpdateSyllabusTheme(courseId);
	return (
		<DataTable
			columns={columns}
			data={data ? data?.data : []}
			isLoading={isLoading}
			empty={{
				title: t("Mavzular ro'yxati mavjud emas"),
				subtitle: t('Siz hali hech qanday mavzu qushmagansiz'),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<BookOpenText className="h-6 w-6" />
					</Button>
				),
			}}
			onRowClick={(row) => handleUpdateSyllabusTheme(row?.id)}
			responsiveComponent={
				<SyllabusMobileCard syllabusThemes={data?.data} courseId={courseId} />
			}
		/>
	);
};

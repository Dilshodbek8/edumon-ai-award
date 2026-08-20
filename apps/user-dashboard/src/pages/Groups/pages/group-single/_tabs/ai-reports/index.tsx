import { useStudentAndGroupControllerGetGroupStudents } from '@esm-front/shared';
import { DataTable } from '@esm-front/shared-ui';
import type { GroupStudent } from '@esm-front/shared/types';
import { BrainCircuitIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import aiReportDataTableColumns from './components/ai-report-data-table-cols';
import AiReportsMobile from './components/ai-reports-data-table-mobile';

const AiReports = () => {
	const { id } = useParams();
	const { t } = useTranslation();
	const queryOptions = {
		group_id: id!,
	};

	const { data: students, isLoading } =
		useStudentAndGroupControllerGetGroupStudents<Array<GroupStudent>>(
			queryOptions,
			{
				query: {
					enabled: !!queryOptions?.group_id,
					queryKey: ['/student-group/students', queryOptions],
				},
			},
		);

	const columns = aiReportDataTableColumns();
	const studentCount = students?.length ?? 0;

	return (
		<div className="flex flex-col gap-4">
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border/60 bg-card px-5 py-4 shadow-sm md:flex-nowrap">
				<div className="flex items-center gap-3">
					<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary shadow-md shadow-primary/30">
						<BrainCircuitIcon className="h-5 w-5 text-primary-foreground" />
					</div>
					<div>
						<h1 className="text-lg font-semibold tracking-tight md:text-xl">
							{t('AI hisobotlar')}
						</h1>
						<p className="text-xs text-muted-foreground" aria-live="polite">
							{studentCount > 0 ? `${studentCount} ${t('talaba')}` : t('Mavjud emas')}
						</p>
					</div>
				</div>
			</header>
			<div className="overflow-hidden rounded-2xl border border-border/60 bg-card shadow-sm">
				<DataTable
					columns={columns}
					data={students || []}
					responsiveComponent={<AiReportsMobile groupStudents={students || []} />}
					isLoading={isLoading}
					empty={{
						title: t("Bu joyda sizning talabalar ro'yxatingiz bo'ladi"),
						subtitle: t("Yangi talaba qo'shing!"),
					}}
				/>
			</div>
		</div>
	);
};

export default AiReports;

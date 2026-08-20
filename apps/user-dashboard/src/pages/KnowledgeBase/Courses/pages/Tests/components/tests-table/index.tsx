import { Button, DataTable } from '@esm-front/shared-ui';
import { SquareLibrary } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { MobileTests } from '../mobile-tests';
import { TestsColumn, type TestsTableRow } from './tests-table-columns';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';

type TestsProps = {
	data: TestsTableRow[];
	isLoading: boolean;
	onRefetch?: () => void;
};

export function TestsTable(props: TestsProps) {
	const { data, isLoading, onRefetch } = props;
	const { columns, linkDialog } = TestsColumn({ onRefetch });
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { course } = useSingleCourseStore();

	return (
		<>
			<DataTable
				empty={{
					title: t("Testlar ro'yhati mavjud emas"),
					subtitle: t('Siz hali hech qanday test qoʻshmagansiz'),
					icon: (
						<Button
							variant="outline"
							size="icon"
							className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
						>
							<SquareLibrary className="h-6 w-6" />
						</Button>
					),
				}}
				onRowClick={(row) =>
					navigate(
						`/learning-hub/tests/create?testId=${row?.id}${course?.id ? `&course_id=${course.id}` : ''}`,
					)
				}
				columns={columns}
				responsiveComponent={
					<MobileTests data={data || []} onRefetch={onRefetch} />
				}
				data={data || []}
				isLoading={isLoading}
			/>
			{linkDialog}
		</>
	);
}

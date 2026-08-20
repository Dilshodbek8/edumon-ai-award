import { Button, DataTable } from '@esm-front/shared-ui';
import { SquareLibrary } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { TestsColumn, type TestsTableRow } from './tests-table-columns';

type Props = {
	data: TestsTableRow[];
	isLoading: boolean;
};

export function TestsTable({ data, isLoading }: Props) {
	const { columns } = TestsColumn();
	const { t } = useTranslation();
	const navigate = useNavigate();

	return (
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
			onRowClick={(row: TestsTableRow) =>
				navigate(`/tests/create?testId=${row?.id}`)
			}
			columns={columns}
			data={data || []}
			isLoading={isLoading}
		/>
	);
}

import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TRequest } from '@esm-front/shared/types';
import { HistoryIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileRequests } from '../mobile-requests';

interface RequestsTableProps {
	isLoading: boolean;
	columns: ExtendedColumnDef<TRequest, string[]>[];
	data: TRequest[];
}

export const RequestsTable: FC<RequestsTableProps> = ({
	columns,
	isLoading,
	data,
}) => {
	const { t } = useTranslation();
	return (
		<DataTable
			isLoading={isLoading}
			empty={{
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<HistoryIcon className="h-6 w-6" />
					</Button>
				),
				title: t("So'rovlar mavjud emas"),
				subtitle: t("Sizda hali hech qanday so'rovlar yo'q"),
			}}
			data={data || []}
			responsiveComponent={<MobileRequests requests={data} />}
			columns={columns}
		/>
	);
};

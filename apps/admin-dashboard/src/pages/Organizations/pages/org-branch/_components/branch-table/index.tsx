import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { Landmark } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { MobileBranches } from '../mobile-branches';

interface BranchTableProps {
	isLoading: boolean;
	columns: ExtendedColumnDef<TBranch, string>[];
	data: TBranch[];
}

export const BranchTable: FC<BranchTableProps> = ({
	columns,
	isLoading,
	data,
}) => {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const params = useParams<{ id: string }>();

	return (
		<DataTable
			isLoading={isLoading}
			columns={columns}
			onRowClick={(row) =>
				navigate(`/organizations/${params.id}/branch/${row?.id}`)
			}
			empty={{
				title: t("Filiallar ro'yhati mavjud emas"),
				icon: (
					<Button
						variant="outline"
						size="icon"
						className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
					>
						<Landmark className="h-6 w-6" />
					</Button>
				),
				subtitle: t('Siz hali hech qanday branch qoʻshmagansiz'),
			}}
			responsiveComponent={<MobileBranches data={data} />}
			data={data ? data : []}
		/>
	);
};

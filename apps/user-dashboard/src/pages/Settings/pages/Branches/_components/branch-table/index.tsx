import {
	Button,
	DataTable,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type { TBranch } from '@esm-front/shared/types';
import { Landmark } from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { MobileBranches } from '../mobile-branches';

interface BranchTableProps {
	isLoading: boolean;
	columns: ExtendedColumnDef<TBranch, string>[];
	setOpen: Dispatch<SetStateAction<boolean>>;
	data: TBranch[];
}

export const BranchTable: FC<BranchTableProps> = ({
	columns,
	isLoading,
	data,
	setOpen,
}) => {
	const { t } = useTranslation();
	return (
		<DataTable
			isLoading={isLoading}
			columns={columns}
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
			responsiveComponent={<MobileBranches data={data || []} setOpen={setOpen} />}
			data={data ? data : []}
		/>
	);
};

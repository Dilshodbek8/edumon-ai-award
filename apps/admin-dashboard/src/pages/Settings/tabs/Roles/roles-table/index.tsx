import { DataTable } from '@esm-front/shared-ui';
import type { RoleData } from '@esm-front/shared/types';
import { useNavigate } from 'react-router-dom';
import { useRolePageColumns } from './roles-columns';

type Props = {
	readonly data: Array<RoleData>;
	readonly isLoading: boolean;
};

export function RolesTable({ data, isLoading }: Props) {
	const navigate = useNavigate();
	const { columns } = useRolePageColumns();

	return (
		<DataTable
			isLoading={isLoading}
			columns={columns}
			data={data ? data : []}
			onRowClick={(row) => navigate(`/roles/${row?.id}`)}
		/>
	);
}

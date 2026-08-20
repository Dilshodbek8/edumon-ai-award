import { DataTable } from '@esm-front/shared-ui';
import type { GroupData } from '@esm-front/shared/types';
import { useNavigate } from 'react-router-dom';
import groupDataTableColumns from './groups-table-columns';
import { GroupMobile } from './mobile-group/group-mobile';

type Props = {
	isLoading: boolean;
	data: GroupData[];
};

function GroupDataTable(props: Props) {
	const { isLoading, data } = props;

	const { columns } = groupDataTableColumns();

	const navigate = useNavigate();

	return (
		<DataTable
			isLoading={isLoading}
			columns={columns}
			data={data}
			onRowClick={(row) => navigate(`/groups/${row.id}`)}
			responsiveComponent={<GroupMobile data={data} />}
		/>
	);
}

export default GroupDataTable;

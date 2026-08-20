import { useSubscriptionControllerFindAllPlans } from '@esm-front/shared';
import { DataTable } from '@esm-front/shared-ui';
import type { TPlanType } from '@esm-front/shared/types';
import { useNavigate } from 'react-router-dom';
import { PlansHeader } from './_components/plans-header';
import { usePlansTableColumns } from './_hooks/use-plan-table-columns';

const PlansList = () => {
	const { data, isLoading } =
		useSubscriptionControllerFindAllPlans<Array<TPlanType>>();
	const navigate = useNavigate();
	const { columns } = usePlansTableColumns();

	return (
		<>
			<PlansHeader total={data?.length!} />
			<DataTable
				onRowClick={(row) => navigate(`/plans/create/?id=${row.id}`)}
				data={data || []}
				isLoading={isLoading}
				columns={columns}
			/>
		</>
	);
};

export default PlansList;

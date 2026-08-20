import { RangePickerWithPresets } from '@esm-front/shared-ui';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { useQueryStates } from 'nuqs';
import { scheduleSearchParams } from '../../../../hooks/query-params';

function ScheduleFilter() {
	const [queryParams, setParams] = useQueryStates(scheduleSearchParams);
	const { from_date, to_date } = getDefaultDateRange();

	return (
		<div className="flex flex-col max-w-xs">
			<RangePickerWithPresets
				removeRangeOnQuery={true}
				onUpdate={(values) => {
					if (!values?.range?.to) return;
					setParams({
						from_date: values.range?.from?.toISOString(),
						to_date: values.range?.to?.toISOString(),
					});
				}}
				initialDateFrom={
					queryParams.from_date ? new Date(queryParams.from_date) : from_date
				}
				initialDateTo={
					queryParams.to_date ? new Date(queryParams.to_date) : to_date
				}
			/>
		</div>
	);
}

export default ScheduleFilter;

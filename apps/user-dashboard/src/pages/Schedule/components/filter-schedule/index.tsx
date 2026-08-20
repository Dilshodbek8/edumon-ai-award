import { useOrgStaffControllerGetOrgStaff } from '@esm-front/shared';
import { RangePickerWithPresets, ReactSelect } from '@esm-front/shared-ui';
import { PermissionType } from '@esm-front/shared/enum';
import type { StaffType } from '@esm-front/shared/types';
import { getDefaultDateRange } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../store/useUserDataStore';

import { toStartOfDayUTC, toEndOfDayUTC } from '../../schema';

function ScheduleFilter() {
	const { t } = useTranslation();
	const [from_date_param, setFromDate] = useQueryState(
		'from_date',
		parseAsString,
	);
	const [to_date_param, setToDate] = useQueryState('to_date', parseAsString);
	const [teacher_id, setTeacherId] = useQueryState('teacher_id', parseAsString);
	const { from_date, to_date } = getDefaultDateRange();
	const { userData } = useUserStore();

	const staffQueryParams = {
		branch_id: userData?.active_branch_id as string,
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		permission_type: PermissionType.TEACHING,
		org_id: userData?.active_org_id,
	};

	const { data, isLoading } = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		staffQueryParams,
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: ['org-staff', staffQueryParams],
			},
		},
	);

	const options = useMemo(() => {
		if (!data || data?.length === 0) return [];
		return data?.map((item) => ({
			label: `${item?.first_name} ${item?.last_name}`,
			value: item?.id,
		}));
	}, [data]);

	return (
		<div className="flex flex-col sm:flex-row gap-2 items-center">
			<RangePickerWithPresets
				removeRangeOnQuery={true}
				onUpdate={(values) => {
					if (!values?.range?.to) return;
					setFromDate(toStartOfDayUTC(values.range.from ?? new Date()));
					setToDate(toEndOfDayUTC(values.range.to));
				}}
				initialDateFrom={from_date_param ? new Date(from_date_param) : from_date}
				initialDateTo={to_date_param ? new Date(to_date_param) : to_date}
			/>
			<div className="w-full sm:w-auto min-w-40">
				<ReactSelect
					options={options}
					isLoading={isLoading}
					isClearable={true}
					onChange={(value) => {
						if (!value) {
							setTeacherId(null);
						} else {
							setTeacherId(value as string);
						}
					}}
					value={teacher_id ?? undefined}
					placeholder={t("O'qituvchi tanlang")}
				/>
			</div>
		</div>
	);
}

export default ScheduleFilter;

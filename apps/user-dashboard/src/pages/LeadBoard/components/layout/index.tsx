import {
	type GetFilteredLeadBoardInfoDto,
	handleApiError,
	type LeadStatus,
	useLeadBoardControllerGetFilteredLeadBoardInfo,
} from '@esm-front/shared';
import { DynamicBreadcrumbs, Wrapper } from '@esm-front/shared-ui';
import type { LeadColumnType } from '@esm-front/shared/types';
import type React from 'react';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import useUserStore from '../../../../store/useUserDataStore';
import LeadDragingConfigContextProvider from '../../context/board-flow';
import useLeadBoardData from '../store/useLeadBoardData';
import DisplayHeaderLeadboard from './components/leads-header';

export default function EntityLayout({ children }: React.PropsWithChildren) {
	const { t } = useTranslation();
	const [fullName] = useQueryState('full_name', parseAsString);
	const [phoneNumber] = useQueryState('phone_number', parseAsString);
	const [toDate] = useQueryState('to_date', parseAsString);
	const [status] = useQueryState('status', parseAsString);
	const [fromDate] = useQueryState('from_date', parseAsString);
	const [leadSectionId] = useQueryState('lead_section_id', parseAsString);
	const [managerId] = useQueryState('manager_id', parseAsString);
	const [leadSourceId] = useQueryState('lead_source_id', parseAsString);
	const [courseId] = useQueryState('course_id', parseAsString);
	const { setColumns } = useLeadBoardData();
	const { userData } = useUserStore();
	const leadBoardFilter = useLeadBoardControllerGetFilteredLeadBoardInfo();

	const hasFilterParams = [
		fullName,
		phoneNumber,
		toDate,
		status,
		fromDate,
		leadSectionId,
		managerId,
		leadSourceId,
		courseId,
	];

	const hasFilterParamsExist = hasFilterParams?.some(Boolean);

	// Only send filters the user actually set — unset criteria are omitted
	// instead of '' / null placeholders. (Cast needed until the next orval
	// regen marks the filter fields optional.)
	const payload = {
		branch_id: userData?.active_branch_id as string,
		...(courseId && { course_id: courseId }),
		...(fromDate && { from_date: new Date(fromDate).toISOString() }),
		...(toDate && { to_date: new Date(toDate).toISOString() }),
		...(fullName && { name: fullName }),
		...(phoneNumber && { phone_number: phoneNumber }),
		...(status && { status: status as LeadStatus }),
		...(leadSourceId && { lead_source_id: leadSourceId }),
		...(leadSectionId && { lead_section_id: leadSectionId }),
		...(managerId && { manager_id: managerId }),
		dynamic_field_filters: [],
	} as GetFilteredLeadBoardInfoDto;

	// This effect is used to fetch the lead board data when filter params exist.
	useEffect(() => {
		if (hasFilterParamsExist) {
			leadBoardFilter?.mutateAsync(
				{ data: payload },
				{
					onSuccess: (res) => {
						const columns = res as unknown as { data: Array<LeadColumnType> };
						setColumns(columns?.data);
					},
					onError: (error) => handleApiError(error),
				},
			);
		}
	}, []);

	return (
		<LeadDragingConfigContextProvider>
			<div className="flex flex-col sm:h-full">
				<div className="m-4">
					<DynamicBreadcrumbs
						items={[
							{
								link: '/',
								title: t('Mijozlar boshqaruvi'),
							},
						]}
					/>
				</div>
				<div className="h-full sm:min-h-[calc(100vh-200px)]">
					<Wrapper className="h-full">
						<div className="flex h-full flex-col">
							<DisplayHeaderLeadboard />
							{children}
						</div>
					</Wrapper>
				</div>
			</div>
		</LeadDragingConfigContextProvider>
	);
}

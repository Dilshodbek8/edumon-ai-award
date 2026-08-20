import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	useCourseControllerGetResource,
	useDynamicFieldDefinitionControllerFindAll,
	useLeadBoardControllerGetLeadBoardSection,
	useLeadSourceControllerGetLeadSource,
	useOrgStaffControllerGetOrgStaff,
} from '@esm-front/shared';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	LeadSections,
	LeadSourceType,
	StaffType,
	TCourse,
} from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { useMemo } from 'react';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import useUserStore from '../../../../../../store/useUserDataStore';

export const useLeadFilterData = (open: boolean) => {
	const { userData } = useUserStore();

	const commonParams = {
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		branch_id: userData?.active_branch_id as string,
		org_id: userData?.active_org_id as string,
	};

	const queryConfig = {
		enabled: open && !!userData?.active_branch_id,
		refetchOnWindowFocus: false,
	};

	const staffQuery = useOrgStaffControllerGetOrgStaff<Array<StaffType>>(
		commonParams,
		{
			query: {
				...queryConfig,
				queryKey: [
					'leadboard-refiner-employees',
					{ branchId: userData?.active_branch_id },
				],
			},
		},
	);

	const sectionsQuery = useLeadBoardControllerGetLeadBoardSection<
		Array<LeadSections>
	>(
		{ branch_id: userData?.active_branch_id as string },
		{
			query: {
				...queryConfig,
				queryKey: [
					'leadboard-refiner-lead-sections',
					{ branchId: userData?.active_branch_id },
				],
			},
		},
	);

	const coursesQuery = useCourseControllerGetResource<APIResponse<TCourse>>(
		commonParams,
		{
			query: {
				...queryConfig,
				queryKey: [
					'leadboard-refiner-courses',
					{ branchId: userData?.active_branch_id },
				],
			},
		},
	);

	const sourcesQuery = useLeadSourceControllerGetLeadSource<
		Array<LeadSourceType>
	>(
		{ branch_id: userData?.active_branch_id as string },
		{
			query: {
				...queryConfig,
				queryKey: [
					'leadboard-refiner-sources',
					{ branchId: userData?.active_branch_id },
				],
			},
		},
	);

	const dynamicFieldsQuery = useDynamicFieldDefinitionControllerFindAll<
		Array<DynamicFieldDefinitionControllerFindOneDtoType>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			target_entity: DynamicFieldDefinitionControllerFindAllTargetEntity.LEAD,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: [
					'dynamic-field-definition',
					{
						branch_id: userData?.active_branch_id,
						target_entity: DynamicFieldDefinitionControllerFindAllTargetEntity.LEAD,
					},
				],
			},
		},
	);

	// Options
	const staffsOptions = useMemo(
		() =>
			staffQuery.data?.map((staff) => ({
				label: `${staff.first_name} ${staff.last_name}`,
				value: staff.id,
			})) || [],
		[staffQuery.data],
	);

	const sectionOptions = useCreateSelectOptions(sectionsQuery.data, {
		labelKey: 'title',
		valueKey: 'id',
	});

	const courseOptions = useCreateSelectOptions(coursesQuery.data?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const sourceOptions = useCreateSelectOptions(sourcesQuery.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	return {
		options: {
			staffs: staffsOptions,
			sections: sectionOptions,
			courses: courseOptions,
			sources: sourceOptions,
		},
		dynamicFields: dynamicFieldsQuery.data,
		isLoading: {
			staff: staffQuery.isLoading,
			sections: sectionsQuery.isLoading,
			courses: coursesQuery.isLoading,
			sources: sourcesQuery.isLoading,
			dynamicFields: dynamicFieldsQuery.isLoading,
		},
		refetch: {
			employees: staffQuery.refetch,
			courses: coursesQuery.refetch,
			leadSources: sourcesQuery.refetch,
		},
	};
};

import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import {
	PermissionAction,
	PermissionType,
	useOrganizationControllerGetAllBranchesByOrgId,
	useVirtualRoleControllerGetResource,
} from '@esm-front/shared';
import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { Scope } from '@esm-front/shared';
import type { RoleData, TBranch } from '@esm-front/shared/types';
import {
	ACTIONS_ICON_SIZE,
	PAGE_START,
	TAKE_DATA_LIMIT,
} from '@esm-front/shared/variables';
import { CirclePlus, Trash2 } from 'lucide-react';
import { useMemo } from 'react';
import { useFieldArray, useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../store/useUserDataStore';
import type { StaffFormSchemaType } from '../_schema';
import { StaffSalaryCalculationType } from '../enums';
import { StaffSalaryCheck } from '../pages/create-new-staff/_components/salary-check';

export default function StaffWorkingOrganizations() {
	const { control } = useFormContext<StaffFormSchemaType>();

	const { userData } = useUserStore();
	const { t } = useTranslation();

	const { fields, append, remove } = useFieldArray<StaffFormSchemaType>({
		control,
		name: 'user_working_organizations',
	});

	const watchedFields = useWatch({
		control,
		name: 'user_working_organizations',
	});

	const {
		data: vRoles,
		isLoading: roleLoading,
		refetch: refetchRoles,
	} = useVirtualRoleControllerGetResource<APIResponse<RoleData>>({
		page: PAGE_START,
		take: TAKE_DATA_LIMIT,
		scope: Scope.OUTER,
		branch_id: userData?.active_branch_id,
		org_id: userData?.active_org_id,
	});

	const {
		data: branches,
		isLoading: branchLoading,
		refetch: refetchBranches,
	} = useOrganizationControllerGetAllBranchesByOrgId<Array<TBranch>>(
		userData?.active_org_id as string,
		{
			query: {
				enabled: !!userData?.active_org_id,
				queryKey: ['branches', { orgId: userData?.active_org_id }],
			},
		},
	);

	const branchOptions = useCreateSelectOptions(branches, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const roleOptions = useCreateSelectOptions(vRoles?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	const teacherRoleIds = useMemo(() => {
		const ids = new Set<string>();
		for (const role of vRoles?.data ?? []) {
			const permissions = (
				role as unknown as {
					permissions?: Array<{
						permission_type?: string;
						permission_action?: string;
					}>;
				}
			).permissions;
			if (
				permissions?.some(
					(p) =>
						p?.permission_type === PermissionType.TEACHING &&
						p?.permission_action === PermissionAction.DO,
				)
			) {
				ids.add(role.id);
			}
		}
		return ids;
	}, [vRoles?.data]);

	function checkWorkingOrganizationSpecificFields(
		branchId: string | null,
		virtualRoleId: string | null,
		index: number,
	) {
		if (!branchId || !virtualRoleId) {
			return false;
		}

		for (let i = 0; i < watchedFields.length; i++) {
			if (
				i !== index &&
				watchedFields[i].branch_id === branchId &&
				watchedFields[i].virtual_role_id === virtualRoleId
			) {
				return true;
			}
		}
		return false;
	}

	return (
		<div className="flex w-full flex-col gap-2 px-4 pb-4">
			{fields?.map((field, index) => {
				return (
					<div
						key={field.id}
						className="relative rounded-md border border-primary bg-veil p-4 dark:bg-background"
					>
						<div className="flex w-full flex-col items-start justify-start gap-4">
							<div className="grid w-full grid-cols-1 gap-10 md:grid-cols-2">
								<FormField
									control={control}
									name={`user_working_organizations.${index}.branch_id`}
									render={({ field }) => (
										<FormItem className="w-full" key={`branch-${index}`}>
											<FormLabel htmlFor="branch-identifier" isRequired>
												{t('Filial')}
											</FormLabel>
											<FormControl>
												<ReactSelect
													onChange={(value) => field.onChange(value || null)}
													value={field.value as string}
													inputId="branch-identifier"
													isClearable
													className="w-full"
													isLoading={branchLoading}
													refetchAfterRedirect={refetchBranches}
													placeholder={t('Filialardan tanlash')}
													options={branchOptions}
													isOptionDisabled={(branchIdentifier) => {
														return checkWorkingOrganizationSpecificFields(
															branchIdentifier.value as string,
															watchedFields[index].virtual_role_id as string,
															index,
														);
													}}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<FormField
									control={control}
									name={`user_working_organizations.${index}.virtual_role_id`}
									render={({ field }) => (
										<FormItem className="w-full" key={`role-${index}`}>
											<FormLabel htmlFor="virtual-role-identifier" isRequired>
												{t('Xodim roli')}
											</FormLabel>
											<FormControl>
												<ReactSelect
													onChange={(value) => field.onChange(value || null)}
													value={field.value as string}
													inputId="virtual-role-identifier"
													createURL="/roles-create"
													isLoading={roleLoading}
													refetchAfterRedirect={refetchRoles}
													isClearable
													placeholder={t("Ro'llardan tanlash")}
													options={roleOptions}
													isOptionDisabled={(roleIdentifier) => {
														return checkWorkingOrganizationSpecificFields(
															watchedFields[index].branch_id as string,
															roleIdentifier.value as string,
															index,
														);
													}}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							</div>
							<StaffSalaryCheck
								index={index}
								isTeacher={teacherRoleIds.has(
									watchedFields[index]?.virtual_role_id as string,
								)}
							/>
							{fields.length === index + 1 && userData?.isBusinessOwner && (
								<div className="absolute top-full right-1 bottom-0 z-10 flex w-full items-center justify-center">
									<CirclePlus
										className="cursor-pointer rounded-full bg-veil text-primary dark:bg-background"
										onClick={() => {
											append({
												branch_id: '',
												salary_calculation_type: StaffSalaryCalculationType.FIXED_SALARY,
												virtual_role_id: '',
												fixed_salary: null,
												salary_percentage: null,
												salary_for_each_student_monthly: null,
												hourly_calculation_method: null,
												hourly_rate: null,
												employment_rate: 1,
											});
										}}
									/>
								</div>
							)}
							{index !== 0 && (
								<div
									onClick={() => remove(index)}
									className="flex cursor-pointer items-center gap-2 text-red-500 text-sm"
								>
									<Trash2 size={ACTIONS_ICON_SIZE} />
									{t("O'chirish")}
								</div>
							)}
						</div>
					</div>
				);
			})}
		</div>
	);
}

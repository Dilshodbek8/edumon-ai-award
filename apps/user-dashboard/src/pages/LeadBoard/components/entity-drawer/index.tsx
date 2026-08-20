import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	DynamicFieldDefinitionControllerFindAllTargetEntity,
	handleApiError,
	type LeadRelationType,
	type UpdateLeadBoardLeadDto,
	useCourseControllerGetResource,
	useDynamicFieldDefinitionControllerFindAll,
	useGenderControllerFindAll,
	useLeadBoardControllerGetSingleLead,
	useLeadBoardControllerUpdateSingleLead,
	useLeadSourceControllerGetLeadSource,
} from '@esm-front/shared';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	EllipsesText,
	Form,
	FullScreenLoader,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type {
	EntType,
	GenderType,
	LeadColumnType,
	LeadSourceType,
	TCourse,
} from '@esm-front/shared/types';
import { hasTruthyValues } from '@esm-front/shared/utils';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { Users } from 'lucide-react';
import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import type { DynamicFieldDefinitionControllerFindOneDtoType } from '../../../../components/dynamic-definition-fields/dynamic-defination-field-form';
import { queryClient } from '../../../../main';
import useUserStore from '../../../../store/useUserDataStore';
import updateLeadSections from '../../utils/update-ent-sections';
import useLeadBoardData from '../store/useLeadBoardData';
import EntExtraForm from './ent-additional-information';
import EntHistory from './ent-history';
import EntComments from './entity-comments';
import EntityInformation from './entity-information';
import EntityDrawerLayout from './layout';
import { entExternalFormSchema, type EntityExternalFormSchema } from './schema';

interface Props {
	readonly entityOpen: boolean;
	readonly setEntityOpen: Dispatch<SetStateAction<boolean>>;
}

type LeadView =
	| 'lead-details'
	| 'lead-additional-info'
	| 'lead-comments'
	| 'lead-history';

export default function EntityDrawer({ entityOpen, setEntityOpen }: Props) {
	const { userData } = useUserStore();
	const { data: genders, isLoading: genderLoading } = useGenderControllerFindAll<
		Array<GenderType>
	>({
		query: {
			enabled: entityOpen,
		},
	});

	const updateLeadAddInfo = useLeadBoardControllerUpdateSingleLead();

	const { setColumns, columns } = useLeadBoardData();
	const { t } = useTranslation();
	const [leadId, setLeadId] = useQueryState('lead_id', parseAsString);
	const [view, setView] = useQueryState('view', parseAsString);
	const defaultLeadView = view || ('lead-details' as LeadView);

	const [selected, setSelected] = useState<LeadView>(
		defaultLeadView as LeadView,
	);

	const { data: lead, isLoading } = useLeadBoardControllerGetSingleLead<EntType>(
		leadId as string,
		{
			query: {
				enabled: !!leadId,
				queryKey: ['lead', { leadId: leadId }],
			},
		},
	);

	const {
		data: dynamicFieldDefinitions,
		isLoading: isLoadingDynamicFieldDefinitions,
	} = useDynamicFieldDefinitionControllerFindAll<
		Array<DynamicFieldDefinitionControllerFindOneDtoType>
	>(
		{
			branch_id: userData?.active_branch_id,
			target_entity: DynamicFieldDefinitionControllerFindAllTargetEntity.LEAD,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: [
					'dynamic-field-definition',
					{ branchId: userData?.active_branch_id },
				],
			},
		},
	);

	const form = useForm<EntityExternalFormSchema>({
		resolver: zodResolver(entExternalFormSchema(t, dynamicFieldDefinitions!)),
		mode: 'onChange',
		defaultValues: {
			name: lead?.name,
			surname: lead?.surname,
			content: lead?.content,
			course_id: lead?.course_id,
			lead_source_id: lead?.lead_source_id,
			manager_id: lead?.manager_id,
			phone_number: lead?.phone_number,
			email: lead?.email,
			telegram_username: lead?.telegram_username,
			relations:
				lead?.relations?.map((relation) => ({
					type: relation.type,
					name: relation.name,
					surname: relation.surname,
					phone_number: relation.phone_number,
				})) || [],
			birth_day: lead?.birth_day ? new Date(lead?.birth_day) : undefined,
			gender: lead?.gender,
			dynamic_values:
				lead?.dynamic_values?.map((dynamicValue, index) => ({
					field_id: dynamicValue.field_id || dynamicFieldDefinitions?.[index]?.id,
					string_value: dynamicValue.string_value || undefined,
					number_value: dynamicValue.number_value || undefined,
					date_value: dynamicValue.date_value
						? new Date(dynamicValue.date_value)
						: undefined,
					boolean_value: dynamicValue.boolean_value || undefined,
					options: dynamicValue.options?.map((option) => option) || undefined,
				})) || [],
		},
	});

	const { data: courses, isLoading: isLoadingCourses } =
		useCourseControllerGetResource<APIResponse<TCourse>>(
			{
				page: PAGE_START,
				take: TAKE_DATA_LIMIT,
				branch_id: userData?.active_branch_id,
			},
			{
				query: {
					enabled: entityOpen,
					queryKey: ['lead-courses', leadId],
				},
			},
		);

	const { data: sources, isLoading: isLoadingSources } =
		useLeadSourceControllerGetLeadSource<Array<LeadSourceType>>(
			{
				branch_id: userData?.active_branch_id as string,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
					queryKey: ['lead-sources', { branchId: userData?.active_branch_id }],
				},
			},
		);

	const handleOnSubmit = (data: EntityExternalFormSchema) => {
		const payload: UpdateLeadBoardLeadDto = {
			...data,
			name: data?.name,
			surname: data?.surname,
			content: data?.content as string,
			course_id: data?.course_id as string,
			lead_source_id: data?.lead_source_id as string,
			manager_id: data?.manager_id as string,
			phone_number: data?.phone_number,
			email: data?.email as string,
			telegram_username: data?.telegram_username as string,
			relations:
				data?.relations?.map((relation, index) => ({
					type: relation.type as LeadRelationType,
					name: relation.name,
					surname: relation.surname,
					phone_number: relation.phone_number,
					id: lead?.relations[index]?.id as string,
					leads_id: lead?.relations[index]?.leads_id as string,
				})) || [],
			birth_day: data?.birth_day?.toISOString() as string,
			gender: data?.gender as number,
			updated_by: userData?.worker_id as string,
			dynamic_values:
				data?.dynamic_values?.map((dynamicValue, index) => ({
					field_id:
						(dynamicValue.field_id as string) ||
						(dynamicFieldDefinitions?.[index]?.id as string),
					string_value: dynamicValue.string_value as string,
					number_value: dynamicValue.number_value as number,
					date_value: dynamicValue.date_value?.toISOString(),
					boolean_value: dynamicValue.boolean_value as boolean,
					options: dynamicValue.options?.map((option) => option) as Array<string>,
				})) || [],
		};
		updateLeadAddInfo.mutateAsync(
			{ data: payload, id: lead?.id as string },
			{
				onSuccess: (res) => {
					const column = res as unknown as EntType;
					const updatedLeadSections = updateLeadSections(columns!, column);
					setColumns(updatedLeadSections as Array<LeadColumnType>);
					toast.success(t('Muvaffaqiyatli tahrirlandi'));
					queryClient.invalidateQueries({
						queryKey: ['lead'],
					});
					form.reset(undefined, {
						keepValues: true,
						keepDirty: false,
						keepDefaultValues: false,
					});
					form.clearErrors();
				},
				onError: (error) => handleApiError(error),
			},
		);
	};

	useEffect(() => {
		if (lead) {
			form.reset({
				name: lead?.name,
				surname: lead?.surname,
				content: lead?.content,
				course_id: lead?.course_id,
				birth_day: lead?.birth_day ? new Date(lead?.birth_day) : undefined,
				lead_source_id: lead?.lead_source_id,
				manager_id: lead?.manager_id,
				phone_number: lead?.phone_number,
				gender: lead?.gender,
				email: lead?.email,
				telegram_username: lead?.telegram_username,
				relations:
					lead?.relations?.map((relation) => ({
						type: relation.type,
						name: relation.name,
						surname: relation.surname,
						phone_number: relation.phone_number,
					})) || [],
				dynamic_values:
					lead?.dynamic_values?.map((dynamicValue, index) => {
						return {
							boolean_value: dynamicValue?.boolean_value,
							field_id: dynamicValue?.field_id || dynamicFieldDefinitions?.[index]?.id,
							date_value: dynamicValue?.date_value
								? new Date(dynamicValue.date_value)
								: null,
							number_value: dynamicValue?.number_value,
							options: dynamicValue?.options?.map((option) => option) || undefined,
							string_value: dynamicValue?.string_value,
						};
					}) || [],
			});
		}
	}, [lead]);

	const { dirtyFields } = form.formState;

	useEffect(() => {
		if (leadId) {
			setEntityOpen(true);
		}
	}, [leadId]);

	const genderOptions = useCreateSelectOptions(genders, {
		labelKey: 'name_uz',
		valueKey: 'id',
	});

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: hasTruthyValues(dirtyFields),
		onConfirm: ({ modalState }) => {
			if (!modalState) {
				setLeadId(null);
				setView(null);
			}
			setEntityOpen(modalState);
			form.reset();
		},
	});

	const isLoadingGlobal =
		isLoadingDynamicFieldDefinitions ||
		isLoading ||
		isLoadingCourses ||
		isLoadingSources;

	return (
		<Credenza open={entityOpen} onOpenChange={(open) => handleStateChange(open)}>
			<CredenzaContent className="w-full lg:max-w-6xl max-w-full p-0 lg:max-h-full max-h-[calc(100vh-1rem)]">
				<CredenzaHeader className="px-4">
					<Button
						variant="secondary"
						size="icon"
						className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
					>
						<Users className="h-5 w-5" />
					</Button>
					{lead && (
						<EllipsesText
							className="my-2 font-medium text-lg"
							side="bottom"
							align="center"
							name={`${lead?.name} ${lead?.surname}`}
						/>
					)}
				</CredenzaHeader>
				{isLoadingGlobal ? (
					<FullScreenLoader />
				) : (
					<Tabs
						value={selected}
						onValueChange={(value) => {
							setSelected(value as LeadView);
							setView(value);
						}}
					>
						<TabsList className="mx-4 flex responsive-mobile:h-14 items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto sm:w-full md:w-max">
							<TabsTrigger className="rounded-md" value="lead-details">
								{t("Talaba haqida ma'lumot")}
							</TabsTrigger>
							<TabsTrigger className="rounded-md" value="lead-additional-info">
								{t("Qo'shimcha ma'lumot")}
							</TabsTrigger>
							<TabsTrigger className="rounded-md" value="lead-comments">
								{t('Eslatmalar')}
							</TabsTrigger>
							<TabsTrigger className="rounded-md" value="lead-history">
								{t('Tarix')}
							</TabsTrigger>
						</TabsList>
						<TabsContent value="lead-details">
							<Form {...form}>
								<EntityDrawerLayout
									onSubmit={form.handleSubmit(handleOnSubmit)}
									lead={lead! as EntType}
									isPending={updateLeadAddInfo?.isPending}
								>
									<EntityInformation
										genderLoading={genderLoading}
										lead={lead as EntType}
										genderOptions={genderOptions}
										courses={courses?.data!}
										sources={sources!}
										isPending={updateLeadAddInfo?.isPending}
									/>
								</EntityDrawerLayout>
							</Form>
						</TabsContent>
						<TabsContent value="lead-additional-info">
							<Form {...form}>
								<EntityDrawerLayout
									onSubmit={form.handleSubmit(handleOnSubmit)}
									lead={lead! as EntType}
									isPending={updateLeadAddInfo?.isPending}
								>
									<EntExtraForm dynamicFieldDefinitions={dynamicFieldDefinitions!} />
								</EntityDrawerLayout>
							</Form>
						</TabsContent>
						<TabsContent value="lead-comments">
							<EntComments lead={lead! as EntType} />
						</TabsContent>
						<TabsContent value="lead-history">
							<EntHistory
								genderOptions={genderOptions}
								lead={lead! as EntType}
								courses={courses?.data!}
							/>
						</TabsContent>
					</Tabs>
				)}
			</CredenzaContent>
		</Credenza>
	);
}

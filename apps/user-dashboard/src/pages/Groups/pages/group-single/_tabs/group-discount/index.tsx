import { useStudentDiscountControllerGetStudentDiscountByFilter } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaDescription,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TStudentDiscountResult } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { PartyPopper } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import useGroupInfo from '../../_shared/store/use-group-info';
import GroupDiscountForm from './group-discount-form';
import {
	groupDiscountFormSchema,
	type groupDiscountFormSchemaType,
} from './group-discount-form/group-discount-form.schema';
import { GroupDiscountTable } from './group-discount-table/group-discount-table';
import { GroupDiscountHeader } from './header';

const Discount = () => {
	const { t } = useTranslation();
	const [discountId, setDiscountId] = useQueryState('id', parseAsString);
	const params = useParams<{ id: string }>();
	const { groupInfo: groupData } = useGroupInfo();

	//States and stores
	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { page, take } = usePagination();
	const { id } = params;
	const { userData } = useUserStore();

	const form = useForm<groupDiscountFormSchemaType>({
		resolver: zodResolver(groupDiscountFormSchema(t, groupData!)),
		defaultValues: {
			real_price: groupData?.course_cost,
		},
		mode: 'onChange',
	});

	const queryOptions = {
		branch_id: userData?.active_branch_id!,
		group_id: id!,
		page,
		take,
	};

	const { data, isLoading } =
		useStudentDiscountControllerGetStudentDiscountByFilter<
			APIResponse<TStudentDiscountResult>
		>(queryOptions, {
			query: {
				queryKey: ['/api/student-discount', queryOptions],
				enabled: !!id && !!userData?.active_branch_id,
			},
		});

	const total = data?.meta?.total || 0;

	const { isDirty } = form.formState;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setDiscountId(null);
			form.reset();
			setActions({ isOpen: modalState, type: 'create' });
		},
	});

	return (
		<Form {...form}>
			<Credenza
				open={actions?.isOpen}
				onOpenChange={(open) => handleStateChange(open)}
			>
				<CredenzaContent className="px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<PartyPopper className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{discountId ? t('Chegirmani tahrirlash') : t("Chegirma qo'shish")}
						</CredenzaTitle>
						<CredenzaDescription>
							{t(
								"Ushbu bo'limda har talabaga individual chegirma qo'shishingiz mumkun",
							)}
						</CredenzaDescription>
					</CredenzaHeader>
					<GroupDiscountForm close={setActions} />
				</CredenzaContent>
			</Credenza>
			<GroupDiscountHeader
				groupData={groupData!}
				setActions={setActions}
				total={total!}
			/>
			<GroupDiscountTable
				setActions={setActions}
				data={data?.data || []}
				isLoading={isLoading}
			/>
			<Pagination total={total} />
		</Form>
	);
};

export default Discount;

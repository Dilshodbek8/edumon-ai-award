import { useCreateSelectOptions } from '@esm-front/shared/hooks';
import { useGroupControllerGetResource } from '@esm-front/shared';
import {
	Button,
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FormControl,
	FormDatePickerComponent,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	ReactSelect,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import { StudentStatusInGroup } from '@esm-front/shared';
import type { GroupData } from '@esm-front/shared/types';
import { PAGE_START, TAKE_DATA_LIMIT } from '@esm-front/shared/variables';
import { LucideUsers2 } from 'lucide-react';
import { type Dispatch, type SetStateAction, useEffect, useState } from 'react';
import { useFormContext, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../store/useUserDataStore';

type AddToGroupProps = {
	isOpen: boolean;
	setIsOpen: Dispatch<SetStateAction<boolean>>;
	onSubmit: () => void;
	title: string;
	requestStates: {
		isSuccess: boolean;
		isError: boolean;
		isPending: boolean;
	};
};

const EntAddToGroup = ({
	isOpen,
	setIsOpen,
	onSubmit,
	title,
	requestStates,
}: AddToGroupProps) => {
	const { t } = useTranslation();
	const form = useFormContext();
	const { userData } = useUserStore();
	const [resetKey, setResetKey] = useState<number>(0);

	const { data: groups, isLoading: isLoadingGroups } =
		useGroupControllerGetResource<APIResponse<GroupData>>(
			{
				branch_id: userData?.active_branch_id as string,
				with_statuses: ['ACTIVE', 'PENDING'],
				page: PAGE_START,
				take: TAKE_DATA_LIMIT,
			},
			{
				query: {
					enabled: !!userData?.active_branch_id,
				},
			},
		);

	const fields = useWatch({ control: form.control });

	const statusOptions = [
		{
			label: t('Faol'),
			value: StudentStatusInGroup.ACTIVE,
		},

		{
			label: t('Sinov darsida'),
			value: StudentStatusInGroup.IN_TRIAL_LESSON,
		},
		{
			label: t('Faol emas'),
			value: StudentStatusInGroup.NOT_ACTIVE,
		},
	];

	const groupOptions = useCreateSelectOptions(groups?.data, {
		labelKey: 'name',
		valueKey: 'id',
	});

	useEffect(() => {
		form.reset();
		setResetKey((prevKey) => prevKey + 1);
	}, [requestStates.isSuccess, requestStates.isError]);

	// When ACTIVE is selected the start-date picker appears — default it to
	// today so the staff member only has to change it for back-dated starts.
	useEffect(() => {
		if (
			fields?.status === StudentStatusInGroup.ACTIVE &&
			!form.getValues('start_date')
		) {
			form.setValue('start_date', new Date(), { shouldValidate: true });
		}
	}, [fields?.status, form]);

	const clear = () => {
		form.reset();
		setResetKey((prevKey) => prevKey + 1);
		setIsOpen(false);
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent className="w-96">
				<DialogHeader className="m-auto flex flex-col items-center gap-2">
					<div className="flex h-16 w-16 items-center justify-center rounded-full border-8 border-veil bg-breadcrumb-inactive p-4 dark:bg-background">
						<LucideUsers2
							width={24}
							height={24}
							className="bg-muted dark:bg-background"
						/>
					</div>
					<DialogTitle className="font-medium text-foreground text-lg">
						{title}
					</DialogTitle>
				</DialogHeader>
				<form onSubmit={form.handleSubmit(onSubmit)}>
					<div className="space-y-2 flex flex-col items-center gap-4">
						<FormField
							name="group_id"
							control={form.control}
							render={({ field }) => (
								<FormItem className="w-full">
									<FormLabel isRequired>{t('Guruh')}</FormLabel>
									<FormControl>
										<ReactSelect
											{...field}
											key={resetKey}
											isLoading={isLoadingGroups}
											isClearable={true}
											menuPlacement="top"
											isSearchable={true}
											options={groupOptions}
											placeholder={t('Guruhni tanlang')}
										/>
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<FormField
							control={form.control}
							name="status"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormLabel isRequired>{t('Talaba holati')}</FormLabel>
										<FormControl>
											<ReactSelect
												{...field}
												isSearchable={false}
												options={statusOptions}
												placeholder={t('Holatini tanlang')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
						{fields?.status === StudentStatusInGroup.ACTIVE && (
							<FormDatePickerComponent
								name="start_date"
								label={t('Dan')}
								placeholderText={t('Dan')}
							/>
						)}
					</div>
					<DialogFooter className="grid grid-cols-2 gap-2 w-full mt-3">
						<Button onClick={clear} variant="outline">
							{t('Bekor qilish')}
						</Button>
						<Button loading={requestStates.isPending}>{t("Qo'shish")}</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
};

export default EntAddToGroup;

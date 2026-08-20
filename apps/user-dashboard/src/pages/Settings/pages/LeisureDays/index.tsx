import { useDayOffsControllerGetResource } from '@esm-front/shared';
import { usePagination } from '@esm-front/shared/hooks';
import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	Form,
	Pagination,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import type { APIResponse } from '@esm-front/shared/types';
import type { RestDayType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { CalendarRange } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { DayOffsHeader } from './_components/day-offs-header';
import RestDayForm from './_components/rest-days-form';
import RestDaysTable from './_components/rest-days-table';
import { dayOffFormSchema, type dayOffFormSchemaType } from './_schema';

const LeisureDays = () => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const { page, take } = usePagination();

	// State
	const [open, setOpen] = useState(false);

	// Store
	const { userData } = useUserStore();

	const queryOptions = {
		page,
		take,
		branch_id: userData?.active_branch_id as string,
	};

	// Get a list of all rest days
	const { data, isLoading } = useDayOffsControllerGetResource<
		APIResponse<RestDayType>
	>(queryOptions, {
		query: {
			enabled: !!userData?.active_branch_id,
			queryKey: ['dayoffs', queryOptions],
		},
	});

	// Form
	const form = useForm<dayOffFormSchemaType>({
		resolver: zodResolver(dayOffFormSchema(t, userData?.isBusinessOwner!)),
		mode: 'onChange',
		defaultValues: {
			branch_id: [userData?.active_branch_id as string],
			date: {
				from: undefined,
				to: undefined,
			},
			description: '',
		},
	});

	// Form State
	const {
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			form.reset();
			setOpen(modalState);
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
				<DayOffsHeader total={data?.meta?.total!} />
				<RestDaysTable
					setOpen={setOpen}
					data={data?.data || []}
					isLoading={isLoading}
				/>
				<CredenzaContent className="w-full md:max-w-md max-w-full px-0 pb-0">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<CalendarRange className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="font-medium">
							{t('Yangi dam olish kuni yaratish')}
						</CredenzaTitle>
					</CredenzaHeader>
					<RestDayForm close={setOpen} />
				</CredenzaContent>
			</Credenza>
			<Pagination total={data?.meta?.total} />
		</Form>
	);
};

export default LeisureDays;

import { parseAsString, useQueryState } from 'nuqs';
import { useAutoCoinControllerGetResource } from '@esm-front/shared';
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
import type { PageActionsProps } from '@esm-front/shared/interface';
import type { TAutoCoin } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Database } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../store/useUserDataStore';
import { AutoCoinForm } from './_components/auto-coin-form';
import { AutoCoinTable } from './_components/auto-coin-table';
import { useAutoCoinTableColumns } from './_components/auto-coin-table/columns';
import { AutoCoinHeader } from './_components/header';
import { type AutoCoinFormSchemaType, formSchema } from './schema';

const AutoCoin = () => {
	const { t } = useTranslation();

	const [actions, setActions] = useState<PageActionsProps>({
		isOpen: false,
		type: 'create',
	});

	const { userData } = useUserStore();

	const form = useForm<AutoCoinFormSchemaType>({
		resolver: zodResolver(formSchema(t, userData?.isBusinessOwner!)),
		mode: 'onChange',
		defaultValues: {
			branches: [userData?.active_branch_id],
		},
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { page, take } = usePagination();

	const queryOptions = {
		branch_id: userData?.active_branch_id as string,
		page,
		take,
	};

	const { data, isLoading } = useAutoCoinControllerGetResource<
		APIResponse<TAutoCoin>
	>(
		{
			branch_id: userData?.active_branch_id as string,
			page,
			take,
		},
		{
			query: {
				queryKey: ['auto-coin', queryOptions],
				enabled: !!userData?.active_branch_id,
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setActions({ isOpen: modalState, type: 'create' });
			reset();
		},
	});

	const { columns } = useAutoCoinTableColumns({ setActions });

	return (
		<Form {...form}>
			<AutoCoinHeader setActions={setActions} total={data?.meta?.total!} />
			<AutoCoinTable
				data={data?.data || []}
				isLoading={isLoading}
				columns={columns}
				setActions={setActions}
			/>
			<Credenza open={actions?.isOpen} onOpenChange={handleStateChange}>
				<CredenzaContent className="px-0 pb-0 sm:w-full md:max-w-md max-w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<Database className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-2 font-medium">
							{t("Yangi cheklov qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<AutoCoinForm setActions={setActions} />
				</CredenzaContent>
				<Pagination total={data?.meta?.total!} />
			</Credenza>
		</Form>
	);
};

export default AutoCoin;

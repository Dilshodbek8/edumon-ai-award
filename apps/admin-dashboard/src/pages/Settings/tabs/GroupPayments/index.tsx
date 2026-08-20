import { parseAsString, useQueryState } from 'nuqs';
import { useGroupPaymentTypesControllerFindAll } from '@esm-front/shared';
import { DataTable, Form } from '@esm-front/shared-ui';
import type { GroupPaymentType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { GroupPaymentsHeader } from './_components/group-payments-header';
import { groupPaymentTypeCols } from './_components/group-payments-table/group-payment-cols';
import UpdatePaymentGroupDrawer from './_components/update-payment-group-drawer';
import { type GroupPaymentFormSchema, groupPaymentFormSchema } from './schema';

export default function GroupPayment() {
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);
	const { data, isLoading } =
		useGroupPaymentTypesControllerFindAll<Array<GroupPaymentType>>();
	const [, setId] = useQueryState('id', parseAsString);

	const updateGroupPayment = (id: number) => {
		setOpen(true);
		setId(String(id));
	};

	const { columns } = groupPaymentTypeCols({ updateGroupPayment });

	const form = useForm<GroupPaymentFormSchema>({
		resolver: zodResolver(groupPaymentFormSchema(t)),
		mode: 'onChange',
	});

	return (
		<Form {...form}>
			<GroupPaymentsHeader total={data?.length || 0} />
			<DataTable isLoading={isLoading} columns={columns} data={data ? data : []} />
			<UpdatePaymentGroupDrawer open={open} setOpen={setOpen} />
		</Form>
	);
}

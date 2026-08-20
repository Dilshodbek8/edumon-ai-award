import type React from 'react';

import {
	handleApiError,
	useSubscriptionControllerGetInvoiceList,
	useSubscriptionControllerGetPaymentLink,
} from '@esm-front/shared';
import { useLocale } from '@esm-front/shared/hooks';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	DataTable,
	DataTableColumnHeader,
	type ExtendedColumnDef,
} from '@esm-front/shared-ui';
import type {
	OrgSubscriptionType,
	TOrgSubsInvoiceList,
	TPaymentLinkResponse,
} from '@esm-front/shared/types';
import { formatCurrency, formatLocalizedDate } from '@esm-front/shared/utils';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import GenerateInvoicePaymentLink from './generate-invoice-payment-link';
import { InvoiceStatusBadge } from './invoice-list/invoice-status-badge';

interface Props {
	readonly subscription: OrgSubscriptionType[];
}

const Billing: React.FC<Props> = ({ subscription }) => {
	const { t } = useTranslation();
	const [seeInvoices, setSeeInvoices] = useState<boolean>(false);
	const { userData } = useUserStore();
	const { currentLocale } = useLocale();
	const queryClient = useQueryClient();

	const {
		refetch: fetchPaymentLink,
		isLoading: isPaymentLinkLoading,
		error: paymentLinkError,
	} = useSubscriptionControllerGetPaymentLink<TPaymentLinkResponse>(
		subscription?.[0]?.id!,
		{
			query: {
				enabled: false,
			},
		},
	);

	const { data: invoices, isLoading: invoicesLoading } =
		useSubscriptionControllerGetInvoiceList<Array<TOrgSubsInvoiceList>>(
			userData?.active_org_id!,
			{
				query: {
					enabled: seeInvoices && !!userData?.active_org_id,
				},
			},
		);

	async function handleFetchPaymentInfo() {
		try {
			const { data } = await fetchPaymentLink(); // imperativ fetch
			if (data?.checkout_url) {
				window.open(data.checkout_url, '_blank');
				// Renewal applies out-of-band after Payme confirms; refresh on return.
				queryClient.invalidateQueries({
					queryKey: ['subscription/organization'],
				});
			} else if (paymentLinkError) {
				handleApiError(paymentLinkError);
				return;
			} else {
				toast.error(t("To'lov havolasini olishda xatolik yuz berdi"));
			}
		} catch (err) {
			toast.error(t('Xatolik yuz berdi'));
			console.error(err);
		}
	}

	const invoicesColumns: ExtendedColumnDef<TOrgSubsInvoiceList, string>[] = [
		{
			accessorKey: 'id',
			header: 'Nº',
			cellId: '0',
			width: 20,
			fixed: 'left',
			cell: ({ row }) => {
				return row?.index + 1;
			},
		},
		{
			accessorKey: 'created_at',
			header: t('Sana'),
			cellId: '1',
			width: 120,
			cell: ({ row }) => {
				return formatLocalizedDate(row?.original?.created_at, currentLocale);
			},
		},
		{
			accessorKey: 'amount',
			header: ({ column }) => {
				return <DataTableColumnHeader column={column} title={t('Summa')} />;
			},
			cellId: '2',
			width: 120,
			cell: ({ row }) => {
				return formatCurrency(row?.original?.amount, 'uz-UZ', 'UZS', 0);
			},
			enableSorting: true,
		},
		{
			accessorKey: 'status',
			header: t('Holati'),
			cellId: '3',
			width: 120,
			cell: ({ row }) => {
				return <InvoiceStatusBadge status={row?.original?.status} />;
			},
		},

		{
			accessorKey: 'actions',
			header: t('Amallar'),
			cellId: '4',
			fixed: 'right',
			width: 140,
			cell: ({ row }) => {
				return <GenerateInvoicePaymentLink invoice={row?.original} />;
			},
		},
	];

	return (
		<div className="w-full">
			<div className="mb-6 space-y-2">
				<h1 className="lg:text-2xl font-semibold text-lg">{t('Hisob-faktura')}</h1>
			</div>

			{subscription?.map((sub) => {
				return (
					<div key={sub?.id} className="space-y-4">
						<Card className="bg-accent border">
							<CardHeader>
								<div className="flex items-center justify-between gap-4 flex-wrap">
									<div className="max-w-xl space-y-2">
										<CardTitle className="font-medium lg:text-lg text-base">
											{t("To'lov amalga oshirish")}
										</CardTitle>
									</div>

									<Button
										variant="outline"
										disabled={
											isPaymentLinkLoading || subscription?.[0]?.status === 'ACTIVE'
										}
										onClick={handleFetchPaymentInfo}
									>
										{isPaymentLinkLoading ? t('Yuklanmoqda...') : t("To'lov qilish")}
									</Button>
								</div>
							</CardHeader>
						</Card>

						<Card className="bg-accent border">
							<CardHeader>
								<div className="flex items-center justify-between gap-4 flex-wrap">
									<div className="max-w-xl space-y-2">
										<CardTitle className="text-lg font-medium">
											{t('Toʻlov hujjatlari')}
										</CardTitle>
										<CardDescription className="text-base text-muted-foreground">
											{t("Avvalgi hisob-fakturalarni ko'rish")}
										</CardDescription>
									</div>
									<Button
										onClick={() => setSeeInvoices((prev) => !prev)}
										disabled={invoicesLoading}
										variant="outline"
									>
										{seeInvoices ? t('Yopish') : t("Ko'rish")}
									</Button>
								</div>
							</CardHeader>

							{seeInvoices && (
								<CardContent>
									<DataTable
										columns={invoicesColumns}
										data={invoices || []}
										isLoading={invoicesLoading}
									/>
								</CardContent>
							)}
						</Card>
					</div>
				);
			})}
		</div>
	);
};

export default Billing;

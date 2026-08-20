import { Button } from '@esm-front/shared-ui';
import type { TOrgSubsInvoiceList } from '@esm-front/shared/types';
import { MinusIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';

export default function GenerateInvoicePaymentLink({
	invoice,
}: {
	invoice: TOrgSubsInvoiceList;
}) {
	const { t } = useTranslation();

	if (invoice.status !== 'PENDING') return <MinusIcon />;

	return (
		<Button
			variant="secondary"
			className="border"
			loading={false}
			disabled={invoice.status !== 'PENDING'}
			size="sm"
			onClick={() => {
				if (!invoice.payment_link) {
					toast.info(t('Payment link not found'));
					return;
				}
				window.open(invoice.payment_link, '_blank');
			}}
		>
			{t("To'lov qilish")}
		</Button>
	);
}

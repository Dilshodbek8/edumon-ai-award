import { apiClientInstance, handleApiError } from '@esm-front/shared';
import { Button } from '@esm-front/shared-ui';
import {
	downloadFilePdfFromBase64,
	getDefaultDateRange,
} from '@esm-front/shared/utils';
import { CloudUpload } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { toast } from 'react-toastify';
import useUserStore from '../../../store/useUserDataStore';

export default function ExportTransactionsPdf() {
	const { t } = useTranslation();
	const [isLoading, setIsLoading] = useState(false);
	const { userData } = useUserStore();
	const [filter_type] = useQueryState('filter_type', parseAsString);
	const [selectedCategory] = useQueryState('selectedCategory', parseAsString);
	const [filter_cash] = useQueryState('filter_cash', parseAsString);
	const [from_date] = useQueryState('from_date', parseAsString);
	const [to_date] = useQueryState('to_date', parseAsString);

	const { from_date: defaultFromDate, to_date: defaultToDate } =
		getDefaultDateRange();

	function handExportFile() {
		setIsLoading(true);
		apiClientInstance
			.get('transaction/pdf', {
				params: {
					branch_id: userData?.active_branch_id as string,
					from_date: from_date ? from_date : defaultFromDate?.toISOString(),
					to_date: to_date ? to_date : defaultToDate?.toISOString(),
					cash_register_id: filter_cash,
					transaction_type_id: filter_type,
					transactions_category_id: selectedCategory,
				},
			})
			.then((response) => {
				toast.success(t('File downloaded successfully'));
				downloadFilePdfFromBase64(response.data, 'transactions.pdf');
			})
			.catch((err) => {
				handleApiError(err);
			})
			.finally(() => {
				setIsLoading(false);
			});
	}

	return (
		<Button
			type="button"
			className="w-max"
			onClick={handExportFile}
			icon={<CloudUpload className="h-5 w-5" />}
			size="md"
			loading={isLoading}
		>
			{t('Export')}
		</Button>
	);
}

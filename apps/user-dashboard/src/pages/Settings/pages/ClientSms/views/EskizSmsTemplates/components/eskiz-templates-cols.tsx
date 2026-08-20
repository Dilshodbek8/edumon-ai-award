import type { ExtendedColumnDef } from '@esm-front/shared-ui';
import type { TEskizTemplateList } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';

export default function eskizTemplatesCols() {
	const { t } = useTranslation();

	const cols: ExtendedColumnDef<TEskizTemplateList, string>[] = [
		{
			accessorKey: 'id',
			header: 'ID',
		},
		{
			accessorKey: 'original_text',
			header: t('Original matn'),
		},
	];

	return cols;
}

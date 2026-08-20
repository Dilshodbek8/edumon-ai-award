import { Badge } from '@esm-front/shared-ui';
import type { EntType } from '@esm-front/shared/types';
import { useTranslation } from 'react-i18next';

type Props = {
	readonly lead: EntType;
};

// Archived leads are either plain archived/dropped or already converted to a
// student — converted ones can't be unarchived, so surface that in the list.
export function ConversionStatusBadge({ lead }: Props) {
	const { t } = useTranslation();

	if (lead?.conversion_status === 'CONVERTED') {
		return (
			<Badge className="bg-green-500 text-white">
				{t('Talabaga aylantirilgan')}
			</Badge>
		);
	}

	return <Badge variant="secondary">{t('Arxivlangan')}</Badge>;
}

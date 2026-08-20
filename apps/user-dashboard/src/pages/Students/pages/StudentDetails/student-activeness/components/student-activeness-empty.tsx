import { EmptyPlaceholder } from '@esm-front/shared-ui';
import { ActivityIcon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

export const StudentActivenessEmpty: FC = () => {
	const { t } = useTranslation();

	return (
		<EmptyPlaceholder>
			<EmptyPlaceholder.Icon icon={<ActivityIcon className="h-8 w-8" />} />
			<EmptyPlaceholder.Title>
				{t('Tanlangan davr uchun faollik yozuvlari topilmadi')}
			</EmptyPlaceholder.Title>
			<EmptyPlaceholder.Description>
				{t("Sana oralig'ini yoki guruhni o'zgartirib ko'ring")}
			</EmptyPlaceholder.Description>
		</EmptyPlaceholder>
	);
};

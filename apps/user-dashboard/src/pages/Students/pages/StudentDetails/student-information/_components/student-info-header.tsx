import { Label } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

export function StudentInformationHeader() {
	const { t } = useTranslation();
	return (
		<div className="mt-6 mb-2 border-b pb-2">
			<Label className="mb-5 font-medium xl:text-lg text-base">
				{t("Talaba ma'lumotlari")}
			</Label>
			<p className="mt-2 block xl:text-base text-gray-600 dark:text-foreground text-sm">
				{t("Shu yerdan talaba ma'lumotlarini tahrirlashingiz mumkin")}
			</p>
		</div>
	);
}

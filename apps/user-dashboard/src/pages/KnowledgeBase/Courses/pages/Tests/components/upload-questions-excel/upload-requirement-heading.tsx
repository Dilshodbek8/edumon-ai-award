import { HintCoverInfo } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

const UploadRequirementHeading = () => {
	const { t } = useTranslation();
	return (
		<div className="flex items-center gap-2">
			<h2 className="text-sm">
				{t('Excel fayl')} <span className="text-red-500">*</span>
			</h2>
			<HintCoverInfo>
				<h4 className="text-sm">{t('Excel fayldan savollarni yuklayotganda')}</h4>
				<ol className="list-decimal space-y-2 p-2 w-full">
					<li>{t("Har bir savolda to'g'ri variant bo'lishi kerak")}</li>
					<li>{t("Bitta savolda faqatgina bitta to'g'ri variant bo'ladi")}</li>
				</ol>
			</HintCoverInfo>
		</div>
	);
};

export default UploadRequirementHeading;

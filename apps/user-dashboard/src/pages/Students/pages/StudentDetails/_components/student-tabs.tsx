import { TabsList, TabsTrigger } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

export const StudentLists = () => {
	const { t } = useTranslation();

	const studentTabs = [
		{
			value: 'student-info',
			label: t("Talaba ma'lumotlari"),
		},
		{
			value: 'student-groups',
			label: t('Guruhlar'),
		},
		{
			value: 'student-activeness',
			label: t('Faolligi'),
		},
		{
			value: 'student-comments',
			label: t('Izohlar'),
		},
		{
			value: 'student-payments',
			label: t("To'lovlar"),
		},
		{
			value: 'students-notes',
			label: t('Eslatmalar'),
		},
		{
			value: 'student-coins',
			label: t('Coinlar'),
		},
		{
			value: 'student-discount',
			label: t('Chegirmalar'),
		},
		{
			value: 'student-history',
			label: t('Tarix'),
		},
	];

	return (
		<div className="overflow-hidden">
			<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
				{studentTabs.map((tab) => (
					<TabsTrigger key={tab.value} value={tab.value}>
						{tab.label}
					</TabsTrigger>
				))}
			</TabsList>
		</div>
	);
};

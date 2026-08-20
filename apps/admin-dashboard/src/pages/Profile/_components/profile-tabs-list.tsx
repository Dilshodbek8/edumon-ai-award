import { TabsList, TabsTrigger } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

export function ProfileTabsList() {
	const { t } = useTranslation();
	return (
		<TabsList className="bg-secondary w-max">
			<TabsTrigger value="profile-info">
				{t("Ma'lumotlari o'zgartirish")}
			</TabsTrigger>
			<TabsTrigger value="password">{t("Parolni o'zgartirish")}</TabsTrigger>
		</TabsList>
	);
}

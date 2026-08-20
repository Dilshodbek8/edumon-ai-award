import {
	DynamicBreadcrumbs,
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
	Wrapper,
} from '@esm-front/shared-ui';
import { useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { profileTabParser } from '../../hooks/query-params';
import { ChangePasswordForm } from './_components/change-password-form';
import { ProfileForm } from './_components/personal-info-form';

export default function ProfilePage() {
	const [current, setCurrent] = useQueryState(
		'current',
		profileTabParser.withDefault('profile-info'),
	);
	const { t } = useTranslation();

	return (
		<div>
			<div className="m-4">
				<DynamicBreadcrumbs items={[{ title: t('Profil'), link: '/profile' }]} />
			</div>
			<Wrapper>
				<Tabs
					onValueChange={(value) => setCurrent(value as typeof current)}
					value={current}
				>
					<TabsList className="flex items-start justify-start overflow-y-hidden responsive-mobile:overflow-x-auto md:w-max w-full">
						<TabsTrigger value="profile-info">{t("Profil ma'lumotlari")}</TabsTrigger>

						<TabsTrigger value="password-change">
							{t("Parolni o'zgartirish")}
						</TabsTrigger>
					</TabsList>
					<TabsContent value="profile-info">
						<ProfileForm />
					</TabsContent>
					<TabsContent value="password-change">
						<ChangePasswordForm />
					</TabsContent>
				</Tabs>
			</Wrapper>
		</div>
	);
}

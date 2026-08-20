import {
	DynamicBreadcrumbs,
	Tabs,
	TabsContent,
	Wrapper,
} from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { ChangeOldPasswordForm } from './_components/change-old-password-form';
import { ProfileForm } from './_components/profile-form';
import { ProfileTabsList } from './_components/profile-tabs-list';

export default function ProfilePage() {
	const [current, setCurrent] = useQueryState('current', parseAsString);
	const { t } = useTranslation();

	return (
		<>
			<div className="m-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Profil'),
							link: '/profile',
						},
					]}
				/>
			</div>

			<Wrapper>
				<Tabs
					onValueChange={(value) => {
						setCurrent(value);
					}}
					value={current || 'profile-info'}
				>
					<ProfileTabsList />
					<TabsContent value="profile-info">
						<ProfileForm />
					</TabsContent>
					<TabsContent value="password">
						<ChangeOldPasswordForm />
					</TabsContent>
				</Tabs>
			</Wrapper>
		</>
	);
}

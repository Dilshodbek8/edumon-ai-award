import { Card } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';

export default function SalesSection() {
	const { t } = useTranslation();
	return (
		<div className="mx-auto max-w-full rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 p-6 shadow-md backdrop-blur md:max-w-md dark:from-muted dark:to-background">
			<div className="space-y-3">
				<h2 className="font-medium text-gray-900 text-xl leading-tight dark:text-foreground">
					{t('Daromadni oshirish va brendni himoya qilish')}
				</h2>
				<p className="text-gray-600 text-sm dark:text-muted-foreground">
					{t(
						'Bizning mutaxassislarimiz bilan suhbatni boshlang va Edumon ta’lim muassasalarida hujjatlar va jarayonlarni qanday avtomatlashtirishga yordam berishini bilib oling.',
					)}
				</p>
			</div>

			<div className="mt-6 rounded-2xl bg-white p-4 shadow-sm dark:bg-secondary">
				<div className="grid grid-cols-1 md:grid-cols-2 gap-3">
					<Card className="rounded-lg bg-gray-100 p-4 text-center dark:bg-muted">
						<h3 className="font-medium text-gray-700 text-sm dark:text-muted-foreground">
							{t("Demo uchun so'rovlar")}
						</h3>
						<p className="font-medium text-2xl text-gray-900 dark:text-foreground">
							16 {t('ta')}
						</p>
						<span className="text-gray-500 text-xs dark:text-muted-foreground">
							{t('Bu oy ichida')}
						</span>
					</Card>
					<Card className="rounded-lg bg-gray-100 p-4 text-center dark:bg-muted">
						<h3 className="font-medium text-gray-700 text-sm dark:text-muted-foreground">
							{t("Bizga qo‘shilgan o'quv markazlar")}
						</h3>
						<p className="font-medium text-2xl text-gray-900 dark:text-foreground">
							16 {t('ta')}
						</p>
						<span className="text-gray-500 text-xs dark:text-muted-foreground">
							{t('Bu oy ichida')}
						</span>
					</Card>
				</div>
			</div>

			<div className="mt-6 space-y-2">
				<h3 className="font-medium text-gray-900 text-sm dark:text-foreground">
					{t('Edumon sizga qanday yordam bera oladi?')}
				</h3>
				<ul className="space-y-1 text-gray-600 text-sm dark:text-muted-foreground">
					<li>• {t('Darslar, testlar va hujjatlarni avtomatlashtirish')}</li>
					<li>
						•&nbsp;
						{t(
							"Sun'iy Intellekt yordamida ma’lumotlarni boshqarish va jarayonlarni soddalashtirish",
						)}
					</li>
					<li>• {t('O‘quv markazining moliyaviy oqimlarini optimallashtirish')}</li>
				</ul>
			</div>
		</div>
	);
}

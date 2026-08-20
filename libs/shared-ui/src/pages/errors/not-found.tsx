import { useTranslation } from 'react-i18next';
import { notFound } from '../../assets';
import { buttonVariants } from '../../ui';

export function NotFoundPage() {
	const { t } = useTranslation();
	return (
		<section className="bg-white dark:bg-gray-900">
			<div className="mx-auto max-w-screen-xl px-4 py-8 lg:px-6 lg:py-16">
				<div className="mx-auto flex max-w-screen-sm flex-col items-center justify-center text-center">
					<img src={notFound} alt="not-found-image" />
					<p className="mb-4 font-medium text-3xl text-gray-900 tracking-tight md:text-4xl dark:text-white">
						{t('404 sahifa topilmadi')}
					</p>
					<p className="mb-4 font-medium text-gray-500 text-lg dark:text-gray-400">
						{t(
							"Kechirasiz, biz bu sahifani topa olmadik. Ko'proq ma'lumotlar uchun bosh sahifaga qaytishingiz mumkun",
						)}
						&nbsp;
					</p>
					<a className={buttonVariants({ variant: 'link' })} href="/">
						{t('Bosh sahifa')}
					</a>
				</div>
			</div>
		</section>
	);
}

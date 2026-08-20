'use client';
import { useTranslation } from 'react-i18next';

export default function BlogHeading() {
	const { t } = useTranslation();
	return (
		<div className="mt-20 flex flex-col items-center justify-center gap-4 px-4 text-center">
			<h1 className="font-medium text-2xl md:text-3xl leading-tight sm:text-5xl sm:leading-tight">
				{t('Bloglar')}
			</h1>
			<p className="max-w-xl font-medium text-md text-muted-foreground sm:text-base">
				{t(
					'Foydali ma’lumotlar va tajribali mutaxassislarning maslahatlarini o‘rganing, bilimlaringizni oshiring.',
				)}
			</p>
		</div>
	);
}

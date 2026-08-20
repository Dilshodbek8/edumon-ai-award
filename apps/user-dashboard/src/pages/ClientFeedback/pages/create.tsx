import { ClientFeedbackType } from '@esm-front/shared';
import { DynamicBreadcrumbs } from '@esm-front/shared-ui';
import { MessageSquareWarning } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FeedbackForm } from '../_components/feedback-form';
import { FeedbackTips } from '../_components/feedback-tips';

export default function ClientFeedbackCreatePage() {
	const { t } = useTranslation();
	const [activeType, setActiveType] = useState<ClientFeedbackType>(
		ClientFeedbackType.BUG_REPORT,
	);

	return (
		<div className="relative flex flex-1 flex-col overflow-y-auto">
			{/* soft mesh blob */}
			<div
				aria-hidden
				className="pointer-events-none absolute -top-32 left-1/3 h-72 w-72 rounded-full bg-primary/10 blur-3xl"
			/>
			<div
				aria-hidden
				className="pointer-events-none absolute top-40 -right-20 h-60 w-60 rounded-full bg-sky-400/10 blur-3xl"
			/>

			<div className="relative p-4">
				<DynamicBreadcrumbs
					items={[
						{
							title: t('Fikr-mulohaza va bug hisobotlari'),
							link: '/client-feedback',
						},
						{
							title: t('Yangi murojaat yaratish'),
							link: window.location.pathname,
						},
					]}
				/>
			</div>

			<header className="relative mx-4 mb-4 flex flex-col items-start gap-3 rounded-2xl border bg-card/40 p-5 md:p-6">
				<span className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-primary">
					<MessageSquareWarning className="h-3.5 w-3.5" />
					{t('Yangi murojaat')}
				</span>
				<h1 className="text-2xl font-semibold leading-tight md:text-3xl">
					{t('Bizga nima yozmoqchisiz?')}
				</h1>
				<p className="max-w-2xl text-sm text-muted-foreground md:text-base">
					{t(
						'Har bir murojaat tizimni yaxshilashga yordam beradi. Quyida turini tanlang va imkon qadar batafsil yozing.',
					)}
				</p>
			</header>

			<div className="relative mx-4 mb-6 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_360px]">
				<FeedbackForm mode="create" onTypeChange={setActiveType} />
				<FeedbackTips type={activeType} />
			</div>
		</div>
	);
}

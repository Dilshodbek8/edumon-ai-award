import { ClientFeedbackType } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import { CheckCircle2, Sparkles } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	type?: ClientFeedbackType;
}

type Tip = { title: string; body: string };

const TIPS_BY_TYPE: Record<ClientFeedbackType | 'DEFAULT', Tip[]> = {
	DEFAULT: [
		{
			title: 'Qisqa va aniq sarlavha',
			body: 'Bir qatorda nima haqida ekanligi tushunilsin.',
		},
		{
			title: 'Batafsil tushuntiring',
			body: 'Qachon, qaerda va qanday holatda yuz berganini yozing.',
		},
		{
			title: 'Iloji bo`lsa, skrinshot biriktiring',
			body: 'Vizual misol ko`p hollarda ming so`zdan afzal.',
		},
	],
	[ClientFeedbackType.BUG_REPORT]: [
		{
			title: 'Qaytarish bosqichlari',
			body: '1, 2, 3 ko`rinishidagi ketma-ketlikni keltiring.',
		},
		{
			title: 'Kutilgan vs aslida',
			body: 'Nima bo`lishi kerak edi va nima bo`ldi — ikkalasini yozing.',
		},
		{
			title: 'Brauzer / qurilma',
			body: 'Qaysi qurilma yoki brauzerda yuz berdi — bu juda yordam beradi.',
		},
	],
	[ClientFeedbackType.FEATURE_REQUEST]: [
		{
			title: 'Muammoni ayting',
			body: 'Bu imkoniyat sizga qaysi muammoni hal qiladi?',
		},
		{
			title: 'Foydalanish sahnasi',
			body: 'Real misolda qachon kerak bo`lganini ko`rsating.',
		},
		{
			title: 'Muqobil',
			body: 'Hozir buni qanday qilib chetlab o`tyapsiz?',
		},
	],
	[ClientFeedbackType.COMPLAINT]: [
		{
			title: 'Holat va vaqt',
			body: 'Qachon va qayerda yuz berdi — birinchi navbatda yozing.',
		},
		{
			title: 'Hissiyot emas, fakt',
			body: 'Tushunarliroq bo`lishi uchun obyektiv tasvirlang.',
		},
		{
			title: 'Nimani kutyapsiz',
			body: 'Sizning fikringizcha, qanday yechim adolatli bo`ladi?',
		},
	],
	[ClientFeedbackType.GENERAL_FEEDBACK]: [
		{
			title: 'Bir gap bilan boshlang',
			body: 'Asosiy fikrni birinchi qatorda bering.',
		},
		{
			title: 'Misol bilan davom eting',
			body: 'Aniq holat yoki kuzatuv — fikrni jonlantiradi.',
		},
		{
			title: 'Tavsif erkin',
			body: 'Maqtov yoki taklif — qaysi shaklda bo`lsa ham qabul.',
		},
	],
};

export const FeedbackTips: FC<Props> = ({ type }) => {
	const { t } = useTranslation();
	const tips = TIPS_BY_TYPE[type ?? 'DEFAULT'];

	return (
		<aside
			className={cn(
				'relative h-fit rounded-xl border bg-card/40 p-5 lg:sticky lg:top-4 lg:self-start',
			)}
		>
			<div
				aria-hidden
				className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl"
			>
				<div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-primary/10 blur-2xl" />
			</div>
			<div className="relative flex flex-col gap-4">
				<div className="flex items-center gap-2">
					<span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary">
						<Sparkles className="h-4 w-4" />
					</span>
					<h3 className="text-sm font-semibold text-foreground">
						{t('Yaxshi murojaatga maslahatlar')}
					</h3>
				</div>

				<ul className="flex flex-col gap-3">
					{tips.map((tip) => (
						<li key={tip.title} className="flex items-start gap-2.5">
							<CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-primary" />
							<div className="flex flex-col">
								<span className="text-sm font-medium leading-tight break-words">
									{t(tip.title)}
								</span>
								<span className="text-xs leading-relaxed text-muted-foreground break-words">
									{t(tip.body)}
								</span>
							</div>
						</li>
					))}
				</ul>

				<div className="mt-2 rounded-lg border border-dashed border-border bg-background/40 p-3 text-xs text-muted-foreground">
					{t(
						'Sizning fikringiz har birimiz uchun muhim. Biz har bir murojaatni o`qib chiqamiz.',
					)}
				</div>
			</div>
		</aside>
	);
};

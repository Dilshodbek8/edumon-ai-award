import { useVocabularySettingsControllerGetVocabularySettings } from '@esm-front/shared';
import {
	Button,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	Collapsible,
	CollapsibleContent,
	CollapsibleTrigger,
	Dialog,
	DialogContent,
	DialogTrigger,
	FullScreenLoader,
	HintCoverInfo,
	Input,
	Label,
	Switch,
} from '@esm-front/shared-ui';
import {
	ArrowRight,
	BookOpen,
	Check,
	ChevronDown,
	ChevronUp,
	Coffee,
	Info,
	Save,
	Settings2,
	Target,
	Zap,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useUserStore from '../../../../../../store/useUserDataStore';
import { useVocabularySettingsSubmit } from './hooks/useVocabularySettingsSubmit';
import { formatInterval } from '@esm-front/shared-ui';

interface Preset {
	key: string;
	label: string;
	description: string;
	icon: React.ReactNode;
	graduating: number;
	easy: number;
	newCards: number;
	maxReviews: number;
	ease: number;
	modifier: number;
	easyBonus: number;
}

const PRESETS: Preset[] = [
	{
		key: 'relaxed',
		label: 'Oson',
		description: "Kamroq takrorlash, ko'proq dam olish",
		icon: <Coffee className="h-6 w-6" />,
		graduating: 7,
		easy: 14,
		newCards: 10,
		maxReviews: 100,
		ease: 2800,
		modifier: 1.2,
		easyBonus: 1.5,
	},
	{
		key: 'standard',
		label: 'Standart',
		description: "Muvozanatli o'rganish rejimi",
		icon: <Target className="h-6 w-6" />,
		graduating: 4,
		easy: 7,
		newCards: 20,
		maxReviews: 200,
		ease: 2500,
		modifier: 1.0,
		easyBonus: 1.3,
	},
	{
		key: 'intensive',
		label: 'Intensiv',
		description: "Ko'proq takrorlash, tezroq o'zlashtirish",
		icon: <Zap className="h-6 w-6" />,
		graduating: 2,
		easy: 4,
		newCards: 30,
		maxReviews: 300,
		ease: 2200,
		modifier: 0.8,
		easyBonus: 1.2,
	},
];

// Project how a card's interval grows if the student keeps pressing the SAME
// button. Mirrors the backend calculateSM2 per-button multipliers so the
// preview reacts to easy_bonus / hard_interval / interval_modifier changes:
//   Good: interval × ease × modifier      (first = graduating interval)
//   Easy: interval × ease × modifier × easyBonus   (first = easy interval)
//   Hard: interval × hardInterval          (first = ½ graduating, min 1)
function computePreviewSchedules(
	graduatingInterval: number,
	easyIntervalDays: number,
	startingEase: number,
	intervalModifier: number,
	easyBonus: number,
	hardInterval: number,
): { good: string[]; easy: string[]; hard: string[] } {
	const ease = startingEase / 1000;
	const project = (start: number, next: (i: number) => number): string[] => {
		const steps: string[] = [];
		let interval = Math.max(1, start);
		for (let i = 0; i < 5; i++) {
			steps.push(formatInterval(Math.round(interval)));
			interval = next(interval);
		}
		return steps;
	};
	return {
		good: project(graduatingInterval, (i) => i * ease * intervalModifier),
		easy: project(
			easyIntervalDays,
			(i) => i * ease * intervalModifier * easyBonus,
		),
		hard: project(
			Math.max(1, Math.round(graduatingInterval * 0.5)),
			(i) => i * hardInterval,
		),
	};
}

export default function VocabularySettings() {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const orgId = userData?.active_org_id as string;

	const { data: settings, isLoading } =
		useVocabularySettingsControllerGetVocabularySettings(
			{ org_id: orgId },
			{
				query: {
					enabled: !!orgId,
				},
			},
		);

	const { onSubmit, isPending } = useVocabularySettingsSubmit();

	// TYPE 1: Lesson Review Settings
	const [lessonSteps, setLessonSteps] = useState('1,10,1440,4320,10080');
	const [lessonMasteryReviews, setLessonMasteryReviews] = useState(3);
	const [lessonMasteryDays, setLessonMasteryDays] = useState(7);

	// Daily Limits
	const [newCardsPerDay, setNewCardsPerDay] = useState(20);
	const [maxReviewsPerDay, setMaxReviewsPerDay] = useState(200);
	const [maxCourseReviews, setMaxCourseReviews] = useState(150);

	// TYPE 2: Course Review Settings
	const [graduatingInterval, setGraduatingInterval] = useState(4);
	const [easyInterval, setEasyInterval] = useState(7);
	const [startingEase, setStartingEase] = useState(2500);
	const [maximumInterval, setMaximumInterval] = useState(365);

	// Algorithm Modifiers
	const [intervalModifier, setIntervalModifier] = useState(1.0);
	const [easyBonus, setEasyBonus] = useState(1.3);
	const [hardInterval, setHardInterval] = useState(1.2);
	const [lapseSteps, setLapseSteps] = useState('10');
	const [leechThreshold, setLeechThreshold] = useState(8);
	const [enableFuzz, setEnableFuzz] = useState(true);

	// Advanced section toggle
	const [advancedOpen, setAdvancedOpen] = useState(false);

	// Load settings when data is available
	useEffect(() => {
		if (settings) {
			setLessonSteps(
				settings.lesson_steps_minutes?.join(',') || '1,10,1440,4320,10080',
			);
			setLessonMasteryReviews(settings.lesson_mastery_required_reviews ?? 3);
			setLessonMasteryDays(settings.lesson_mastery_required_days ?? 7);
			setNewCardsPerDay(settings.new_cards_per_day ?? 20);
			setMaxReviewsPerDay(settings.max_reviews_per_day ?? 200);
			setMaxCourseReviews(settings.max_course_reviews ?? 150);
			setGraduatingInterval(settings.graduating_interval_days ?? 4);
			setEasyInterval(settings.easy_interval_days ?? 7);
			setStartingEase(settings.starting_ease ?? 2500);
			setMaximumInterval(settings.maximum_interval_days ?? 365);
			setIntervalModifier(settings.interval_modifier ?? 1.0);
			setEasyBonus(settings.easy_bonus ?? 1.3);
			setHardInterval(settings.hard_interval ?? 1.2);
			setLapseSteps(settings.lapse_steps_minutes?.join(',') || '10');
			setLeechThreshold(settings.leech_threshold ?? 8);
			setEnableFuzz(settings.enable_fuzz ?? true);
		}
	}, [settings]);

	const handleSave = () => {
		const payload = {
			org_id: orgId,
			lesson_steps_minutes: lessonSteps.split(',').map(Number),
			lesson_mastery_required_reviews: lessonMasteryReviews,
			lesson_mastery_required_days: lessonMasteryDays,
			new_cards_per_day: newCardsPerDay,
			max_reviews_per_day: maxReviewsPerDay,
			max_course_reviews: maxCourseReviews,
			graduating_interval_days: graduatingInterval,
			easy_interval_days: easyInterval,
			starting_ease: startingEase,
			maximum_interval_days: maximumInterval,
			interval_modifier: intervalModifier,
			easy_bonus: easyBonus,
			hard_interval: hardInterval,
			lapse_steps_minutes: lapseSteps.split(',').map(Number),
			leech_threshold: leechThreshold,
			enable_fuzz: enableFuzz,
		};

		onSubmit(settings?.id, payload);
	};

	// Detect active preset
	const activePreset = useMemo(() => {
		return (
			PRESETS.find(
				(p) =>
					p.graduating === graduatingInterval &&
					p.easy === easyInterval &&
					p.newCards === newCardsPerDay &&
					p.maxReviews === maxReviewsPerDay &&
					p.ease === startingEase &&
					p.modifier === intervalModifier &&
					p.easyBonus === easyBonus,
			)?.key ?? null
		);
	}, [
		graduatingInterval,
		easyInterval,
		newCardsPerDay,
		maxReviewsPerDay,
		startingEase,
		intervalModifier,
		easyBonus,
	]);

	const applyPreset = (preset: Preset) => {
		setGraduatingInterval(preset.graduating);
		setEasyInterval(preset.easy);
		setNewCardsPerDay(preset.newCards);
		setMaxReviewsPerDay(preset.maxReviews);
		setStartingEase(preset.ease);
		setIntervalModifier(preset.modifier);
		setEasyBonus(preset.easyBonus);
	};

	// Visual preview — Good / Easy / Hard projections
	const previewSchedules = useMemo(
		() =>
			computePreviewSchedules(
				graduatingInterval,
				easyInterval,
				startingEase,
				intervalModifier,
				easyBonus,
				hardInterval,
			),
		[
			graduatingInterval,
			easyInterval,
			startingEase,
			intervalModifier,
			easyBonus,
			hardInterval,
		],
	);

	if (isLoading) {
		return <FullScreenLoader />;
	}

	return (
		<div className="space-y-6 p-4">
			<div className="flex items-start justify-between">
				<div>
					<h2 className="text-2xl font-bold tracking-tight">
						{t("Lug'at o'rganish sozlamalari")}
					</h2>
					<p className="text-muted-foreground">
						{t("Tashkilot uchun lug'at o'rganish parametrlarini sozlang")}
					</p>
				</div>
				<Dialog>
					<DialogTrigger asChild>
						<Button variant="outline" size="sm" className="gap-2">
							<Info className="h-4 w-4" />
							{t('Algoritm haqida')}
						</Button>
					</DialogTrigger>
					<DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
						<div className="space-y-6 pr-4">
							<div className="flex items-center gap-3">
								<div className="bg-primary/10 rounded-lg p-2">
									<BookOpen className="text-primary h-6 w-6" />
								</div>
								<div>
									<h3 className="text-lg font-semibold">
										{t('Intervalli takrorlash algoritmi (SM-2)')}
									</h3>
									<p className="text-muted-foreground text-sm">
										{t('Ilmiy asoslangan xotira mustahkamlash tizimi')}
									</p>
								</div>
							</div>

							<div className="space-y-4">
								<div className="rounded-lg border p-4">
									<h4 className="mb-2 font-medium">{t('Qanday ishlaydi?')}</h4>
									<p className="text-muted-foreground text-sm leading-relaxed">
										{t(
											"Tizim har bir so'zni talaba qanchalik yaxshi bilishiga qarab turli vaqt oralig'ida takrorlaydi. Yaxshi bilgan so'zlar kamroq, qiyin so'zlar ko'proq takrorlanadi. Bu usul \"unutish egri chizig'i\" ga asoslangan — inson ma'lumotni vaqt o'tishi bilan unutadi, lekin har safar takrorlashda xotira mustahkamlanadi.",
										)}
									</p>
								</div>

								<div className="rounded-lg border p-4">
									<h4 className="mb-2 font-medium">{t('Ikki bosqichli tizim')}</h4>
									<div className="space-y-3">
										<div>
											<p className="text-sm font-medium">
												{t("1-bosqich: Dars ichida o'zlashtirish")}
											</p>
											<p className="text-muted-foreground text-sm leading-relaxed">
												{t(
													"Yangi so'z birinchi marta ko'rsatilganda, qisqa muddatli takrorlar boshlanadi (masalan: 1 daqiqa, 10 daqiqa, 1 kun). Talaba belgilangan miqdorda ketma-ket \"Yaxshi\" deb baholasa, so'z 2-bosqichga o'tadi.",
												)}
											</p>
										</div>
										<div>
											<p className="text-sm font-medium">
												{t('2-bosqich: Uzoq muddatli takrorlash')}
											</p>
											<p className="text-muted-foreground text-sm leading-relaxed">
												{t(
													'So\'z endi kunlab, haftalab, oylab oraliqda takrorlanadi. Har safar "Yaxshi" deb baholansa, keyingi takrorlash muddati uzayadi. "Qiyin" deb baholansa — interval qisqaradi.',
												)}
											</p>
										</div>
									</div>
								</div>

								<div className="rounded-lg border p-4">
									<h4 className="mb-2 font-medium">{t('Baholash tugmalari')}</h4>
									<div className="space-y-2 text-sm">
										<div className="flex gap-2">
											<span className="bg-destructive/10 text-destructive rounded px-2 py-0.5 font-medium">
												{t('Yana')}
											</span>
											<span className="text-muted-foreground">
												{t("So'zni umuman bilmadim — boshidan takrorlanadi")}
											</span>
										</div>
										<div className="flex gap-2">
											<span className="rounded bg-orange-100 px-2 py-0.5 font-medium text-orange-700 dark:bg-orange-900/30 dark:text-orange-400">
												{t('Qiyin')}
											</span>
											<span className="text-muted-foreground">
												{t('Esladim, lekin qiynaldim — interval biroz qisqaradi')}
											</span>
										</div>
										<div className="flex gap-2">
											<span className="rounded bg-green-100 px-2 py-0.5 font-medium text-green-700 dark:bg-green-900/30 dark:text-green-400">
												{t('Yaxshi')}
											</span>
											<span className="text-muted-foreground">
												{t("Normal esladim — interval standart o'sadi")}
											</span>
										</div>
										<div className="flex gap-2">
											<span className="rounded bg-blue-100 px-2 py-0.5 font-medium text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
												{t('Oson')}
											</span>
											<span className="text-muted-foreground">
												{t("Juda oson esladim — interval tezroq o'sadi")}
											</span>
										</div>
									</div>
								</div>

								<div className="rounded-lg border p-4">
									<h4 className="mb-2 font-medium">
										{t('Asosiy parametrlar tushuntirishi')}
									</h4>
									<div className="space-y-3 text-sm">
										<div>
											<p className="font-medium">
												{t('Birinchi takrorlash (graduating interval)')}
											</p>
											<p className="text-muted-foreground">
												{t(
													"\"Yaxshi\" deb baholanganda, so'z necha kundan keyin qayta ko'rsatiladi. Masalan: 4 kun degani — so'z 4 kundan keyin yana paydo bo'ladi.",
												)}
											</p>
										</div>
										<div>
											<p className="font-medium">
												{t("Oson so'zlar intervali (easy interval)")}
											</p>
											<p className="text-muted-foreground">
												{t(
													'"Oson" deb baholanganda beriladigan uzunroq interval. Bu orqali oson so\'zlar kamroq ko\'rsatiladi.',
												)}
											</p>
										</div>
										<div>
											<p className="font-medium">
												{t("Intervallar o'sish tezligi (starting ease)")}
											</p>
											<p className="text-muted-foreground">
												{t(
													'Har safar "Yaxshi" deb baholanganda interval necha barobarga oshadi. 250% = har safar 2.5 barobar. Yuqori qiymat = kamroq takrorlash, past qiymat = ko\'proq takrorlash.',
												)}
											</p>
										</div>
										<div>
											<p className="font-medium">
												{t('Global tezlashtirish/sekinlashtirish (interval modifier)')}
											</p>
											<p className="text-muted-foreground">
												{t(
													"Barcha intervallarni bir vaqtda sozlash. 1.0 = standart. 0.8 = barcha intervallar 20% qisqaroq (ko'proq takrorlash). 1.2 = barcha intervallar 20% uzunroq (kamroq takrorlash).",
												)}
											</p>
										</div>
										<div>
											<p className="font-medium">{t('Kunlik limitlar')}</p>
											<p className="text-muted-foreground">
												{t(
													'"Yangi kartochkalar" — kuniga nechta yangi so\'z o\'rgatiladi. "Maksimal takrorlar" — kuniga jami nechta kartochka ko\'rsatiladi. Bu limitlar talabalar charchab qolmasligini ta\'minlaydi.',
												)}
											</p>
										</div>
										<div>
											<p className="font-medium">
												{t('Qiyin kartochka chegarasi (leech threshold)')}
											</p>
											<p className="text-muted-foreground">
												{t(
													"Agar talaba bitta so'zni ko'p marta unutsa (masalan, 8 marta), tizim bu so'zni \"qiyin\" deb belgilaydi. Bu o'qituvchiga qaysi so'zlar muammoli ekanini ko'rsatadi.",
												)}
											</p>
										</div>
									</div>
								</div>

								<div className="bg-muted/50 rounded-lg p-4">
									<h4 className="mb-2 font-medium">{t('Misol')}</h4>
									<p className="text-muted-foreground text-sm leading-relaxed">
										{t(
											'Standart sozlamalarda "apple" so\'zini o\'rganayotgan talaba: Birinchi ko\'rish → 1 daqiqadan keyin takror → 10 daqiqadan keyin takror → Ertasi kuni takror → Agar "Yaxshi" deb baholasa → 4 kundan keyin → 10 kundan keyin → 25 kundan keyin → 2 oydan keyin... Har safar muvaffaqiyatli eslaganda, keyingi takrorlash muddati uzayib boradi.',
										)}
									</p>
								</div>
							</div>
						</div>
					</DialogContent>
				</Dialog>
			</div>

			{/* Preset Modes */}
			<div className="grid grid-cols-1 gap-4 md:grid-cols-3">
				{PRESETS.map((preset) => {
					const isActive = activePreset === preset.key;
					return (
						<Card
							key={preset.key}
							className={`relative cursor-pointer transition-all hover:shadow-md ${
								isActive
									? 'border-primary ring-primary/20 ring-2'
									: 'hover:border-primary/50'
							}`}
							onClick={() => applyPreset(preset)}
						>
							{isActive && (
								<div className="bg-primary absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full">
									<Check className="h-4 w-4 text-white" />
								</div>
							)}
							<CardHeader className="pb-2">
								<div className="flex items-center gap-3">
									<div
										className={`rounded-lg p-2 ${
											isActive
												? 'bg-primary/10 text-primary'
												: 'bg-muted text-muted-foreground'
										}`}
									>
										{preset.icon}
									</div>
									<div>
										<CardTitle className="text-lg">{t(preset.label)}</CardTitle>
										<CardDescription>{t(preset.description)}</CardDescription>
									</div>
								</div>
							</CardHeader>
							<CardContent className="pt-0">
								<div className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 text-xs">
									<span>
										{t('Yangi')}: {preset.newCards}/{t('kun')}
									</span>
									<span>
										{t('Takror')}: {preset.maxReviews}/{t('kun')}
									</span>
									<span>
										{t('Interval')}: {preset.graduating} {t('kun')}
									</span>
								</div>
							</CardContent>
						</Card>
					);
				})}
			</div>

			{/* Visual Preview */}
			<Card>
				<CardHeader className="pb-3">
					<CardTitle className="text-base">
						{t("Takrorlash jadvali ko'rinishi")}
					</CardTitle>
					<CardDescription>
						{t(
							"Har bir baholash tugmasi so'zni qachon qayta ko'rsatishini belgilaydi (bir xil tugmani ketma-ket bossangiz)",
						)}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-3">
					{(
						[
							// "Yana" (Again) is not a growing schedule — it RESETS the card
							// to a short relearning step, so it's shown distinctly.
							{
								key: 'again',
								label: t('Yana'),
								reset: true,
								steps: [`${Number(lapseSteps.split(',')[0]) || 10} ${t('daqiqa')}`],
								badge: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
								chip: 'bg-muted text-muted-foreground',
							},
							{
								key: 'hard',
								label: t('Qiyin'),
								reset: false,
								steps: previewSchedules.hard,
								badge:
									'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
								chip: 'bg-muted text-muted-foreground',
							},
							{
								key: 'good',
								label: t('Yaxshi'),
								reset: false,
								steps: previewSchedules.good,
								badge:
									'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
								chip: 'bg-primary/10 text-primary',
							},
							{
								key: 'easy',
								label: t('Oson'),
								reset: false,
								steps: previewSchedules.easy,
								badge:
									'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
								chip: 'bg-muted text-muted-foreground',
							},
						] as const
					).map((row) => (
						<div key={row.key} className="flex flex-wrap items-center gap-2">
							<span
								className={`w-16 shrink-0 rounded px-2 py-0.5 text-center text-xs font-medium ${row.badge}`}
							>
								{row.label}
							</span>
							{row.steps.map((step, i) => (
								<div key={i} className="flex items-center gap-2">
									<div
										className={`rounded-lg px-3 py-1.5 text-sm font-medium ${row.chip}`}
									>
										{step}
									</div>
									{i < row.steps.length - 1 && (
										<ArrowRight className="text-muted-foreground h-4 w-4" />
									)}
								</div>
							))}
							{row.reset && (
								<span className="text-muted-foreground text-xs">
									↺ {t('boshidan boshlanadi')}
								</span>
							)}
						</div>
					))}
				</CardContent>
			</Card>

			{/* Basic Settings: Daily Limits */}
			<Card>
				<CardHeader>
					<CardTitle>{t('Kunlik limitlar')}</CardTitle>
					<CardDescription>
						{t("Kuniga o'rganiladigan va takrorlanadigan kartochkalar soni")}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<Label htmlFor="new-cards">{t('Kuniga yangi kartochkalar')}</Label>
								<HintCoverInfo
									suggestText={t(
										"Kuniga o'rganiladigan yangi kartochkalar soni. Barcha talabalar uchun standart maksimal limit. Kognitiv ortiqcha yuklanishni oldini oladi.",
									)}
								/>
							</div>
							<Input
								id="new-cards"
								type="number"
								value={newCardsPerDay}
								onChange={(e) => setNewCardsPerDay(Number(e.target.value))}
								min={1}
								max={100}
							/>
						</div>
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<Label htmlFor="max-reviews">{t('Kuniga maksimal takrorlar')}</Label>
								<HintCoverInfo
									suggestText={t(
										'Kuniga takrorlanadigan kartochkalar soni (barcha turlar). Barcha talabalar uchun standart maksimal limit. Charchashning oldini oladi.',
									)}
								/>
							</div>
							<Input
								id="max-reviews"
								type="number"
								value={maxReviewsPerDay}
								onChange={(e) => setMaxReviewsPerDay(Number(e.target.value))}
								min={10}
								max={500}
							/>
						</div>
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<Label htmlFor="max-course-reviews">
									{t('Kurs takrorlari limiti')}
								</Label>
								<HintCoverInfo
									suggestText={t(
										"Bitta kurs bo'yicha kuniga maksimal takrorlar soni (talabalar uchun). Talaba bir kursga haddan tashqari ko'p vaqt sarflamasligini ta'minlaydi.",
									)}
								/>
							</div>
							<Input
								id="max-course-reviews"
								type="number"
								value={maxCourseReviews}
								onChange={(e) => setMaxCourseReviews(Number(e.target.value))}
								min={10}
								max={500}
							/>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Basic Settings: Review Intervals */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Settings2 className="h-5 w-5" />
						{t('Takrorlash intervallari')}
					</CardTitle>
					<CardDescription>
						{t("So'zlar qancha vaqt oralig'ida takrorlanishini belgilaydi")}
					</CardDescription>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="grid grid-cols-3 gap-4">
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<Label htmlFor="graduating-interval">
									{t('Birinchi takrorlash (kunlarda)')}
								</Label>
								<HintCoverInfo
									suggestText={t(
										'"Yaxshi" deb baholasangiz, necha kundan keyin yana ko\'rsatiladi',
									)}
								/>
							</div>
							<Input
								id="graduating-interval"
								type="number"
								value={graduatingInterval}
								onChange={(e) => setGraduatingInterval(Number(e.target.value))}
								min={1}
								max={30}
							/>
							<p className="text-muted-foreground text-xs">
								{t('"Yaxshi" tugmasini bosganda')}
							</p>
						</div>
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<Label htmlFor="easy-interval">
									{t("Oson so'zlar intervali (kunlarda)")}
								</Label>
								<HintCoverInfo
									suggestText={t(
										'"Oson" deb baholasangiz, necha kundan keyin yana ko\'rsatiladi',
									)}
								/>
							</div>
							<Input
								id="easy-interval"
								type="number"
								value={easyInterval}
								onChange={(e) => setEasyInterval(Number(e.target.value))}
								min={1}
								max={30}
							/>
							<p className="text-muted-foreground text-xs">
								{t('"Oson" tugmasini bosganda')}
							</p>
						</div>
						<div className="space-y-2">
							<div className="flex items-center gap-2">
								<Label htmlFor="max-interval">
									{t('Maksimal interval (kunlarda)')}
								</Label>
								<HintCoverInfo
									suggestText={t(
										"Takrorlar orasidagi maksimal kunlar (1 yilda chegaralangan). Talabalar kamida yiliga bir marta takrorlashini ta'minlaydi.",
									)}
								/>
							</div>
							<Input
								id="max-interval"
								type="number"
								value={maximumInterval}
								onChange={(e) => setMaximumInterval(Number(e.target.value))}
								min={30}
								max={3650}
							/>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Advanced Settings */}
			<Collapsible open={advancedOpen} onOpenChange={setAdvancedOpen}>
				<CollapsibleTrigger asChild>
					<Button variant="outline" className="w-full justify-between">
						<span className="flex items-center gap-2">
							<Settings2 className="h-4 w-4" />
							{t('Kengaytirilgan sozlamalar')}
						</span>
						{advancedOpen ? (
							<ChevronUp className="h-4 w-4" />
						) : (
							<ChevronDown className="h-4 w-4" />
						)}
					</Button>
				</CollapsibleTrigger>

				<CollapsibleContent className="space-y-6 pt-4">
					{/* Lesson Settings */}
					<Card>
						<CardHeader>
							<CardTitle>{t('Dars takrorlash sozlamalari')}</CardTitle>
							<CardDescription>
								{t("Yangi o'rganilgan so'zlarni mustahkamlash uchun sozlamalar")}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="space-y-2">
								<div className="flex items-center gap-2">
									<Label htmlFor="lesson-steps">
										{t('Dars takrorlash qadamlari (daqiqalarda)')}
									</Label>
									<HintCoverInfo
										suggestText={t(
											"O'rganish jarayonidagi takrorlash intervallari. Masalan: [1, 10, 1440, 4320, 10080] = 1 daqiqa → 10 daqiqa → 1 kun → 3 kun → 7 kun.",
										)}
									/>
								</div>
								<Input
									id="lesson-steps"
									value={lessonSteps}
									onChange={(e) => setLessonSteps(e.target.value)}
									placeholder="1,10,1440,4320,10080"
								/>
								<p className="text-sm text-muted-foreground">
									{t('Vergul bilan ajratilgan qiymatlar. Masalan: 1,10,1440,4320,10080')}
								</p>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="mastery-reviews">
											{t('Talab qilinadigan muvaffaqiyatli takrorlar')}
										</Label>
										<HintCoverInfo
											suggestText={t(
												"Uzoq muddatli takrorlashga o'tish uchun kerak bo'lgan ketma-ket muvaffaqiyatli takrorlar soni.",
											)}
										/>
									</div>
									<Input
										id="mastery-reviews"
										type="number"
										value={lessonMasteryReviews}
										onChange={(e) => setLessonMasteryReviews(Number(e.target.value))}
										min={1}
										max={10}
									/>
								</div>
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="mastery-days">{t('Minimal kunlar soni')}</Label>
										<HintCoverInfo
											suggestText={t(
												"Uzoq muddatli takrorlashga o'tishdan oldin o'tishi kerak bo'lgan minimal kunlar soni.",
											)}
										/>
									</div>
									<Input
										id="mastery-days"
										type="number"
										value={lessonMasteryDays}
										onChange={(e) => setLessonMasteryDays(Number(e.target.value))}
										min={1}
										max={30}
									/>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Algorithm Settings */}
					<Card>
						<CardHeader>
							<CardTitle>{t('Algoritm sozlamalari')}</CardTitle>
							<CardDescription>
								{t('Takrorlash algoritmining ichki parametrlari')}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="starting-ease">
											{t("Intervallar o'sish tezligi")}
										</Label>
										<HintCoverInfo
											suggestText={t(
												"Yuqori = kamroq takrorlash, Past = ko'proq takrorlash (130%-400%)",
											)}
										/>
									</div>
									<Input
										id="starting-ease"
										type="number"
										value={startingEase}
										onChange={(e) => setStartingEase(Number(e.target.value))}
										min={1300}
										max={4000}
										step={50}
									/>
									<p className="text-sm text-muted-foreground">
										{t("1300-4000 oralig'ida (130%-400%)")}
									</p>
								</div>
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="interval-modifier">
											{t('Global tezlashtirish/sekinlashtirish')}
										</Label>
										<HintCoverInfo
											suggestText={t(
												"1.0 = standart, <1.0 = ko'proq takrorlash, >1.0 = kamroq takrorlash",
											)}
										/>
									</div>
									<Input
										id="interval-modifier"
										type="number"
										value={intervalModifier}
										onChange={(e) => setIntervalModifier(Number(e.target.value))}
										min={0.5}
										max={2.0}
										step={0.1}
									/>
								</div>
							</div>

							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="easy-bonus">{t('Oson bonus')}</Label>
										<HintCoverInfo
											suggestText={t(
												"'Oson' tugmasini bosganda interval ko'paytiruvchisi. Yuqori = oson kartochkalar uchun kattaroq sakrashlar.",
											)}
										/>
									</div>
									<Input
										id="easy-bonus"
										type="number"
										value={easyBonus}
										onChange={(e) => setEasyBonus(Number(e.target.value))}
										min={1.0}
										max={2.0}
										step={0.1}
									/>
								</div>
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="hard-interval">{t('Qiyin interval')}</Label>
										<HintCoverInfo
											suggestText={t(
												"'Qiyin' tugmasini bosganda interval ko'paytiruvchisi. Past = qiyin kartochkalar uchun ko'proq mashq.",
											)}
										/>
									</div>
									<Input
										id="hard-interval"
										type="number"
										value={hardInterval}
										onChange={(e) => setHardInterval(Number(e.target.value))}
										min={1.0}
										max={2.0}
										step={0.1}
									/>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Lapse Settings */}
					<Card>
						<CardHeader>
							<CardTitle>{t("Unutilgan so'zlar sozlamalari")}</CardTitle>
							<CardDescription>
								{t("So'z unutilganda qayta o'rganish parametrlari")}
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="lapse-steps">
											{t("Qayta o'rganish qadamlari (daqiqalarda)")}
										</Label>
										<HintCoverInfo
											suggestText={t(
												"Talaba kartochkani unutganda qayta o'rganish qadamlari. [10] = 10 daqiqadan keyin yana takrorlash.",
											)}
										/>
									</div>
									<Input
										id="lapse-steps"
										value={lapseSteps}
										onChange={(e) => setLapseSteps(e.target.value)}
										placeholder="10"
									/>
								</div>
								<div className="space-y-2">
									<div className="flex items-center gap-2">
										<Label htmlFor="leech-threshold">
											{t('Qiyin kartochka chegarasi')}
										</Label>
										<HintCoverInfo
											suggestText={t(
												"Kartochkani 'qiyin' deb belgilashdan oldin necha marta unutish kerak.",
											)}
										/>
									</div>
									<Input
										id="leech-threshold"
										type="number"
										value={leechThreshold}
										onChange={(e) => setLeechThreshold(Number(e.target.value))}
										min={1}
										max={20}
									/>
								</div>
							</div>

							<div className="flex items-center justify-between rounded-lg border p-4">
								<div className="space-y-0.5">
									<div className="flex items-center gap-2">
										<Label htmlFor="enable-fuzz">{t('Tasodifiylikni yoqish')}</Label>
										<HintCoverInfo
											suggestText={t(
												"Intervallarga ±10% tasodifiylik qo'shadi. Barcha kartochkalarning bir kunda to'planishini oldini oladi.",
											)}
										/>
									</div>
									<p className="text-sm text-muted-foreground">
										{t("Intervallarga ±10% tasodifiy o'zgarish qo'shish")}
									</p>
								</div>
								<Switch
									id="enable-fuzz"
									checked={enableFuzz}
									onCheckedChange={setEnableFuzz}
								/>
							</div>
						</CardContent>
					</Card>
				</CollapsibleContent>
			</Collapsible>

			{/* Save Button */}
			<div className="flex justify-end">
				<Button
					size="lg"
					onClick={handleSave}
					loading={isPending}
					disabled={!orgId}
				>
					<Save className="mr-2 h-4 w-4" />
					{t('Sozlamalarni saqlash')}
				</Button>
			</div>
		</div>
	);
}

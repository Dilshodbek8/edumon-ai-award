import { AiActionType } from '@esm-front/shared';
import {
	BookOpenText,
	ClipboardCheck,
	FileQuestion,
	Image as ImageIcon,
	Lightbulb,
	type LucideIcon,
	TrendingUp,
} from 'lucide-react';

/**
 * The configurable AI actions, in display order. Labels/descriptions are i18n
 * keys (Uzbek source strings); translations live in the locale files. Each
 * action carries an icon + accent classes so the settings read as a control
 * panel rather than a flat list.
 */
export const AI_ACTIONS: ReadonlyArray<{
	action: AiActionType;
	labelKey: string;
	descKey: string;
	icon: LucideIcon;
	iconClass: string;
}> = [
	{
		action: AiActionType.TEST_GENERATION,
		labelKey: 'Test generatsiyasi',
		descKey: 'AI yordamida test savollarini yaratish',
		icon: FileQuestion,
		iconClass:
			'bg-indigo-500/10 text-indigo-600 dark:bg-indigo-400/10 dark:text-indigo-400',
	},
	{
		action: AiActionType.VOCABULARY_GENERATION,
		labelKey: "Lug'at generatsiyasi",
		descKey: "AI yordamida lug'at kartochkalarini yaratish",
		icon: BookOpenText,
		iconClass:
			'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/10 dark:text-emerald-400',
	},
	{
		action: AiActionType.VOCABULARY_SUGGESTIONS,
		labelKey: "Lug'at takliflari",
		descKey: "Mavzu bo'yicha lug'at so'zlarini taklif qilish",
		icon: Lightbulb,
		iconClass:
			'bg-amber-500/10 text-amber-600 dark:bg-amber-400/10 dark:text-amber-400',
	},
	{
		action: AiActionType.HOMEWORK_CHECK,
		labelKey: 'Uy vazifasini tekshirish',
		descKey: 'AI yordamida uy vazifasini baholash',
		icon: ClipboardCheck,
		iconClass:
			'bg-rose-500/10 text-rose-600 dark:bg-rose-400/10 dark:text-rose-400',
	},
	{
		action: AiActionType.STUDENT_ANALYSIS,
		labelKey: "O'quvchi tahlili",
		descKey: "O'quvchi natijalarini AI yordamida tahlil qilish",
		icon: TrendingUp,
		iconClass: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/10 dark:text-sky-400',
	},
	{
		// Cast until `yarn orval:generate` adds IMAGE_GENERATION to the generated
		// AiActionType (the runtime value is the correct enum string regardless).
		action: 'IMAGE_GENERATION' as AiActionType,
		labelKey: 'Rasm generatsiyasi',
		descKey: 'AI yordamida kartochka rasmlarini yaratish',
		icon: ImageIcon,
		iconClass:
			'bg-fuchsia-500/10 text-fuchsia-600 dark:bg-fuchsia-400/10 dark:text-fuchsia-400',
	},
];

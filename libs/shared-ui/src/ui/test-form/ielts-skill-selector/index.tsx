import { UpdateTestSectionDtoSkillType } from '@esm-front/shared';
import { cn } from '@esm-front/shared-ui';
import { BookOpen, Headphones, MessageSquare, PenLine } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export type IELTSSkill = UpdateTestSectionDtoSkillType;

interface IELTSSkillSelectorProps {
	selectedSkill: IELTSSkill;
	onSkillChange: (skill: IELTSSkill) => void;
	skillProgress?: {
		[key in IELTSSkill]?: {
			sectionsCount: number;
			questionsCount: number;
			hasErrors: boolean;
		};
	};
}

const skillConfig: Record<
	IELTSSkill,
	{ icon: any; label: string; color: string }
> = {
	[UpdateTestSectionDtoSkillType.READING]: {
		icon: BookOpen,
		label: 'Reading',
		color: 'blue',
	},
	[UpdateTestSectionDtoSkillType.LISTENING]: {
		icon: Headphones,
		label: 'Listening',
		color: 'green',
	},
	[UpdateTestSectionDtoSkillType.WRITING]: {
		icon: PenLine,
		label: 'Writing',
		color: 'orange',
	},
	[UpdateTestSectionDtoSkillType.SPEAKING]: {
		icon: MessageSquare,
		label: 'Speaking',
		color: 'purple',
	},
};

export default function IELTSSkillSelector({
	selectedSkill,
	onSkillChange,
	skillProgress = {},
}: IELTSSkillSelectorProps) {
	const { t } = useTranslation();

	return (
		<div className="w-full border-b bg-white">
			<div className="mx-auto max-w-7xl px-4">
				<div className="flex justify-center gap-1">
					{Object.entries(skillConfig).map(([skill, config]) => {
						const Icon = config.icon;
						const isSelected = selectedSkill === skill;
						const progress = skillProgress[skill as IELTSSkill];
						const hasContent = progress && progress.sectionsCount > 0;
						const hasErrors = progress?.hasErrors || false;

						return (
							<button
								key={skill}
								type="button"
								onClick={() => onSkillChange(skill as IELTSSkill)}
								className={cn(
									'group relative flex items-center gap-2.5 border-b-2 px-6 py-3.5 text-sm font-medium transition-all hover:bg-gray-50',
									isSelected
										? 'border-blue-600 text-blue-600 bg-blue-50/50'
										: 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900',
									hasErrors && '!text-red-600 !border-red-600',
								)}
							>
								<Icon
									className={cn(
										'h-4 w-4 transition-colors',
										isSelected && 'text-blue-600',
										hasErrors && '!text-red-600',
									)}
								/>
								<span>{t(config.label)}</span>

								{/* Progress indicator */}
								{hasContent && (
									<div
										className={cn(
											'ml-1 flex h-5 items-center justify-center rounded-full px-2 text-xs font-semibold',
											isSelected
												? 'bg-blue-100 text-blue-700'
												: 'bg-gray-100 text-gray-600',
										)}
									>
										{progress.questionsCount}
									</div>
								)}

								{/* Error indicator */}
								{hasErrors && (
									<div className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
								)}
							</button>
						);
					})}
				</div>
			</div>
		</div>
	);
}

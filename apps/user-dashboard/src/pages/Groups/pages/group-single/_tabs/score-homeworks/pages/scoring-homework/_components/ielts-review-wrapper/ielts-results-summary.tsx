import type { StudentHomeworkWithFullHomeworkDto } from '@esm-front/shared';
import { Card, cn } from '@esm-front/shared-ui';
import { useTranslation } from 'react-i18next';
import { getSkillColor, getSkillIcon, type SkillType } from '../../types';

interface IELTSResultsSummaryProps {
	studentHomework?: StudentHomeworkWithFullHomeworkDto;
	skillScores: Record<string, { correct: number; total: number }>;
	onSkillClick: (skill: SkillType) => void;
}

export function IELTSResultsSummary({
	studentHomework,
	skillScores,
	onSkillClick,
}: IELTSResultsSummaryProps) {
	const { t } = useTranslation();

	// Get skill band scores from student homework
	const skillBandScores = studentHomework?.skill_scores as
		| Record<string, number>
		| undefined;

	return (
		<div className="space-y-6">
			{/* Skill Cards */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				{Object.entries(skillScores).map(([skill, scores]) => {
					const bandScore = skillBandScores?.[skill];
					const percentage =
						scores.total > 0 ? Math.round((scores.correct / scores.total) * 100) : 0;

					return (
						<Card
							key={skill}
							className={cn(
								'p-4 cursor-pointer hover:shadow-md transition-shadow border-2',
								getSkillColor(skill),
							)}
							onClick={() => onSkillClick(skill as SkillType)}
						>
							<div className="flex items-center gap-3 mb-3">
								{getSkillIcon(skill as SkillType, 'md')}
								<h3 className="font-semibold text-lg">{skill}</h3>
							</div>
							<div className="space-y-2">
								{skill !== 'WRITING' && skill !== 'SPEAKING' && (
									<>
										<div className="flex justify-between text-sm">
											<span>{t('Correct')}:</span>
											<span className="font-medium">
												{scores.correct} / {scores.total}
											</span>
										</div>
										<div className="w-full bg-gray-200 rounded-full h-2">
											<div
												className={cn(
													'h-2 rounded-full',
													percentage >= 70
														? 'bg-green-500'
														: percentage >= 50
															? 'bg-yellow-500'
															: 'bg-red-500',
												)}
												style={{ width: `${percentage}%` }}
											/>
										</div>
									</>
								)}
								{bandScore !== undefined && (
									<div className="flex justify-between text-sm mt-2">
										<span>{t('Band Score')}:</span>
										<span className="font-bold text-lg">{bandScore}</span>
									</div>
								)}
								{(skill === 'WRITING' || skill === 'SPEAKING') && !bandScore && (
									<p className="text-sm italic">{t('Requires teacher review')}</p>
								)}
							</div>
							<p className="text-xs mt-3 text-right opacity-70">
								{t('Click to review')} →
							</p>
						</Card>
					);
				})}
			</div>
		</div>
	);
}

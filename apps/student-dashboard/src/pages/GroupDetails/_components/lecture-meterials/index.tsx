import { useStudentHomeworkControllerGetStudentHomeworks } from '@esm-front/shared';
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
	Badge,
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
	EmptyPlaceholder,
	Skeleton,
} from '@esm-front/shared-ui';
import type {
	StudentGroupThemes,
	StudentGroupThemesHomeworkType,
	SyllabusThemeHomework,
} from '@esm-front/shared/types';
import { format } from 'date-fns';
import { Award, CheckCircle, Clock, NotebookPenIcon } from 'lucide-react';
import { parseAsString, useQueryState } from 'nuqs';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useStudentStore } from '../../../../store/student-store';
import type { TLectureStatus } from '../../types';
import { LectureSubModuleCard } from './lecture-sub-module-card';

interface Props {
	readonly materials: StudentGroupThemes[];
}

const SkeletonItem = () => (
	<div className="flex flex-col space-y-3">
		<Skeleton className="h-32 w-64 rounded-xl" />
		<div className="space-y-2">
			<Skeleton className="h-4 w-64" />
			<Skeleton className="h-4 w-48" />
		</div>
	</div>
);

const HomeworkSkeleton = () => (
	<AccordionContent className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
		{Array.from({ length: 3 }, (_, i) => (
			<SkeletonItem key={i} />
		))}
	</AccordionContent>
);

const EmptyThemes = ({ t }: { t: (key: string) => string }) => (
	<EmptyPlaceholder className="w-full h-full max-h-300">
		<EmptyPlaceholder.Icon icon={<NotebookPenIcon />} />
		<EmptyPlaceholder.Title>
			{t("Mavzular ro'yhati mavjud emas")}
		</EmptyPlaceholder.Title>
		<EmptyPlaceholder.Description>
			{t("Ushbu guruhda hali kurs mavzulari qo'shilmagan")}
		</EmptyPlaceholder.Description>
	</EmptyPlaceholder>
);

const EmptyMaterials = ({ t }: { t: (key: string) => string }) => (
	<EmptyPlaceholder>
		<EmptyPlaceholder.Icon icon={<NotebookPenIcon />} />
		<EmptyPlaceholder.Title>
			{t("Materiallar ro'yhati mavjud emas")}
		</EmptyPlaceholder.Title>
		<EmptyPlaceholder.Description>
			{t("Ushbu mavzuga hali hech qanday materiallar qo'shilmagan")}
		</EmptyPlaceholder.Description>
	</EmptyPlaceholder>
);

const isDeadlinePassed = (
	deadline: string | Date,
	currentDate: Date,
): boolean => new Date(deadline) < currentDate;

const isHomeworkDisabled = (
	homework: SyllabusThemeHomework,
	currentDate: Date,
	score?: number,
): boolean => {
	if (homework.has_deadline && homework.deadline) {
		return isDeadlinePassed(homework.deadline, currentDate);
	}
	return score === 0;
};

const getHomeworkStatus = (
	homework: SyllabusThemeHomework,
	currentDate: Date,
	t: (key: string, options?: Record<string, string>) => string,
	score?: number,
	hasSubmitted?: boolean,
	feedback?: string,
): TLectureStatus => {
	if (score !== undefined && score > 0) {
		return {
			icon: <Award className="h-5 w-5 text-yellow-500" />,
			message: t('ball'),
			score,
			badgeColor: 'bg-green-100 text-green-800 border-green-300',
			hasFeedback: !!feedback,
		};
	}

	if (hasSubmitted) {
		return {
			icon: <CheckCircle className="h-5 w-5 text-primary-foreground" />,
			message: t('Yuborilgan'),
			badgeColor: 'bg-primary text-primary-foreground border-primary',
			hasFeedback: !!feedback,
		};
	}

	if (homework.has_deadline && homework.deadline) {
		const deadlineDate = new Date(homework.deadline);
		if (isDeadlinePassed(deadlineDate, currentDate)) {
			return {
				icon: <Clock className="h-5 w-5 text-red-500" />,
				message: t("⚠️ Muddati o'tgan {{date}}", {
					date: format(deadlineDate, 'MMM dd, yyyy'),
				}),
				badgeColor: 'bg-red-100 text-red-800 border-red-300',
				hasFeedback: false,
			};
		}
	}

	return null;
};

export function LectureMaterials({ materials }: Props) {
	const { t } = useTranslation();
	const [themeId, setThemeId] = useQueryState('theme_id', parseAsString);
	const { studentData } = useStudentStore();

	const currentDate = useMemo(() => new Date(), []);

	const { data: homeworks, isLoading } =
		useStudentHomeworkControllerGetStudentHomeworks<
			Array<StudentGroupThemesHomeworkType>
		>(
			{
				student_id: studentData?.student_id!,
				student_attendance_date_id: themeId!,
			},
			{
				query: {
					enabled: !!themeId && !!studentData?.student_id,
					queryKey: ['student-homework', themeId, studentData?.student_id],
				},
			},
		);

	const handleSelectTheme = (value: string) => {
		setThemeId(value || null);
	};

	const renderHomeworkCards = (themeIndex: number) =>
		homeworks?.flatMap((assignment, subIndex) =>
			assignment?.homeworks?.map((subModule) => (
				<LectureSubModuleCard
					key={subModule.id}
					status={getHomeworkStatus(
						subModule.homework,
						currentDate,
						t,
						subModule.score,
						subModule.has_submitted,
						subModule.feedback,
					)}
					subModule={subModule}
					themeIndex={themeIndex}
					subModuleIndex={subIndex}
				/>
			)),
		);

	return (
		<Card className="my-2 w-full">
			<CardHeader className="space-y-2">
				<CardTitle className="font-medium md:text-xl text-lg">
					{t("Mavzular ro'yhati")}
				</CardTitle>
				<CardDescription className="text-muted-foreground text-sm">
					{t("Ushbu bo'limda barcha mavzular ro'yhatini ko'rishingiz mumkin")}
				</CardDescription>
			</CardHeader>

			<CardContent>
				<Accordion
					onValueChange={handleSelectTheme}
					type="single"
					collapsible
					className="w-full"
					defaultValue={themeId ?? undefined}
					value={themeId ?? undefined}
				>
					{materials?.length === 0 && <EmptyThemes t={t} />}

					{materials?.map((element, index) => (
						<AccordionItem
							key={element.id}
							value={element.id}
							className="border-none"
						>
							<AccordionTrigger className="my-2 text-sm md:text-base flex items-center justify-between hover:no-underline rounded-md border bg-secondary p-2 text-left font-medium w-full">
								<div className="w-full flex items-center justify-between gap-2 px-2">
									<div className="flex items-start gap-2 min-w-0">
										<span className="shrink-0">{index + 1}.</span>
										<p className="line-clamp-2">{element?.theme?.name}</p>
									</div>
									<Badge
										variant="outline"
										className="text-xs sm:text-sm font-semibold bg-background shrink-0"
									>
										{element?.formatted_date}
									</Badge>
								</div>
							</AccordionTrigger>

							{isLoading && <HomeworkSkeleton />}

							<AccordionContent>
								{homeworks?.length === 0 ? (
									<EmptyMaterials t={t} />
								) : (
									<div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
										{renderHomeworkCards(index)}
									</div>
								)}
							</AccordionContent>
						</AccordionItem>
					))}
				</Accordion>
			</CardContent>
		</Card>
	);
}

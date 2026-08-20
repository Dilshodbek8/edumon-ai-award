import { Card, CardContent, Skeleton } from '@esm-front/shared-ui';
import { useVocabularyReviewControllerGetStudentCoursesOverview } from '@esm-front/shared';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { routePaths } from '../../../routes/route-paths';
import { useStudentStore } from '../../../store/student-store';
import { DISPLAY_FONT, EmptyState, MONO_FONT, revealStyle } from './vocab-ui';

function CoursesListSkeleton() {
	return (
		<div className="space-y-3 sm:space-y-4">
			{Array.from({ length: 4 }).map((_, i) => (
				<div
					key={i}
					className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 sm:gap-5 sm:p-5"
				>
					<Skeleton className="size-12 shrink-0 rounded-xl sm:size-14" />
					<div className="flex-1 space-y-2.5">
						<Skeleton className="h-5 w-2/3 sm:h-6" />
						<Skeleton className="h-3.5 w-1/4" />
					</div>
					<Skeleton className="h-5 w-5 shrink-0 rounded-full" />
				</div>
			))}
		</div>
	);
}

export function CoursesList() {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { studentData } = useStudentStore();

	const { data, isLoading, error } =
		useVocabularyReviewControllerGetStudentCoursesOverview({
			student_id: studentData!.student_id,
		});

	const handleCourseClick = (courseId: string) => {
		navigate(routePaths.vocabularyCourse.replace(':courseId', courseId));
	};

	if (isLoading) {
		return <CoursesListSkeleton />;
	}

	if (error) {
		return (
			<Card className="rounded-2xl border-border/70">
				<CardContent className="flex items-center justify-center py-12">
					<p className="text-destructive">{t('Kurslarni yuklashda xatolik')}</p>
				</CardContent>
			</Card>
		);
	}

	const courses = data?.courses || [];

	if (courses.length === 0) {
		return (
			<EmptyState
				icon={<BookOpen className="h-7 w-7" />}
				title={t("Hozircha kurslar yo'q")}
				hint={t("O'rganish uchun kurslar hali tayinlanmagan")}
			/>
		);
	}

	return (
		<div className="space-y-3 sm:space-y-4">
			{courses.map((course, i) => (
				<button
					key={course.course_id}
					type="button"
					onClick={() => handleCourseClick(course.course_id)}
					style={revealStyle(i)}
					className="vocab-reveal group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border border-border/70 bg-card p-4 text-left transition-all duration-300 hover:border-primary/30 hover:shadow-[0_18px_44px_-30px_hsl(var(--primary)/0.55)] sm:gap-5 sm:p-5"
				>
					{/* Spine accent — blooms on hover, like the edge of a book. */}
					<span
						aria-hidden
						className="absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-primary/0 via-primary/50 to-primary/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
					/>
					{/* Volume marker */}
					<span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/[0.07] text-primary ring-1 ring-inset ring-primary/15 sm:size-14">
						<BookOpen className="h-5 w-5 sm:h-6 sm:w-6" />
					</span>
					<div className="min-w-0 flex-1">
						<h3
							style={{ fontFamily: DISPLAY_FONT, letterSpacing: '-0.015em' }}
							className="truncate text-lg font-semibold text-foreground sm:text-xl"
						>
							{course.course.name}
						</h3>
						<div
							style={{ fontFamily: MONO_FONT }}
							className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground"
						>
							<span>
								<span className="font-semibold text-foreground/80">
									{course.vocabulary_count}
								</span>{' '}
								{t("so'z")}
							</span>
							{course.deck_count > 0 && (
								<>
									<span aria-hidden className="text-border">
										/
									</span>
									<span>
										<span className="font-semibold text-foreground/80">
											{course.deck_count}
										</span>{' '}
										{t("to'plam")}
									</span>
								</>
							)}
						</div>
					</div>
					<ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground/40 transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-primary" />
				</button>
			))}
		</div>
	);
}

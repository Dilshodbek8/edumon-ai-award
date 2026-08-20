import { usePagination } from '@esm-front/shared/hooks';
import { parseAsString, useQueryState } from 'nuqs';
import {
	Badge,
	Card,
	CardContent,
	CardHeader,
	CardListSection,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	EllipsesText,
} from '@esm-front/shared-ui';
import type { TCourse } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	capitalize,
	formatCurrency,
	formatDateLocal,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	EditIcon,
	EyeIcon,
	MinusIcon,
	MoreVertical,
	Trash2Icon,
} from 'lucide-react';
import type { Dispatch, FC, SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useCourseDelete } from '../../hooks/useCourseDelete';

interface Props {
	courses: TCourse[];
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const CourseResponsiveCard: FC<Props> = ({ courses, setOpen }) => {
	const { t } = useTranslation();
	/** Query Hook */
	const navigate = useNavigate();
	const [, setId] = useQueryState('id', parseAsString);
	/** API */

	/** Handle Update Course Function */
	const handleUpdateCourse = (id: string) => {
		setOpen(true);
		setId(id);
	};

	/** Handle Delete Course Function */
	const { handleDeleteCourse } = useCourseDelete();

	const { take, page } = usePagination();

	if (!courses) return;

	return (
		<>
			{courses.map((course, index) => {
				return (
					<Card
						key={course.id}
						role="button"
						tabIndex={0}
						onClick={() => navigate(`/learning-hub/courses/${course.id}`)}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								navigate(`/learning-hub/courses/${course.id}`);
							}
						}}
						className="my-2 w-full"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">
									<span className="mr-1">№</span>
									{calculatePaginatedRowIndex({
										page,
										take,
										rowIndex: index,
									})}
								</h2>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical size={ACTIONS_ICON_SIZE} />
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											side="right"
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													navigate(`/learning-hub/courses/${course.id}`);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EyeIcon size={ACTIONS_ICON_SIZE} />
												{t('Batafsil')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleUpdateCourse(course.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDeleteCourse(course.id);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<Trash2Icon size={ACTIONS_ICON_SIZE} />
												{t("O'chirish")}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={
										<EllipsesText side="bottom" align="center" name={course?.name} />
									}
									label={t('Kurs nomi')}
								/>
								<CardListSection
									content={formatCurrency(course?.cost, 'uz-UZ', 'UZS', 0)}
									label={t('Kurs narxi')}
								/>
								<CardListSection
									content={
										course?.description ? (
											<EllipsesText
												side="bottom"
												align="center"
												name={course?.description}
											/>
										) : (
											<MinusIcon size={ACTIONS_ICON_SIZE} />
										)
									}
									label={t('Izoh')}
								/>
								<CardListSection
									content={
										<p>
											{course?.course_duration} {t('oy')}
										</p>
									}
									label={t('Kurs davomiyligi')}
								/>
								<CardListSection
									content={
										<Badge variant="outline">{capitalize(course?.course_type)}</Badge>
									}
									label={t("Ta'lim turi")}
								/>
								<CardListSection
									content={formatDateLocal(course?.created_at)}
									label={t('Sana')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};

import { usePagination } from '@esm-front/shared/hooks';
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
import type { SyllabusThemeType } from '@esm-front/shared/types';
import {
	calculatePaginatedRowIndex,
	capitalize,
} from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { useDeleteSyllabusTheme } from '../../hooks/useDeleteSyllabusTheme';
import { useHandleUpdateSyllabusTheme } from '../../hooks/useHandleUpdateSyllabusTheme';

interface Props {
	syllabusThemes: SyllabusThemeType[];
	courseId?: string;
}

export const SyllabusMobileCard: FC<Props> = ({ syllabusThemes, courseId }) => {
	const { t } = useTranslation();

	const { handleDeleteSyllabusThemeById } = useDeleteSyllabusTheme();

	const { page, take } = usePagination();

	const { handleUpdateSyllabusTheme } = useHandleUpdateSyllabusTheme(courseId);
	return (
		<>
			{syllabusThemes?.map((syllabus, index) => {
				return (
					<Card
						key={syllabus.id}
						role="button"
						tabIndex={0}
						onClick={() => handleUpdateSyllabusTheme(syllabus.id)}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								handleUpdateSyllabusTheme(syllabus.id);
							}
						}}
						className="my-2 w-full"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<h2>
									№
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
													handleDeleteSyllabusThemeById(syllabus.id);
												}}
												className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
											>
												<Trash2Icon size={ACTIONS_ICON_SIZE} />
												{t("O'chirish")}
											</DropdownMenuItem>

											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleUpdateSyllabusTheme(syllabus.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									label={t('Nomi')}
									content={
										<EllipsesText name={syllabus?.name} side="bottom" align="start" />
									}
								/>
								<CardListSection
									label={t('Uyga vazifa turi')}
									content={
										syllabus?.homeworks && syllabus?.homeworks?.length > 0 ? (
											<div>
												{capitalize(
													syllabus?.homeworks ? syllabus?.homeworks[0]?.type : '',
												)}
											</div>
										) : (
											t('Uyga vazifa mavjud emas')
										)
									}
								/>
								<CardListSection
									label={t('Holati')}
									content={
										syllabus.with_homework ? (
											<Badge variant="outline" className="bg-green-500 text-white">
												<span className="mx-2">{t('Mavjud')}</span>
											</Badge>
										) : (
											<Badge variant="destructive" className="bg-red-500 text-white">
												<span className="mx-2">{t('Mavjud emas')}</span>
											</Badge>
										)
									}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};

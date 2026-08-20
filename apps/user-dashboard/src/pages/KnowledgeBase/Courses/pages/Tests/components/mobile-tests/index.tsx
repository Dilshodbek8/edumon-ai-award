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
import { formatDateLocal } from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import {
	EditIcon,
	MinusIcon,
	MoreVertical,
	Trash2Icon,
	FolderPlus,
	Link2,
} from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useDeleteTests } from '../../hooks/useDeleteTests';
import { useSingleCourseStore } from '@user-dashboard/pages/KnowledgeBase/Courses/store/single-course-store';
import {
	type TestsTableRow,
	useIsTestEditable,
} from '../tests-table/tests-table-columns';
import { LinkToFolderDialog } from '../tests-table/link-to-folder-dialog';

interface Props {
	readonly data: TestsTableRow[];
	onRefetch?: () => void;
}

export function MobileTests({ data, onRefetch }: Props) {
	const { t } = useTranslation();
	const { deleteTestById } = useDeleteTests();
	const navigate = useNavigate();
	const { course } = useSingleCourseStore();
	const courseParam = course?.id ? `&course_id=${course.id}` : '';
	const isTestEditable = useIsTestEditable();
	const [linkDialogTest, setLinkDialogTest] = useState<{
		id: string;
		name: string;
	} | null>(null);

	return (
		<>
			{data?.map((test, index) => {
				const editable = isTestEditable(test);
				const isLinked = (test.folder_links?.length ?? 0) > 0;
				return (
					<Card
						role="button"
						tabIndex={0}
						onClick={(event) => {
							event.stopPropagation();
							navigate(`/learning-hub/tests/create?testId=${test.id}${courseParam}`);
						}}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								navigate(`/learning-hub/tests/create?testId=${test.id}${courseParam}`);
							}
						}}
						key={test.id}
						className="my-2 w-full"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
							<div className="flex items-center justify-between">
								<div className="flex items-center gap-2">
									<h2 className="font-normal text-sm">№ {index + 1}</h2>
									{isLinked && (
										<Badge
											variant="outline"
											className="gap-1 px-1.5 py-0 text-[10px] text-muted-foreground"
										>
											<Link2 className="h-3 w-3" />
										</Badge>
									)}
								</div>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger onClick={(e) => e.stopPropagation()} asChild>
											<div className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm bg-gray-100 hover:bg-gray-200 dark:bg-gray-900">
												<MoreVertical
													size={ACTIONS_ICON_SIZE}
													color="hsl(var(--foreground))"
												/>
											</div>
										</DropdownMenuTrigger>
										<DropdownMenuContent
											side="right"
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											{editable ? (
												<>
													<DropdownMenuItem
														onClick={(event) => {
															event.stopPropagation();
															navigate(
																`/learning-hub/tests/create?testId=${test.id}${courseParam}`,
															);
														}}
														className="flex cursor-pointer gap-2 text-sm"
													>
														<EditIcon size={ACTIONS_ICON_SIZE} />
														{t('Tahrirlash')}
													</DropdownMenuItem>
													<DropdownMenuItem
														onClick={(event) => {
															event.stopPropagation();
															deleteTestById(test.id);
														}}
														className="flex cursor-pointer gap-2 text-red-500 text-sm hover:text-destructive hover:bg-destructive/10"
													>
														<Trash2Icon size={ACTIONS_ICON_SIZE} />
														{t("O'chirish")}
													</DropdownMenuItem>
												</>
											) : (
												<DropdownMenuItem
													onClick={(event) => {
														event.stopPropagation();
														setLinkDialogTest({ id: test.id, name: test.name });
													}}
													className="flex cursor-pointer gap-2 text-sm"
												>
													<FolderPlus size={ACTIONS_ICON_SIZE} />
													{t("Papkaga qo'shish")}
												</DropdownMenuItem>
											)}
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul>
								<CardListSection
									content={<EllipsesText name={test.name} side="bottom" align="start" />}
									label={t('Test nomi')}
								/>

								<CardListSection
									content={
										test?.course ? (
											<EllipsesText
												name={test?.course?.name}
												side="bottom"
												align="start"
											/>
										) : (
											<MinusIcon />
										)
									}
									label={t('Kurs nomi')}
								/>

								<CardListSection
									content={test?.created_at ? formatDateLocal(test.created_at) : '—'}
									label={t('Yaratilgan sana')}
								/>

								<CardListSection
									content={test?._count?.questions}
									label={t('Savollar soni')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
			{linkDialogTest && (
				<LinkToFolderDialog
					testId={linkDialogTest.id}
					testName={linkDialogTest.name}
					open={!!linkDialogTest}
					onOpenChange={(open) => !open && setLinkDialogTest(null)}
					onLinked={onRefetch}
				/>
			)}
		</>
	);
}

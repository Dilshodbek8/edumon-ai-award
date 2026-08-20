import {
	handleApiError,
	useSyllabusControllerDeleteSyllabus,
} from '@esm-front/shared';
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
	useConfirm,
} from '@esm-front/shared-ui';
import type { ISyllabusType } from '@esm-front/shared/types';
import { calculatePaginatedRowIndex } from '@esm-front/shared/utils';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { queryClient } from '@user-dashboard/main';
import { EditIcon, MoreVertical, Trash2Icon } from 'lucide-react';
import {
	type Dispatch,
	type FC,
	type SetStateAction,
	useCallback,
} from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import { useTranslation } from 'react-i18next';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

interface Props {
	data: ISyllabusType[];
	setOpen: Dispatch<SetStateAction<boolean>>;
}

export const ResponsiveSyllabusCard: FC<Props> = ({ data, setOpen }) => {
	const { t } = useTranslation();
	const [, setId] = useQueryState('id', parseAsString);
	const deleteMutation = useSyllabusControllerDeleteSyllabus({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({
					queryKey: ['syllabus'],
				});
				toast.success(t('Syllabus deleted successfully'));
			},
			onError: (err) => handleApiError(err),
		},
	});
	const confirm = useConfirm();
	const params = useParams<{ id: string }>();
	const navigate = useNavigate();
	const { take, page } = usePagination();

	const handleDeleteSyllabus = useCallback(
		(id: string) => {
			confirm({
				title: t('Ushbu o’quv rejasini o’chirishga ishonchingiz komilmi ?'),
				actionButton: t('O’chirish'),
				cancelButton: t('Bekor qilish'),
				body: t('Bu amalni ortga qaytarib bo’lmaydi'),
			})
				.then(() => {
					deleteMutation.mutate({ id });
				})
				.catch(() => {});
		},
		[confirm, t, deleteMutation],
	);

	const handleUpdateSyllabus = useCallback(
		(id: string) => {
			setOpen(true);
			setId(id);
		},
		[setOpen, setId],
	);

	return (
		<>
			{data?.map((syllabus, index) => {
				return (
					<Card
						role="button"
						tabIndex={0}
						onClick={(event) => {
							event.stopPropagation();
							navigate(`/learning-hub/courses/syllabus-theme/${syllabus.id}`);
						}}
						onKeyDown={(e) => {
							if (e.key === 'Enter' || e.key === ' ') {
								e.preventDefault();
								navigate(`/learning-hub/courses/syllabus-theme/${syllabus.id}`);
							}
						}}
						key={syllabus.id}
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
											side={'right'}
											className="w-full max-w-lg rounded-sm bg-background shadow-lg border-none"
										>
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleUpdateSyllabus(syllabus.id);
												}}
												className="flex cursor-pointer gap-2 text-sm"
											>
												<EditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(event) => {
													event.stopPropagation();
													handleDeleteSyllabus(syllabus.id);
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
									label={t('Nomi')}
									content={
										<EllipsesText
											name={syllabus?.name || 'No name'}
											side="bottom"
											align="center"
										/>
									}
								/>
								<CardListSection
									label={t('Holati')}
									content={
										syllabus.can_be_shared ? (
											<Badge variant="outline" className="bg-green-500 text-white">
												<span className="mx-2">{t("Umumiy o'quv rejasi")}</span>
											</Badge>
										) : (
											<Badge variant="destructive" className="bg-red-500 text-white">
												<span className="mx-2">{t("Shaxsiy o'quv rejasi")}</span>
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

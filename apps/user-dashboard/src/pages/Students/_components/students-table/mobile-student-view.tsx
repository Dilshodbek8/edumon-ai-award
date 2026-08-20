import {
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
	GroupOfStudentBadge,
	renderStudentTags,
} from '@esm-front/shared-ui';
import type { GroupOfStudentEnum } from '@esm-front/shared/enum';
import type { StudentType } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EditIcon, EyeIcon, MinusIcon, MoreVertical } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';

interface Props {
	readonly students: StudentType[];
}

export const MobileStudentCard: FC<Props> = ({ students }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();

	const handleUpdateStudent = (id: string) => navigate(`/students/${id}`);

	const { renderTags } = renderStudentTags();

	return (
		<>
			{students?.map((student, index) => (
				<Card
					key={student.id}
					onClick={(event) => {
						event.stopPropagation();
						handleUpdateStudent(student.id);
					}}
					className="my-2 w-full"
				>
					<CardHeader className="rounded-md border-b bg-secondary p-2">
						<div className="flex items-center justify-between">
							<h2 className="font-normal text-sm">№ {index + 1}</h2>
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
										<DropdownMenuItem
											onClick={(event) => {
												event.stopPropagation();
												handleUpdateStudent(student.id);
											}}
											className="flex cursor-pointer gap-2 text-sm"
										>
											<EyeIcon size={ACTIONS_ICON_SIZE} />
											{t('Batafsil')}
										</DropdownMenuItem>
										<DropdownMenuItem
											onClick={(event) => {
												event.stopPropagation();
												handleUpdateStudent(student.id);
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
								content={
									<EllipsesText
										name={`${student?.first_name} ${student?.last_name}`}
										side="bottom"
										align="start"
									/>
								}
								label={t('FIO')}
							/>

							<CardListSection
								content={
									student?.status?.length ? (
										<div className="flex flex-wrap gap-1">
											{student.status.map((s) => (
												<GroupOfStudentBadge key={s} status={s as GroupOfStudentEnum} />
											))}
										</div>
									) : (
										<MinusIcon />
									)
								}
								label={t('Holati')}
							/>
							<CardListSection
								content={formatPhoneNumberIntl(student?.phone_number)}
								label={t('Tel')}
							/>
							<CardListSection
								content={renderTags(student?.tags)}
								label={t('Teglari')}
							/>
						</ul>
					</CardContent>
				</Card>
			))}
		</>
	);
};

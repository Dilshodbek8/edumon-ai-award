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
} from '@esm-front/shared-ui';
import type { FormSubmissionsType } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { EyeIcon, MinusIcon, MoreVertical, Pen } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';

interface Props {
	readonly form_submissions: FormSubmissionsType[];
	readonly handleButtonClick: (rowId: string) => void;
}

export const MobileSubmissionCard: FC<Props> = ({
	form_submissions,
	handleButtonClick,
}) => {
	const { t } = useTranslation();
	return (
		<>
			{form_submissions?.map((submission, index) => (
				<Card className="my-2 w-full" key={submission.id}>
					<CardHeader className="rounded-t-md border bg-secondary p-1 px-2">
						<div className="flex items-center justify-between">
							<h2 className="font-normal text-sm">№ {index + 1}</h2>
							<DropdownMenu>
								<DropdownMenuTrigger className="cursor-pointer" asChild>
									<MoreVertical
										size={ACTIONS_ICON_SIZE}
										color="hsl(var(--foreground))"
									/>
								</DropdownMenuTrigger>
								<DropdownMenuContent
									side="right"
									align="center"
									className="bg-background"
								>
									<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
									<DropdownMenuSeparator />
									<DropdownMenuItem
										onClick={() => handleButtonClick(submission?.id)}
										className="flex cursor-pointer gap-2"
									>
										<EyeIcon size={ACTIONS_ICON_SIZE} />
										{t('Tafsilotlari')}
									</DropdownMenuItem>
									<DropdownMenuItem
										disabled={true}
										className="flex cursor-pointer gap-2"
									>
										<Pen size={ACTIONS_ICON_SIZE} />
										{t('Tahrirlash')}
									</DropdownMenuItem>
								</DropdownMenuContent>
							</DropdownMenu>
						</div>
					</CardHeader>
					<CardContent className="p-2">
						<ul>
							<CardListSection
								content={submission?.name_field_value}
								label={t('Ismi')}
							/>
							<CardListSection
								content={submission?.surname_field_value}
								label={t('Familiya')}
							/>
							<CardListSection
								content={submission?.phone_field_value}
								label={t('Tel')}
							/>
							<CardListSection
								content={
									submission?.comment ? (
										<EllipsesText
											name={submission?.comment}
											tooltipClassName="lg:max-w-sm"
										/>
									) : (
										<MinusIcon className="h-4 w-4" />
									)
								}
								label={t('Izoh')}
							/>
						</ul>
					</CardContent>
				</Card>
			))}
		</>
	);
};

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
} from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { ACTIONS_ICON_SIZE } from '@esm-front/shared/variables';
import { Archive, FileEditIcon, MoreVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import { useNavigate } from 'react-router-dom';
import { useStaffArchiveActions } from '../_components/archived-staff/use-staff-archive-actions';

interface Props {
	data: StaffType[];
}

const StaffDataTableMobile = ({ data }: Props) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { archiveStaff } = useStaffArchiveActions();

	return (
		<>
			{data?.map((staff, index) => {
				const rowIndex = index + 1;
				return (
					<Card
						onClick={() => navigate(`/staff/${staff.id}`)}
						key={staff.id}
						className="my-2 w-full"
					>
						<CardHeader className="rounded-t-md border bg-secondary p-2">
							<div className="flex items-center justify-between">
								<h2 className="font-normal text-sm">№ {rowIndex}</h2>
								<div className="flex gap-2">
									<DropdownMenu>
										<DropdownMenuTrigger
											className="cursor-pointer hover:bg-secondary/50"
											onClick={(e) => e.stopPropagation()}
											asChild
										>
											<MoreVertical
												size={ACTIONS_ICON_SIZE}
												color="hsl(var(--foreground))"
											/>
										</DropdownMenuTrigger>
										<DropdownMenuContent className="bg-background">
											<DropdownMenuLabel>{t('Amallar')}</DropdownMenuLabel>
											<DropdownMenuSeparator />
											<DropdownMenuItem
												onClick={() => navigate(`/staff/${staff.id}`)}
												className="flex cursor-pointer gap-2"
											>
												<FileEditIcon size={ACTIONS_ICON_SIZE} />
												{t('Tahrirlash')}
											</DropdownMenuItem>
											<DropdownMenuItem
												onClick={(e) => {
													e.stopPropagation();
													archiveStaff(
														staff.id,
														`${staff.first_name ?? ''} ${staff.last_name ?? ''}`.trim(),
													);
												}}
												className="flex cursor-pointer gap-2 text-red-500 hover:bg-destructive/10 hover:text-destructive"
											>
												<Archive size={ACTIONS_ICON_SIZE} />
												{t('Arxivlash')}
											</DropdownMenuItem>
										</DropdownMenuContent>
									</DropdownMenu>
								</div>
							</div>
						</CardHeader>
						<CardContent className="p-2">
							<ul className="flex flex-col gap-2">
								<CardListSection content={staff.first_name} label={t('Xodim ismi')} />
								<CardListSection
									content={staff.last_name}
									label={t('Xodim familyasi')}
								/>
								<CardListSection
									content={formatPhoneNumberIntl(staff.phone_number)}
									label={t('Tel')}
								/>
							</ul>
						</CardContent>
					</Card>
				);
			})}
		</>
	);
};

export default StaffDataTableMobile;

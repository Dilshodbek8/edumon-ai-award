import { cn, DynamicTooltip } from '@esm-front/shared-ui';
import type { EntType, StaffType } from '@esm-front/shared/types';
import { formatCreatedAtWithTimeMinutes } from '@esm-front/shared/utils';
import { CalendarRangeIcon, Minus, Phone, UserRound } from 'lucide-react';
import { formatPhoneNumberIntl } from 'react-phone-number-input';
import Menu from '../entity-menu-actions';

type Props = {
	readonly lead: EntType;
	readonly staff: StaffType;
	readonly className?: string;
};

export default function EntPreview({ lead, staff, className }: Props) {
	return (
		<div
			className={cn(
				'mb-2 flex w-72 cursor-pointer flex-col gap-2 rounded-sm border text-foreground ',
				{
					'border-primary bg-purple-500 bg-opacity-20': !lead.manager_id,
					'bg-background': lead.manager_id,
				},
				className,
			)}
		>
			<div
				className={cn(
					'flex w-full items-center justify-between border-b-2 px-2 py-1',
					{ 'border-b-primary/35': !lead.manager_id },
				)}
			>
				{lead?.name?.length >= 19 ? (
					<DynamicTooltip
						content={
							<p className="max-w-md">
								{lead?.name}&nbsp;{lead?.surname}
							</p>
						}
						side="bottom"
						withArrow
						className="max-w-xs"
						align="center"
					>
						<p className="truncate font-medium text-sm">
							{lead?.name}&nbsp;{lead?.surname}
						</p>
					</DynamicTooltip>
				) : (
					<p className="font-medium text-sm">
						{lead?.name}&nbsp;{lead?.surname}
					</p>
				)}
				<div className="flex items-start justify-end">
					<Menu lead={lead} updateLead={() => {}} setIsOpenModal={() => {}} />
				</div>
			</div>
			<div className="flex flex-col gap-2.5 px-2 py-1">
				<div className="flex items-center gap-2.5">
					<Phone width={16} height={16} color="#667085" />
					&nbsp;
					<p className="text-sm">{formatPhoneNumberIntl(lead.phone_number)}</p>
				</div>
				<div className="flex items-center gap-2.5">
					<UserRound width={16} height={16} color="#667085" />
					&nbsp;
					{staff ? (
						<div className="flex items-center gap-2">
							<div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary p-1 text-center">
								<p className="font-normal text-sm text-white">
									{staff.last_name?.slice(0, 1)}
								</p>
							</div>
							<p className="text-sm">
								{staff.first_name} {staff.last_name}
							</p>
						</div>
					) : (
						<Minus />
					)}
				</div>
			</div>
			<div className="flex items-center gap-2.5 ">
				<CalendarRangeIcon width={16} height={16} color="#667085" />
				<p className="text-sm">{formatCreatedAtWithTimeMinutes(lead.created_at)}</p>
			</div>
		</div>
	);
}

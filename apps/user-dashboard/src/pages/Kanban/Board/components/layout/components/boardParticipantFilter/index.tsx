import {
	Button,
	Checkbox,
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
	ScrollArea,
} from '@esm-front/shared-ui';
import type { StaffType } from '@esm-front/shared/types';
import { BrushCleaning, Filter, Plus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { parseAsString, useQueryState } from 'nuqs';
import useMembersStore from '../../../../store/useMembersData';

type RecordMembersType = Record<string, StaffType>;

export default function BoardParticipantFilter() {
	const { t } = useTranslation();
	const { membersData } = useMembersStore();
	const [open, setOpen] = useState<boolean>(false);
	const [checkedMembers, setCheckedMembers] = useState<RecordMembersType>({});
	const navigate = useNavigate();
	const [members, setMembers] = useQueryState('members', parseAsString);

	const handleMemberClick = (member: StaffType) => (e: React.MouseEvent) => {
		e.preventDefault();

		const isChecked = member.id in checkedMembers;

		let updatedMembers: RecordMembersType;

		if (isChecked) {
			const { [member.id]: _, ...remainingMembers } = checkedMembers;
			updatedMembers = remainingMembers;
		} else {
			updatedMembers = {
				...checkedMembers,
				[member.id]: member,
			};
		}

		const memberIds = Object.values(updatedMembers).map((m) => m.id);
		if (memberIds.length) {
			setMembers(JSON.stringify(memberIds));
		} else {
			setMembers(null);
		}

		setCheckedMembers(updatedMembers);
	};

	useEffect(() => {
		if (!members) return;

		try {
			const memberIds: string[] = JSON.parse(members);
			if (!Array.isArray(memberIds)) return;

			const initialCheckedMembers = memberIds.reduce((acc, id) => {
				const member = membersData.find((m) => m.id === id);
				if (member) acc[id] = member;
				return acc;
			}, {} as RecordMembersType);

			setCheckedMembers(initialCheckedMembers);
		} catch (error) {
			console.error('Error parsing members from query params:', error);
		}
	}, [members, membersData]);

	const handleClear = () => {
		setMembers(null);
		setCheckedMembers({});
		setOpen(false);
	};

	return (
		<DropdownMenu onOpenChange={setOpen} open={open}>
			<DropdownMenuTrigger>
				<Button
					variant={'outline'}
					className="px-2 flex items-center justify-center gap-2 h-8 bg-slate-600 hover:bg-slate-800 hover:text-slate-200 border-transparent"
				>
					<Filter className="w-4 h-4 text-white" />
					<h3 className="text-white font-medium text-sm">{t('Filtr')}</h3>
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent
				side={'bottom'}
				className="text-secondary-foreground flex flex-col gap-1 rounded-lg min-w-300"
				onWheelCapture={(e) => e.stopPropagation()}
			>
				<DropdownMenuLabel className="flex items-center justify-between h-10 relative">
					<h3 className="text-center w-full">{t('Filtr')}</h3>
					<Button
						className="p-2 absolute right-1"
						variant="secondary"
						size="icon"
						onClick={() => setOpen(false)}
					>
						<X className="w-4 h-4" />
					</Button>
				</DropdownMenuLabel>
				<DropdownMenuGroup className="overflow-x-hidden flex flex-col gap-2">
					{membersData?.length > 0 ? (
						<div className="flex flex-col gap-2">
							<DropdownMenuLabel className="flex items-center justify-between font-medium">
								{t("Doska a'zolari")}
							</DropdownMenuLabel>
							<ScrollArea className="pl-1 h-60">
								{membersData.map((member) => {
									return (
										<DropdownMenuItem key={`${member.id}-board`}>
											<Button
												title={`${member?.last_name} ${member?.first_name} ${t("bo'yicha filtrga qo'shish")}`}
												onClick={(e) => handleMemberClick(member)(e)}
												variant="ghost"
												className="p-1 w-full justify-start gap-2"
											>
												<Checkbox
													title={t("Bu a'zoga tayinlangan vazifalar bo'yicha filtrlang")}
													checked={member.id in checkedMembers}
												/>
												<div className="flex gap-2 items-center ">
													<div className="w-7 h-7 bg-orange-400 flex items-center justify-center rounded-sm">
														<span className="text-black font-semibold">
															{member.last_name[0]}
															{member.first_name[0]}
														</span>
													</div>
													<h3>
														{member.last_name} {member.first_name}
													</h3>
												</div>
											</Button>
										</DropdownMenuItem>
									);
								})}
							</ScrollArea>
							<DropdownMenuSeparator />
							<Button
								disabled={!Object.keys(checkedMembers).length}
								variant="secondary"
								onClick={handleClear}
								icon={<BrushCleaning />}
								className="w-full font-medium my-1"
								title={t("Barcha belgilangan a'zolarni olib tashlash")}
							>
								{t('Tozalash')}
							</Button>
						</div>
					) : (
						<div className="flex flex-col items-center justify-center px-4 text-center border p-2 rounded-sm">
							<h3 className="text-base font-semibold text-gray-900 dark:text-gray-100 mb-2">
								{t("Doska a'zolari mavjud emas")}
							</h3>
							<p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-60">
								{t("Vazifalarni filtrlash uchun avval doska a'zolarini qo'shing")}
							</p>
							<Button variant="default" onClick={() => navigate('/staff/create')}>
								<Plus className="w-4 h-4 mr-2" />
								{t("A'zo qo'shish")}
							</Button>
						</div>
					)}
				</DropdownMenuGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

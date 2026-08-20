import {
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
	HintCoverInfo,
	type OptionType,
	ReactSelect,
} from '@esm-front/shared-ui';
import { GroupOfStudentEnum } from '@esm-front/shared/enum';
import { parseAsString, useQueryState } from 'nuqs';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import type { GroupFormSchemaType } from '../../../../schema';

interface GroupStatusSelectProps {
	currentStatus?: GroupOfStudentEnum;
}

export function GroupStatusSelect({ currentStatus }: GroupStatusSelectProps) {
	const { t } = useTranslation();
	const [id] = useQueryState('id', parseAsString);
	const { control } = useFormContext<GroupFormSchemaType>();

	// Allowed transitions based on backend state machine:
	// PENDING -> ACTIVE, CLOSED
	// ACTIVE -> FINISHED, CLOSED
	// FINISHED, CLOSED -> terminal (no transitions)
	const allowedTransitions: Record<string, GroupOfStudentEnum[]> = {
		[GroupOfStudentEnum.PENDING]: [
			GroupOfStudentEnum.PENDING,
			GroupOfStudentEnum.ACTIVE,
			GroupOfStudentEnum.CLOSED,
		],
		[GroupOfStudentEnum.ACTIVE]: [
			GroupOfStudentEnum.ACTIVE,
			GroupOfStudentEnum.FINISHED,
			GroupOfStudentEnum.CLOSED,
		],
		[GroupOfStudentEnum.FINISHED]: [GroupOfStudentEnum.FINISHED],
		[GroupOfStudentEnum.CLOSED]: [GroupOfStudentEnum.CLOSED],
	};

	const allowed = currentStatus
		? (allowedTransitions[currentStatus] ?? [])
		: [GroupOfStudentEnum.PENDING, GroupOfStudentEnum.ACTIVE];

	const options = [
		{
			label: t('Kutilmoqda'),
			value: GroupOfStudentEnum.PENDING,
			isDisabled: !allowed.includes(GroupOfStudentEnum.PENDING),
		},
		{
			label: t('Guruhni faollashtirish'),
			value: GroupOfStudentEnum.ACTIVE,
			isDisabled: !allowed.includes(GroupOfStudentEnum.ACTIVE),
		},
		{
			label: t('Guruhni yopish'),
			isDisabled: !id || !allowed.includes(GroupOfStudentEnum.CLOSED),
			value: GroupOfStudentEnum.CLOSED,
		},
		{
			label: t('Guruh tamomlash'),
			isDisabled: !id || !allowed.includes(GroupOfStudentEnum.FINISHED),
			value: GroupOfStudentEnum.FINISHED,
		},
	];

	function getStatusDescription(status: GroupOfStudentEnum): string {
		switch (status) {
			case GroupOfStudentEnum.PENDING:
				return t(
					"Guruh yangi yaratilganda avtomatik ravishda shu holatga tushadi. Ya'ni, guruh hozircha darslarni boshlamagan.",
				);
			case GroupOfStudentEnum.ACTIVE:
				return t(
					"Guruhda darslar rasman boshlanganda qo'llaniladigan holat. Bu status guruh faol ekanini bildiradi.",
				);
			case GroupOfStudentEnum.CLOSED:
				return t(
					"Guruh rejalashtirilgan muddatdan oldin tugatilishi zarur bo'lganda qo'llaniladi. Guruhni yopishdan avval, barcha talabalarni guruhdan chiqarish kerak.",
				);
			case GroupOfStudentEnum.FINISHED:
				return t(
					"Guruh belgilangan kurs yoki ta'lim dasturni muvaffaqiyatli yakunlaganida ushbu holat qo'llaniladi.",
				);
			default:
				return '';
		}
	}

	return (
		<FormField
			name="status"
			control={control}
			render={({ field }) => {
				return (
					<FormItem>
						<div className="flex items-center gap-1">
							<FormLabel isRequired htmlFor="group-status">
								{t('Guruh holati')}
							</FormLabel>
							<HintCoverInfo
								ariaLabel={t("Guruh holati haqida ma'lumot")}
								side="bottom"
								align="center"
							>
								<ul className="space-y-2">
									{options.map((option) => (
										<li key={option.value} className="text-sm">
											<span className="font-medium">{option.label} : &nbsp;</span>
											<span>{getStatusDescription(option.value)}</span>
										</li>
									))}
								</ul>
							</HintCoverInfo>
						</div>
						<div className="w-full flex-1">
							<FormControl>
								<ReactSelect
									{...field}
									inputId="group-status"
									options={options}
									placeholder={t('Guruh holatini tanlang')}
									isOptionDisabled={(option: OptionType) => option.isDisabled || false}
								/>
							</FormControl>
						</div>
						<FormMessage />
					</FormItem>
				);
			}}
		/>
	);
}

import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	ReactSelect,
	SearchInputComponent,
} from '@esm-front/shared-ui';
import { UserInfoEnum } from '@esm-front/shared/enum';
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, type Dispatch, type FC, type SetStateAction } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { userFilterSchema, type userFilterFormSchemaType } from '../_schema';

interface UserHeaderProps {
	total: number;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}

export const UsersHeader: FC<UserHeaderProps> = ({ total, setSearchTerm }) => {
	const { t } = useTranslation();

	const [phoneNumber] = useQueryState('phone_number', parseAsString);
	const [userType, setUserType] = useQueryState('user_type', parseAsString);

	const form = useForm<userFilterFormSchemaType>({
		defaultValues: {
			user_type: UserInfoEnum.USER,
		},
		resolver: zodResolver(userFilterSchema()),
		mode: 'onChange',
	});

	const typeOptions = [
		{ label: t('Foydalanuvchi'), value: UserInfoEnum.USER },
		{ label: t('Adminsitratsiya'), value: UserInfoEnum.ADMINISTRATION },
		{ label: t('Talaba'), value: UserInfoEnum.STUDENT },
		{ label: t('Nazoratchi'), value: UserInfoEnum.MODERATOR },
	];

	useEffect(() => {
		if (phoneNumber || userType) {
			form.reset({
				user_type: userType ?? undefined,
			});
		}
	}, [phoneNumber, userType]);

	return (
		<div className="flex w-full flex-col gap-4">
			<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 lg:flex-nowrap">
				<div className="flex w-full responsive-xs:flex-col responsive-xs:items-start items-center gap-2">
					<h1 className="font-medium md:text-xl text-lg">
						{t("Foydalanuvchilar ro'yhati")}
					</h1>
					<span
						className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
						aria-live="polite"
					>
						{total ? `${total} ${t('foydalanuvchi')}` : `${t('Mavjud emas')}`}
					</span>
				</div>

				<Form {...form}>
					<form className="flex flex-wrap items-end gap-2 md:flex-nowrap w-full max-w-md">
						<FormField
							control={form.control}
							name="user_type"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormControl>
											<ReactSelect
												{...field}
												onChange={(value) => {
													setUserType(value as string);
												}}
												placeholder={t('Foydalanuvchi turini talang')}
												isSearchable={false}
												options={typeOptions}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>

						<SearchInputComponent
							onChange={(event) => {
								const value = event.target.value?.trim();
								setSearchTerm(value);
							}}
							className="w-full"
							placeholder={t('Foydalanuvchini izlash...')}
						/>
					</form>
				</Form>
			</header>
		</div>
	);
};

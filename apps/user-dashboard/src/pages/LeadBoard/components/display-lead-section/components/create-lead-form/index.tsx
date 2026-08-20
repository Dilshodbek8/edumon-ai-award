import {
	Button,
	Form,
	FormControl,
	FormField,
	FormItem,
	FormMessage,
	Input,
	PhoneInput,
} from '@esm-front/shared-ui';

import {
	handleApiError,
	useLeadBoardControllerCreateLead,
} from '@esm-front/shared';
import type { SectionType } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, X } from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	memo,
	useRef,
	useState,
} from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import useUserStore from '../../../../../../store/useUserDataStore';
import useLeadBoardData from '../../../store/useLeadBoardData';
import { LeadSourceField } from './fields/lead-source-field';
import ManagerSelectField from './fields/manager-select';
import { type AddSectionFormSchemaType, addSectionFormSchema } from './schema';

interface Props {
	addForm: {
		addForm: boolean;
		setAddForm: Dispatch<SetStateAction<boolean>>;
	};
	section: SectionType;
}

const AddNewSectionForm = ({ addForm, section }: Props) => {
	const [resetKey, setResetKey] = useState<number>(0);
	const createLead = useLeadBoardControllerCreateLead();
	const { setColumns } = useLeadBoardData();
	const { isPending } = createLead;
	const { userData } = useUserStore();
	const { t } = useTranslation();

	const formContainerRef = useRef<HTMLDivElement>(null);

	const form = useForm<AddSectionFormSchemaType>({
		resolver: zodResolver(addSectionFormSchema(t)),
		mode: 'onChange',
	});

	const { control, handleSubmit, setFocus } = form;

	const handleOnSubmit = (data: AddSectionFormSchemaType) => {
		createLead.mutate(
			{
				data: {
					...data,
					branch_id: userData?.active_branch_id as string,
					lead_section_id: section?.id,
				},
			},
			{
				onSuccess: (res) => {
					// @ts-expect-error
					setColumns(res?.data);
					toast.success(t("Mijoz muvaffaqiyatli qo'shildi"));
					form.reset({
						name: '',
						surname: '',
						phone_number: undefined,
						lead_source_id: undefined,
						manager_id: undefined,
					});
					requestAnimationFrame(() => {
						setFocus('name');
					});
					setResetKey((prevKey) => prevKey + 1);
				},
				onError: (error) => {
					handleApiError(error);
				},
			},
		);
	};

	return (
		<div ref={formContainerRef}>
			<Form {...form}>
				<form
					onSubmit={handleSubmit(handleOnSubmit)}
					className="flex flex-col gap-2 rounded-lg border bg-white p-2 shadow-sm dark:bg-accent dark:text-white"
				>
					<div className="flex gap-1.5">
						<FormField
							control={form.control}
							name="name"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormControl>
											<Input
												{...field}
												autoComplete="off"
												autoFocus
												disabled={isPending}
												placeholder={t('Ismi')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>

						<FormField
							control={form.control}
							name="surname"
							render={({ field }) => {
								return (
									<FormItem className="w-full">
										<FormControl>
											<Input
												{...field}
												autoComplete="off"
												disabled={isPending}
												placeholder={t('Familiyasi')}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								);
							}}
						/>
					</div>

					<FormField
						control={form.control}
						name="phone_number"
						render={({ field }) => {
							return (
								<FormItem className="w-full">
									<FormControl>
										<PhoneInput {...field} autoComplete="off" disabled={isPending} />
									</FormControl>
									<FormMessage />
								</FormItem>
							);
						}}
					/>

					<div className="border-t pt-2">
						<div className="flex flex-col gap-2">
							<LeadSourceField control={control} resetKey={resetKey} />
							<ManagerSelectField control={control} resetKey={resetKey} />
						</div>
					</div>

					<div className="flex gap-1.5 pt-1">
						<Button type="submit" full={true} icon={<Plus />} loading={isPending}>
							{t("Yangi mijoz qo'shish")}
						</Button>
						<Button
							variant="ghost"
							onClick={() => addForm.setAddForm(false)}
							className="h-9 w-9 text-muted-foreground hover:text-destructive"
							type="button"
							size="icon"
						>
							<X width={16} height={16} />
						</Button>
					</div>
				</form>
			</Form>
		</div>
	);
};

export default memo(AddNewSectionForm);

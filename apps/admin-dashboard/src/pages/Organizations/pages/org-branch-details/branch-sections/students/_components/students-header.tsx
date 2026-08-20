import { Button, Form, SearchInputComponent } from '@esm-front/shared-ui';
import { zodResolver } from '@hookform/resolvers/zod';
import { FilterIcon } from 'lucide-react';
import {
	type Dispatch,
	type FC,
	type SetStateAction,
	useEffect,
	useState,
} from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { parseAsString, useQueryState } from 'nuqs';
import { z } from 'zod';
import { StudentFilter } from './filter-students';
interface StudentHeaderProps {
	total: number;
	setSearchTerm: Dispatch<SetStateAction<string | undefined>>;
}

const filterStudentFormSchema = z.object({
	tags_id: z.string().optional(),
	status: z.string().optional(),
	financial_status: z.string().optional(),
});

export type FilterStudentFormType = z.infer<typeof filterStudentFormSchema>;

export const StudentHeader: FC<StudentHeaderProps> = ({
	total,
	setSearchTerm,
}) => {
	const [tagsId] = useQueryState('tags_id', parseAsString);
	const [status] = useQueryState('status', parseAsString);
	const [financialStatus] = useQueryState('financial_status', parseAsString);
	const { t } = useTranslation();
	const hasStudentFilterParams = [
		tagsId,
		status,
		financialStatus,
	]?.some(Boolean);

	const [open, setOpen] = useState(hasStudentFilterParams);
	const form = useForm<FilterStudentFormType>({
		resolver: zodResolver(filterStudentFormSchema),
		defaultValues: {
			tags_id: '',
			status: '',
			financial_status: '',
		},
		mode: 'onChange',
	});

	useEffect(() => {
		form.reset({
			tags_id: tagsId ?? undefined,
			status: status ?? undefined,
			financial_status: financialStatus ?? undefined,
		});
	}, [tagsId, status, financialStatus]);

	return (
		<Form {...form}>
			<div className="flex w-full flex-col gap-4">
				<header className="flex flex-wrap items-center justify-between gap-4 rounded-xl border px-4 py-4 lg:flex-nowrap">
					<div className="flex items-center gap-x-2 flex-wrap">
						<h1 className="font-medium lg:text-lg text-base">
							{t("Talabalar ro'yhati")}
						</h1>
						<span
							className="inline-flex w-max items-center rounded-full border border-primary bg-lavender px-3 py-1 font-medium text-primary lg:text-sm text-xs"
							aria-live="polite"
						>
							{total ? `${total} ${t('talaba')}` : `${t('Mavjud emas')}`}
						</span>
					</div>
					<div className="flex w-full flex-wrap items-center gap-4 md:w-max md:flex-nowrap">
						<SearchInputComponent
							onChange={(e) => setSearchTerm(e.target.value)}
							placeholder={t('Talabani izlash')}
						/>

						<Button
							onClick={() => setOpen((prev) => !prev)}
							icon={<FilterIcon className="h-4 w-4" />}
							variant="outline"
						>
							<span>{t('Filtr')}</span>
						</Button>
					</div>
				</header>
				{open ? <StudentFilter /> : null}
			</div>
		</Form>
	);
};

import {
	Button,
	Credenza,
	CredenzaContent,
	CredenzaHeader,
	CredenzaTitle,
	DataTable,
	Form,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';

import { useTagsControllerGetTags } from '@esm-front/shared';
import type { TTags } from '@esm-front/shared/types';
import { zodResolver } from '@hookform/resolvers/zod';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { TagIcon } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import TagForm from './components/tags-form';
import { TagsHeader } from './components/tags-header';
import { TagsColumn } from './components/tags-table/tags-column';
import { parseAsString, useQueryState } from 'nuqs';
import { type TagsFormSchemaType, tagsFormSchema } from './schema';

const Tags = () => {
	const { t } = useTranslation();

	const [open, setOpen] = useState(false);

	const { userData } = useUserStore();

	const { data, isLoading: tagsLoading } = useTagsControllerGetTags<
		Array<TTags>
	>(
		{
			branch_id: userData?.active_branch_id as string,
		},
		{
			query: {
				enabled: !!userData?.active_branch_id,
				queryKey: [
					'tags',
					{
						branch_id: userData?.active_branch_id as string,
					},
				],
			},
		},
	);

	const [, setId] = useQueryState('id', parseAsString);

	const { columns } = TagsColumn({ setOpen });

	const form = useForm<TagsFormSchemaType>({
		resolver: zodResolver(tagsFormSchema(t)),
		defaultValues: {
			color: undefined,
			tagName: undefined,
			type: undefined,
		},
		mode: 'onChange',
	});

	const {
		reset,
		formState: { isDirty },
	} = form;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty,
		onConfirm: ({ modalState }) => {
			if (!modalState) setId(null);
			setOpen(modalState);
			reset();
		},
	});

	return (
		<Form {...form}>
			<Credenza open={open} onOpenChange={(open) => handleStateChange(open)}>
				<TagsHeader setOpen={setOpen} total={data ? data.length : 0} />
				<DataTable
					columns={columns}
					empty={{
						title: t("Taglar ro'yhati mavjud emas"),
						subtitle: t('Siz hali hech qanday tag qoʻshmagansiz'),
						icon: (
							<Button
								variant="outline"
								size="icon"
								className="my-2 h-14 w-14 rounded-full shadow-none bg-background [&_svg:not([class*='size-'])]:size-5"
							>
								<TagIcon className="h-6 w-6" />
							</Button>
						),
					}}
					isLoading={tagsLoading}
					data={data ? data : []}
				/>
				<CredenzaContent className="px-0 pb-0 sm:w-full md:max-w-md max-w-full">
					<CredenzaHeader className="px-4">
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<TagIcon className="h-5 w-5" />
						</Button>
						<CredenzaTitle className="my-3 font-medium">
							{t("Tag qo'shish")}
						</CredenzaTitle>
					</CredenzaHeader>
					<TagForm close={setOpen} />
				</CredenzaContent>
			</Credenza>
		</Form>
	);
};

export default Tags;

import {
	Button,
	CredenzaClose,
	CredenzaFooter,
	FormControl,
	FormField,
	FormInput,
	FormItem,
	FormLabel,
	FormMessage,
	GradientColorPicker,
	ReactSelect,
} from '@esm-front/shared-ui';

import {
	handleApiError,
	useTagsControllerCreateStaff,
	useTagsControllerGetSingleTags,
	useTagsControllerUpdateTags,
} from '@esm-front/shared';
import type { TTags } from '@esm-front/shared/types';
import { queryClient } from '@user-dashboard/main';
import useUserStore from '@user-dashboard/store/useUserDataStore';
import { AxiosError } from 'axios';
import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { retrieveTagTypeChoices } from '../constants/retrieve-tag-type-choices';
import { parseAsString, useQueryState } from 'nuqs';
import type { TagsFormSchemaType } from '../schema';

export default function TagForm({
	close,
}: {
	close: (value: boolean) => void;
}) {
	const { t } = useTranslation();
	const { userData } = useUserStore();
	const form = useFormContext<TagsFormSchemaType>();
	const [id, setId] = useQueryState('id', parseAsString);
	const patchSingleTagApi = useTagsControllerUpdateTags();

	// Fetch tag data by ID
	const { data: tag } = useTagsControllerGetSingleTags<TTags>(id!, {
		query: {
			enabled: !!id,
		},
	});

	const createMutation = useTagsControllerCreateStaff();

	const { reset, handleSubmit, control } = form;

	function onSubmit(data: TagsFormSchemaType) {
		const payload = {
			branch_id: userData?.active_branch_id as string,
			color: data.color!,
			tagName: data.tagName!,
			type: data.type!,
		};
		if (id) {
			patchSingleTagApi.mutate(
				{ id, data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['tags'] });
						toast.success(t('Muvaffaqiyatli yagilandi'));
						close(false);
						setId(null);
						reset();
					},
					onError: (err) => handleApiError(err),
				},
			);
		} else {
			createMutation.mutate(
				{ data: payload },
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['tags'] });
						toast.success(t('Successfully created'));
						close(false);
						reset();
					},
					onError: (err) => {
						if (err instanceof AxiosError) {
							toast.error(err.response?.data?.message);
						}
					},
				},
			);
		}
	}

	useEffect(() => {
		if (tag && id) {
			reset({
				...tag,
			});
		} else reset();
	}, [tag, id]);

	const tagTypeOptions = retrieveTagTypeChoices(t);

	return (
		<form
			onSubmit={handleSubmit(onSubmit)}
			className="flex h-full flex-col justify-around"
		>
			<div className="flex h-full flex-col gap-3 px-4 pb-2">
				<FormInput
					control={control}
					isRequired={true}
					placeholder={t('Tag nomini kiriting')}
					name="tagName"
					label={t('Tag nomi')}
				/>
				<FormField
					control={control}
					name="type"
					render={({ field }) => (
						<FormItem className="w-full">
							<FormLabel isRequired>{t('Tag turi')}</FormLabel>
							<FormControl>
								<ReactSelect
									{...field}
									options={tagTypeOptions}
									isClearable
									placeholder={t('Tag turini tanlang')}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
				<FormField
					control={control}
					name="color"
					render={({ field }) => (
						<FormItem className="w-full space-y-1">
							<FormLabel htmlFor="tag-color" isRequired>
								{t('Tag rangi')}
							</FormLabel>
							<FormControl>
								<GradientColorPicker
									className="block"
									background={field?.value}
									setBackground={field?.onChange}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			</div>
			<CredenzaFooter className="sticky bottom-0 left-0 w-full bg-background border-t">
				<div className="flex w-full justify-center gap-4 p-4 align-middle  ">
					<CredenzaClose asChild>
						<Button
							type="button"
							variant="outline"
							className="w-full shadow-none hover:bg-background"
						>
							{t('Bekor qilish')}
						</Button>
					</CredenzaClose>
					<Button
						className="w-full"
						type="submit"
						loading={createMutation.isPending || patchSingleTagApi.isPending}
					>
						{t('Saqlash')}
					</Button>
				</div>
			</CredenzaFooter>
		</form>
	);
}

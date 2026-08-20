import { parseAsString, useQueryState } from 'nuqs';
import {
	useResourcesControllerLinkResource,
	useResourcesControllerUnlinkResource,
} from '@esm-front/shared';
import { ResourceCard } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TResources } from '@esm-front/shared/types';
import { useResourceContext } from '@esm-front/shared/hooks';
import { useQueryClient } from '@tanstack/react-query';
import { memo, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { useDeleteResource } from '../hooks/use-delete-resource';

interface Props {
	readonly resources: TResources[];
	setActions: SetPageActions;
}

export const ResourcesGrid = memo(({ resources, setActions }: Props) => {
	return (
		<div className="my-3 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{Array.isArray(resources)
				? resources.map((resource) => (
						<ResourceItem
							key={resource.id}
							resource={resource}
							setActions={setActions}
						/>
					))
				: null}
		</div>
	);
});

interface ResourceItemProps {
	resource: TResources;
	setActions: SetPageActions;
}

function ResourceItem({ resource, setActions }: ResourceItemProps) {
	const { handleDeleteResource } = useDeleteResource();
	const { userData } = useResourceContext();
	const { t } = useTranslation();
	const queryClient = useQueryClient();
	const [, setId] = useQueryState('id', parseAsString);

	const isOwnResource =
		resource.creator_type === 'CLIENT' &&
		resource.branch_ids?.includes(userData?.active_branch_id || '');
	const isLinked = (resource.resource_links?.length ?? 0) > 0;
	const linkId = resource.resource_links?.[0]?.id;

	const linkMutation = useResourcesControllerLinkResource();
	const unlinkMutation = useResourcesControllerUnlinkResource();

	const handleLink = useCallback(
		(id: string) => {
			if (!userData?.active_branch_id || !userData?.id) return;
			linkMutation.mutate(
				{
					data: {
						resource_id: id,
						branch_id: userData.active_branch_id,
						added_by: userData.id,
					},
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['resources'] });
						toast.success(t("Kutubxonaga qo'shildi"));
					},
					onError: () => {
						toast.error(t("Kutubxonaga qo'shishda xatolik yuz berdi"));
					},
				},
			);
		},
		[userData?.active_branch_id, userData?.id, linkMutation, queryClient, t],
	);

	const handleUnlink = useCallback(
		(lId: string) => {
			if (!userData?.active_branch_id) return;
			unlinkMutation.mutate(
				{
					id: lId,
					params: { branch_id: userData.active_branch_id },
				},
				{
					onSuccess: () => {
						queryClient.invalidateQueries({ queryKey: ['resources'] });
						toast.success(t('Kutubxonadan olib tashlandi'));
					},
					onError: () => {
						toast.error(t('Kutubxonadan olib tashlashda xatolik yuz berdi'));
					},
				},
			);
		},
		[userData?.active_branch_id, unlinkMutation, queryClient, t],
	);

	const handleUpdate = useCallback(
		(id: string) => {
			setActions({ isOpen: true, type: 'update' });
			setId(id);
		},
		[setActions, setId],
	);

	const imageCache = useMemo(() => {
		const cache = new Map<string, string>();
		if (resource.file?.id && resource.file?.url) {
			cache.set(resource.file.id, resource.file.url);
		}
		return cache;
	}, [resource.file?.id, resource.file?.url]);

	return (
		<ResourceCard
			resource={resource}
			imageCache={imageCache}
			onUpdate={isOwnResource ? handleUpdate : undefined}
			onDelete={isOwnResource ? handleDeleteResource : undefined}
			onLink={!isOwnResource && !isLinked ? handleLink : undefined}
			onUnlink={!isOwnResource && isLinked ? handleUnlink : undefined}
			isLinked={isLinked}
			linkId={linkId}
			logoPreviewURL={resource.logo?.url}
			previewHeight="h-52"
		/>
	);
}

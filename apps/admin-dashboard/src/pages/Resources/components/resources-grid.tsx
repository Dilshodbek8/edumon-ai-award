import { parseAsString, useQueryState } from 'nuqs';
import { ResourceCard } from '@esm-front/shared-ui';
import type { SetPageActions } from '@esm-front/shared/interface';
import type { TResources } from '@esm-front/shared/types';
import { memo, useCallback, useMemo } from 'react';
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
	const [, setId] = useQueryState('id', parseAsString);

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
			onUpdate={handleUpdate}
			logoPreviewURL={resource.logo?.url}
			previewHeight="h-52"
			onDelete={handleDeleteResource}
		/>
	);
}

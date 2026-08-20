import {
	type ResourceDetailResponseDto,
	useFileControllerFindOne,
} from '@esm-front/shared';
import { useFileUrl } from '@esm-front/shared/hooks';
import type { TResources } from '@esm-front/shared/types';
import { ResourceCard } from '@esm-front/shared-ui';
import { memo } from 'react';
import { useNavigate } from 'react-router-dom';

interface Props {
	readonly resources: ResourceDetailResponseDto[];
}

export const ResourcesGrid = memo(({ resources }: Props) => {
	return (
		<div className="my-3 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
			{Array.isArray(resources)
				? resources.map((resource) => (
						<ResourceItem key={resource.id} resource={resource} />
					))
				: null}
		</div>
	);
});

interface ResourceItemProps {
	resource: ResourceDetailResponseDto;
}

export function ResourceItem({ resource }: ResourceItemProps) {
	const navigate = useNavigate();
	const { url: fileUrl } = useFileUrl({ fileId: resource.file?.id });
	const { data: previewLogoURL } = useFileControllerFindOne<string>(
		resource.logo?.id,
		{ redirect: 'false' },
		{
			query: {
				queryKey: ['resource-logo', resource.logo?.id],
				enabled: !!resource.logo?.id,
			},
		},
	);

	const fileCache = new Map<string, string>();
	if (resource.file?.id && fileUrl) {
		fileCache.set(resource.file.id, fileUrl);
	}

	return (
		<ResourceCard
			key={resource.id}
			resource={resource as TResources}
			imageCache={fileCache}
			onResourceClick={() => navigate(`/resources/${resource.id}`)}
			logoPreviewURL={previewLogoURL}
			previewHeight="h-64"
			showActions={false}
		/>
	);
}

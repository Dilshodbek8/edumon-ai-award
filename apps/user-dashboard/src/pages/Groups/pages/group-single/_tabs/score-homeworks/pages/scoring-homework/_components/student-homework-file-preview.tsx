import { useFileControllerFindOneWithInfo } from '@esm-front/shared';
import { FilePreview } from '@esm-front/shared-ui';
import type { UploadedFileInfoProps } from '@esm-front/shared/types';

export default function StudentHomeworkFilePreview({
	fileIdentifier,
}: {
	fileIdentifier: string;
}) {
	const { data: file } = useFileControllerFindOneWithInfo<UploadedFileInfoProps>(
		fileIdentifier!,
	);
	return (
		<FilePreview
			isFileDownloadable={true}
			isDeletePermissionGranted={false}
			fileIdentifier={fileIdentifier}
			fileData={file}
		/>
	);
}

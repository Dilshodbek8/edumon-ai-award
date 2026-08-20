import { FilePreview } from '@esm-front/shared-ui';
import type { StudentHomeworkDetailDto } from '@esm-front/shared';

export default function StudentHomeworkFilePreview({
	homework,
}: {
	homework: StudentHomeworkDetailDto;
}) {
	return (
		<FilePreview
			isDeletePermissionGranted={false}
			fileIdentifier={homework?.file_id as string}
			isFileDownloadable={true}
			fileData={homework?.file}
		/>
	);
}

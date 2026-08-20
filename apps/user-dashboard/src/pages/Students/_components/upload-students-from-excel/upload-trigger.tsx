import { FileUploader, getFileIcon } from '@esm-front/shared-ui';
import { EXCEL_ACCEPT } from '@esm-front/shared/variables';
import { CloudUpload } from 'lucide-react';
import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { downloadEmptyStudentTemplate } from '../../utils/excel-upload';

interface Props {
	readonly handleFileUpload: (file: File) => void;
}

const ExcelUploadTrigger: FC<Props> = ({ handleFileUpload }) => {
	const { t } = useTranslation();

	return (
		<div className="flex flex-col gap-3">
			<div className="flex flex-col gap-2">
				<h4 className="text-sm">{t('Shablon')}</h4>
				<div className="flex items-center space-x-4 rounded-lg border bg-white p-3 shadow-sm dark:bg-accent">
					<div className="flex-shrink-0">{getFileIcon()}</div>
					<div className="flex-1">
						<p className="font-medium text-gray-700 text-sm dark:text-slate-50">
							{t('Shablon Excel shakli')}
						</p>
					</div>
					<button
						type="button"
						title="Download template"
						className="flex-shrink-0 rounded-md border p-1 text-gray-500 transition hover:text-gray-700 dark:border-gray-500"
					>
						<CloudUpload onClick={downloadEmptyStudentTemplate} className="h-5 w-5" />
					</button>
				</div>
			</div>

			<div className="relative">
				<FileUploader
					accept={EXCEL_ACCEPT}
					acceptFilesPlaceholder={t(
						'Faqat CSV, XLS, XLSX formatlarida fayl tanlang',
					)}
					onValueChange={(file) => {
						if (file) handleFileUpload(file);
					}}
				/>
			</div>
		</div>
	);
};

export default ExcelUploadTrigger;

import { getFileIcon } from '@esm-front/shared-ui';
import { CloudUpload } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import * as XLSX from 'xlsx';

const DownloadQuestionsExcelTemplate = () => {
	const { t } = useTranslation();

	const downloadExcelQuestionsTemplate = () => {
		const headerRow = [
			'№',
			'Correct Answer Number',
			'Question',
			'1',
			'2',
			'3',
			'4',
			'5',
			'6',
			'7',
		];

		const ws = XLSX.utils.aoa_to_sheet([headerRow]);

		// Optional: bold + center the header
		const headerStyle = {
			alignment: { horizontal: 'center', vertical: 'center' },
			font: { bold: true },
		};

		headerRow.forEach((_, colIndex) => {
			const cellRef = XLSX.utils.encode_cell({ r: 0, c: colIndex });
			if (ws[cellRef]) {
				ws[cellRef].s = headerStyle;
			}
		});

		// Optional: freeze top row
		ws['!freeze'] = { xSplit: 0, ySplit: 1 };

		// Column widths
		ws['!cols'] = [
			{ wch: 5 }, // №
			{ wch: 22 }, // Correct Answer Number
			{ wch: 50 }, // Question
			{ wch: 10 },
			{ wch: 10 },
			{ wch: 10 }, // 1–3
			{ wch: 10 },
			{ wch: 10 },
			{ wch: 10 },
			{ wch: 10 }, // 4–7
		];

		// Row height
		ws['!rows'] = [{ hpx: 25 }];

		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
		XLSX.writeFile(wb, 'questions-template.xlsx', { compression: true });
	};

	return (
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
					title={t('Download template')}
					onClick={downloadExcelQuestionsTemplate}
					className="flex-shrink-0 rounded-md border p-1 text-gray-500 transition hover:text-gray-700 dark:border-gray-500"
				>
					<CloudUpload className="h-5 w-5" />
				</button>
			</div>
		</div>
	);
};

export default DownloadQuestionsExcelTemplate;

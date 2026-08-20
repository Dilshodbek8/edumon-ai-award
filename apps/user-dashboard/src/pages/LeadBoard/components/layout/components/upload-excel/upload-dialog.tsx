import {
	Button,
	cn,
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	FileUploader,
	getFileIcon,
} from '@esm-front/shared-ui';
import { EXCEL_ACCEPT } from '@esm-front/shared/variables';
import { zodResolver } from '@hookform/resolvers/zod';
import { CloudUpload, LayoutList } from 'lucide-react';
import {
	type Dispatch,
	type SetStateAction,
	useCallback,
	useState,
} from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import { z } from 'zod';
import Template from '../../../../../../assets/template/lead-list-template.xlsx?url';
import ExcellUploadedLeadsDataTable, {
	type TEntFileResult,
} from './uploaded-leads';

type Props = {
	isOpen: boolean;
	setIsOpen: Dispatch<SetStateAction<boolean>>;
};

const UploadEntDialog: React.FC<Props> = ({ isOpen, setIsOpen }) => {
	const { t } = useTranslation();

	const formSchema = z.object({
		file: z.string({ required_error: t('Majburiy maydon') }),
	});

	const [data, setData] = useState<TEntFileResult[]>([]);

	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		mode: 'onChange',
	});

	const [isTableOpen, setIsTableOpen] = useState<boolean>(false);

	const parseFileAndReturnWithInfluencers = useCallback(
		(acceptedFiles: File) => {
			const file = acceptedFiles as File;
			if (!file) {
				toast.error(t('Fayl tanlanmagan'));
				return;
			}
			const reader = new FileReader();
			const extension = file.name.split('.').pop()?.toLowerCase();
			reader.onload = (e: ProgressEvent<FileReader>) => {
				if (!e.target?.result) {
					toast.error(t("Faylni o'qib chiqishda xatolik bo'ldi"));
					return;
				}
				const result = e.target.result as ArrayBuffer;
				const data = new Uint8Array(result);
				let workbook: XLSX.WorkBook;

				if (extension === 'csv') {
					workbook = XLSX.read(data, { type: 'array', raw: true });
				} else {
					workbook = XLSX.read(data, { type: 'array' });
				}

				const sheetName = workbook.SheetNames[0];
				const worksheet = workbook.Sheets[sheetName];
				const json = XLSX.utils.sheet_to_json(worksheet);
				setData(json as unknown as TEntFileResult[]);
				if (json.length === 0) {
					toast.error(t("Ma'lumotlarni yuklashda xatolik bo'ldi"));
					return [];
				}
			};
			if (['csv', 'xlsx', 'xls'].includes(extension || '')) {
				reader.readAsArrayBuffer(file);
			}
		},
		[],
	);

	const handleDownloadTemplate = () => {
		const link = document.createElement('a');

		link.href = Template;
		link.download = 'lead-list-template.xlsx';

		document.body.appendChild(link);
		link.click();
		document.body.removeChild(link);
	};

	const handleCancel = () => setIsTableOpen(false);

	const handleSave = () => {
		for (let i = 0; i < data.length; i++) {
			const keys = Object.keys(data[i]);
			if (
				!keys.includes('Ismi') ||
				!keys.includes('Familyasi') ||
				!keys.includes('Tel')
			) {
				toast.error(
					t("Ma'lumotlarni tekshirib to'g'ri ekanligiga ishonch hosil qiling"),
				);
				return;
			}
		}
		setIsTableOpen(true);
	};

	const handleClose = () => {
		setIsOpen(false);
		setIsTableOpen(false);
		setData([]);
	};

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<DialogContent
				className={cn(
					!isTableOpen && 'sm:max-w-md w-full max-w-full',
					'max-w-full p-4',
				)}
			>
				{isTableOpen && (
					<DialogHeader>
						<Button
							variant="outline"
							size="icon"
							className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<LayoutList className="h-5 w-5" />
						</Button>
						<DialogTitle>{t('Leadlarni exel orqali dasturga yuklash')}</DialogTitle>
						<DialogDescription>
							{t(
								"Yuklangan ma'lumotlarni tekshirib to'g'ri ekanligiga ishonch hosil qiling",
							)}
						</DialogDescription>
					</DialogHeader>
				)}
				{isTableOpen ? (
					<ExcellUploadedLeadsDataTable
						data={data}
						onCancel={handleCancel}
						handleClose={handleClose}
					/>
				) : (
					<FormProvider {...form}>
						<form>
							<div className="m-auto flex flex-col items-center">
								<Button
									variant="outline"
									size="icon"
									className="my-2 [&_svg:not([class*='size-'])]:size-5 h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
								>
									<CloudUpload className="h-5 w-5" />
								</Button>
								<DialogTitle className="my-2 font-medium">
									{t('Leadlarni exel orqali dasturga yuklash')}
								</DialogTitle>
								<DialogDescription>
									{t('Dasturga excel faylni yuklashdan oldin shablonni yuklab oling')}
								</DialogDescription>
							</div>
							<div className="mt-4 mb-5 flex flex-col gap-2">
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
										title={'Download template'}
										className="flex-shrink-0 rounded-md border p-1 text-gray-500 transition hover:text-gray-700 dark:border-gray-500"
									>
										<CloudUpload onClick={handleDownloadTemplate} className="h-5 w-5" />
									</button>
								</div>
							</div>
							<div className="mb-3">
								<FileUploader
									accept={EXCEL_ACCEPT}
									acceptFilesPlaceholder={t(
										'Faqat CSV, XLS, XLSX formatlarida fayl tanlang',
									)}
									onValueChange={(file) => {
										if (file) parseFileAndReturnWithInfluencers(file);
									}}
								/>
							</div>

							<DialogFooter className="grid grid-cols-2 gap-3">
								<Button
									type="button"
									variant={'outline'}
									className="rounded-lg"
									onClick={handleClose}
								>
									{t('Bekor qilish')}
								</Button>
								<Button
									className="rounded-lg"
									onClick={handleSave}
									disabled={data.length === 0}
									type="button"
								>
									{t('Saqlash')}
								</Button>
							</DialogFooter>
						</form>
					</FormProvider>
				)}
			</DialogContent>
		</Dialog>
	);
};

export default UploadEntDialog;

import {
	handleApiError,
	useStudentUserControllerCreateStudentsFromExcel,
} from '@esm-front/shared';
import {
	Button,
	cn,
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	useFormConfirmationHandler,
} from '@esm-front/shared-ui';
import { checkEmailIsValid, correctPhoneNumber } from '@esm-front/shared/utils';
import { useQueryClient } from '@tanstack/react-query';
import { CloudUpload } from 'lucide-react';
import { nanoid } from 'nanoid';
import { useState, type Dispatch, type SetStateAction } from 'react';
import { useTranslation } from 'react-i18next';
import { isValidPhoneNumber } from 'react-phone-number-input';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import useUserStore from '../../../../store/useUserDataStore';
import type {
	TTransformattedStudent,
	WorksheetImportData,
} from '../../types/worksheet-import-data';
import { excelHeaders } from '../../utils/excel-upload';
import ExcelUploadTrigger from './upload-trigger';
import UploadedStudentsTable from './uploaded-students-table';

interface Props {
	readonly isOpen: boolean;
	readonly setIsOpen: Dispatch<SetStateAction<boolean>>;
}

export default function UploadStudentsFromExcel({ isOpen, setIsOpen }: Props) {
	const { userData } = useUserStore();
	const { t } = useTranslation();
	const queryClient = useQueryClient();

	const [uploadedStudents, setUploadedStudents] = useState<
		Array<TTransformattedStudent>
	>([]);

	const importExcelMutation = useStudentUserControllerCreateStudentsFromExcel({
		mutation: {
			onSuccess: () => {
				queryClient.invalidateQueries({ queryKey: ['students'] });
				toast.success(t('Yuklash muvaffaqiyatli'));
				setUploadedStudents([]);
				setIsOpen(false);
			},
			onError: (err) => handleApiError(err),
		},
	});

	const handleFileUpload = (file: File) => {
		if (!file) return;

		const reader = new FileReader();
		reader.onload = (event) => {
			try {
				const data = new Uint8Array(event.target?.result as ArrayBuffer);
				const workbook = XLSX.read(data, { type: 'array' });

				// Get the first worksheet
				const worksheetName = workbook.SheetNames[0];
				const worksheet = workbook.Sheets[worksheetName];

				// Convert to JSON
				const jsonData = XLSX.utils.sheet_to_json<WorksheetImportData>(worksheet);
				console.log(jsonData, 887);
				if (jsonData.length === 0) {
					toast.warn(t("Excel faylda ma'lumot topilmadi! Boshqa file fayl tanlang"));
					return;
				}

				// Pass the data back to the parent component
				const hasIncorrectHeader = hasEachHeaderKeyCorrect(jsonData);

				// Check if the all headers are correct
				if (hasIncorrectHeader) {
					toast.warn(
						t(
							"Excel faylini tahlil qilib bo'lmadi. Qatorlarni nomlashda xatolik mavjud",
						),
					);
					return;
				}

				const formattedData = transFormatData(jsonData);
				setUploadedStudents(formattedData);
			} catch (error) {
				console.error('Error parsing Excel file:', error);
				toast.warn(
					t(
						"Excel faylini tahlil qilib bo'lmadi. Iltimos, formatni tekshiring va qayta urinib ko'ring",
					),
				);
			}
		};

		reader.readAsArrayBuffer(file);
	};

	function hasEachHeaderKeyCorrect(importData: Array<WorksheetImportData>) {
		let hasIncorrectHeader = false;

		for (let i = 0; i < importData.length; i++) {
			const student = importData[i];
			Object.keys(student).forEach((key) => {
				if (!excelHeaders.includes(key)) {
					hasIncorrectHeader = true;
				}
			});
		}

		return hasIncorrectHeader;
	}

	function uploadTransformatedData(
		formattedData: Array<TTransformattedStudent>,
	) {
		importExcelMutation.mutateAsync({
			data: {
				branch_id: userData?.active_branch_id as string,
				created_by_id: userData?.worker_id!,
				students: formattedData?.map((student) => {
					const cleanedPhoneNumber = student.phone_number.replace(/[^0-9]/g, '');
					student.phone_number = `+${cleanedPhoneNumber}`;
					return {
						first_name: student.first_name,
						last_name: student.last_name,
						email: student.email,
						phone_number: student.phone_number,
					};
				}),
			},
		});
	}

	function transFormatData(data: WorksheetImportData[]) {
		const transformedData = data?.map((item) => {
			// Correct the phone number
			const correctedPhone =
				correctPhoneNumber(`${item?.Telefon}`) || item?.Telefon;

			return {
				id: nanoid(),
				first_name: item?.Ismi,
				last_name: item?.Familiya,
				email: item?.Email,
				phone_number: correctedPhone,
			};
		});
		return transformedData;
	}

	function checkEachFieldIsCorrect() {
		const errors: Record<string, string> = {};

		if (!uploadedStudents?.length) return errors;

		for (let i = 0; i < uploadedStudents.length; i++) {
			const student = uploadedStudents[i];
			const rowErrors: string[] = [];

			// Check required fields
			if (!student?.first_name?.trim()) {
				errors[`first_name-${i}`] = t('Ism majburiy');
				rowErrors.push(t('Ism majburiy'));
			}

			if (!student?.last_name?.trim()) {
				errors[`last_name-${i}`] = t('Familiya majburiy');
				rowErrors.push(t('Familiya majburiy'));
			}

			// Validate email if present
			if (student?.email) {
				const isEmailValid = checkEmailIsValid(student.email);
				if (!isEmailValid) {
					errors[`email-${i}`] = t("Email noto'g'ri");
					rowErrors.push(t("Email noto'g'ri"));
				}
			}

			// Validate phone number is required
			if (!student?.phone_number) {
				errors[`phone_number-${i}`] = t('Telefon raqam majburiy');
				rowErrors.push(t('Telefon raqam majburiy'));
			}

			// Validate phone number if present
			if (student?.phone_number) {
				const isPhoneNumberValid = isValidPhoneNumber(
					`${student.phone_number}`,
					'UZ',
				);
				if (!isPhoneNumberValid) {
					errors[`phone_number-${i}`] = t("Telefon raqam noto'g'ri");
					rowErrors.push(t("Telefon raqam noto'g'ri"));
				}
			}
		}

		return errors;
	}

	const isUploaded = uploadedStudents?.length > 0;

	const { handleStateChange } = useFormConfirmationHandler({
		isDirty: isUploaded,
		onConfirm: ({ modalState }) => {
			setIsOpen(modalState);
			setUploadedStudents([]);
		},
	});

	return (
		<Dialog open={isOpen} onOpenChange={handleStateChange}>
			<DialogContent
				className={cn(
					'px-0 pb-0',
					!isUploaded ? 'sm:max-w-md' : 'w-full max-w-5xl max-h-500 overflow-y-auto',
				)}
			>
				<DialogHeader className="px-4 w-full">
					<div className="lg:m-auto w-full flex-col items-start justify-start lg:flex-row lg:items-center lg:text-center space-y-2">
						<Button
							variant="outline"
							size="icon"
							className="h-12 w-12 rounded-full bg-secondary shadow-none hover:bg-secondary dark:bg-background"
						>
							<CloudUpload className="h-5 w-5" />
						</Button>
						<DialogTitle className="font-medium">
							{t('Talabalarni exel orqali dasturga yuklash')}
						</DialogTitle>
						<DialogDescription>
							{t(
								"Ushbu bo'lim orqali Excel shablonini yuklab oling, talabalar ma'lumotlarini to'ldiring va dasturga qayta yuklang",
							)}
						</DialogDescription>
					</div>
				</DialogHeader>

				<div className="h-full px-4 max-w-5xl">
					{isUploaded ? (
						<UploadedStudentsTable
							setUploadedStudents={setUploadedStudents}
							checkEachFieldIsCorrect={checkEachFieldIsCorrect}
							uploadedStudents={uploadedStudents || []}
						/>
					) : (
						<ExcelUploadTrigger handleFileUpload={handleFileUpload} />
					)}
				</div>
				<DialogFooter
					className={cn(
						isUploaded
							? 'sticky items-center z-10 bottom-0 w-full p-4 border-t bg-background'
							: 'p-4 gap-2',
					)}
				>
					<DialogClose asChild>
						<Button full disabled={importExcelMutation?.isPending} variant="outline">
							{t('Bekor qilish')}
						</Button>
					</DialogClose>

					<Button
						onClick={() => uploadTransformatedData(uploadedStudents)}
						disabled={
							!isUploaded || Object.keys(checkEachFieldIsCorrect()).length > 0
						}
						full
						type="button"
						loading={importExcelMutation?.isPending}
					>
						{t('Saqlash')}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}

import type { StudentType } from '@esm-front/shared/types';
import type { TFunction } from 'i18next';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';

export const excelHeaders = ['Ismi', 'Familiya', 'Email', 'Telefon'];

export const downloadStudentsTemplate = (
	availableStudents: Array<StudentType>,
	t: TFunction,
) => {
	if (availableStudents.length === 0) {
		toast(t("Talabalar ro'yhati mavjud emas"));
		return;
	}

	const template = availableStudents?.map((student) => ({
		first_name: student.first_name,
		last_name: student.last_name,
		email: student.email,
		phone_number: student.phone_number,
	}));

	const worksheet = XLSX.utils.json_to_sheet<{
		first_name: string;
		last_name: string;
		email?: string | null;
		phone_number: string;
	}>(template as Array<StudentType>);

	XLSX.utils.sheet_add_aoa(worksheet, [excelHeaders], { origin: 'A1' });

	worksheet['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 25 }, { wch: 15 }];

	worksheet['!rows'] = [
		{ hpx: 20 },
		...Array(template?.length || 0).fill({ hpx: 15 }),
	];

	const workbook = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

	// Generate and download the file
	XLSX.writeFile(workbook, 'student-template.xlsx');
};

export const downloadEmptyStudentTemplate = () => {
	const worksheet = XLSX.utils.aoa_to_sheet([excelHeaders]);

	worksheet['!cols'] = [{ wch: 20 }, { wch: 20 }, { wch: 25 }, { wch: 15 }];
	worksheet['!rows'] = [{ hpx: 20 }];

	const workbook = XLSX.utils.book_new();
	XLSX.utils.book_append_sheet(workbook, worksheet, 'Students');

	XLSX.writeFile(workbook, 'template.xlsx');
};

import { t } from 'i18next';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx';
import type {
	TransformattedQuestions,
	TransformattedQuestionVariant,
} from './transformRowsToQuestionPayload';

/* ──────────────────────────────
   1. Read the file → rows[][] */
export const parseExcelFile = async (file: File): Promise<string[][]> => {
	return new Promise((resolve, reject) => {
		const reader = new FileReader();

		reader.onload = (event) => {
			if (!event.target?.result) {
				reject(new Error('Faylni o‘qib bo‘lmadi'));
				return;
			}

			try {
				const data = new Uint8Array(event.target.result as ArrayBuffer);
				const workbook = XLSX.read(data, { type: 'array' });
				const sheetName = workbook.SheetNames[0];
				const worksheet = workbook.Sheets[sheetName];
				const json = XLSX.utils.sheet_to_json<string[]>(worksheet, {
					header: 1,
				});
				resolve(json);
			} catch (err) {
				reject(err);
			}
		};

		reader.readAsArrayBuffer(file);
	});
};

/* ──────────────────────────────
   2. Transform rows → payload   */
const VARIANTS_COUNT = 7; // columns “1”..“7”
const FIRST_VARIANT_COL = 3; // index where variants start

export function transformatedQuestions(rows: string[][]) {
	const questions: TransformattedQuestions[] = [];

	for (const row of rows) {
		const errorMessage = getValidationError(row);
		if (errorMessage) {
			toast.error(errorMessage);
			return { questions: [] }; // stop on first error
		}

		const parsed = parseQuestionRow(row);
		if (parsed) questions.push(parsed);
	}

	return { questions };
}

/* ──────────────────────────────
   3. Helpers                    */
function getValidationError(row: string[]): string | null {
	const [rowNumber, correctIndexStr, question] = row;
	const correctIndex = +correctIndexStr;

	if (!rowNumber) {
		return t("Barcha savollarda № raqami bo'lishi kerak");
	}

	if (!correctIndexStr) {
		return t("Barcha savollarda to'g'ri javob raqami bo'lishi kerak");
	}

	if (!question) {
		return t("Barcha savollarda savol matni bo'lishi kerak");
	}

	return null;
}

function parseQuestionRow(row: string[]): TransformattedQuestions {
	const [, correctIndexStr, name] = row; // skip № (row[0])
	const correctIndex = +correctIndexStr;
	const variants = extractVariants(row, correctIndex);

	return {
		name,
		test_variants: variants,
	};
}

function extractVariants(
	row: string[],
	correctIndex: number,
): TransformattedQuestionVariant[] {
	const variants: TransformattedQuestionVariant[] = [];

	for (let i = 0; i < VARIANTS_COUNT; i++) {
		const cell = row[FIRST_VARIANT_COL + i];
		const text =
			typeof cell === 'string' || typeof cell === 'number'
				? cell.toString().trim()
				: '';

		if (!text) continue;

		variants.push({
			name: text,
			is_correct: i + 1 === correctIndex, // correctIndex is 1‑based
			photo_id: null,
		});
	}

	return variants;
}

export function filterValidQuestionRows(rows: string[][]): string[][] {
	/**
	 * Skip uploaded header row
	 */

	const actualQuestionsRows = rows.slice(1);

	return actualQuestionsRows.filter(
		(row) =>
			Array.isArray(row) &&
			row.some((cell) => typeof cell === 'string' || typeof cell === 'number'),
	);
}

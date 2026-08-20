import { parseAsString, parseAsStringLiteral } from 'nuqs';

// Dashboard: from_date, to_date, group_id
export const dashboardSearchParams = {
	from_date: parseAsString,
	to_date: parseAsString,
	group_id: parseAsString,
};

// Schedule: from_date, to_date
export const scheduleSearchParams = {
	from_date: parseAsString,
	to_date: parseAsString,
};

// Vocabulary
export const vocabularyTabParser = parseAsStringLiteral([
	'all-words',
	'train',
] as const);

export const vocabularyGroupParser = parseAsStringLiteral([
	'by_theme',
	'by_deck',
] as const);

// Profile
export const profileTabParser = parseAsStringLiteral([
	'profile-info',
	'password-change',
] as const);

// AI Tutor
export const aiTutorSearchParams = {
	lessonId: parseAsString,
	openModuleId: parseAsString,
};

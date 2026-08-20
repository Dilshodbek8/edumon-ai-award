import type { TestSectionEntitySkillType } from '@esm-front/shared';
import { BookOpen, FileText, Headphones, Mic, PenTool } from 'lucide-react';
import type { TFunction } from 'i18next';
import { createElement } from 'react';

export type SkillType = TestSectionEntitySkillType | 'RESULTS';

export interface SectionScoreData {
	score: number;
	feedback?: string;
}

export const getSkillIcon = (skill: SkillType, size: 'sm' | 'md' = 'sm') => {
	const className = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
	switch (skill) {
		case 'READING':
			return createElement(BookOpen, { className });
		case 'LISTENING':
			return createElement(Headphones, { className });
		case 'WRITING':
			return createElement(PenTool, { className });
		case 'SPEAKING':
			return createElement(Mic, { className });
		default:
			return createElement(FileText, { className });
	}
};

export const getSkillLabel = (skill: SkillType, t: TFunction) => {
	switch (skill) {
		case 'READING':
			return t('Reading');
		case 'LISTENING':
			return t('Listening');
		case 'WRITING':
			return t('Writing');
		case 'SPEAKING':
			return t('Speaking');
		case 'RESULTS':
			return t('Results Summary');
		default:
			return skill;
	}
};

export const getSkillColor = (skill: string) => {
	switch (skill) {
		case 'READING':
			return 'bg-blue-50 border-blue-200 text-blue-700';
		case 'LISTENING':
			return 'bg-purple-50 border-purple-200 text-purple-700';
		case 'WRITING':
			return 'bg-green-50 border-green-200 text-green-700';
		case 'SPEAKING':
			return 'bg-orange-50 border-orange-200 text-orange-700';
		default:
			return 'bg-gray-50 border-gray-200 text-gray-700';
	}
};

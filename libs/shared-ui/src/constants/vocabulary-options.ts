import { CEFRLevel, CreatorType, WordType } from '@esm-front/shared';
import i18n from 'i18next';

const t = i18n.t.bind(i18n);

export const WORD_TYPE_OPTIONS = [
	{
		value: WordType.NOUN,
		get label() {
			return t('Noun (Ot)');
		},
	},
	{
		value: WordType.VERB,
		get label() {
			return t("Verb (Fe'l)");
		},
	},
	{
		value: WordType.ADJECTIVE,
		get label() {
			return t('Adjective (Sifat)');
		},
	},
	{
		value: WordType.ADVERB,
		get label() {
			return t('Adverb (Ravish)');
		},
	},
	{
		value: WordType.PRONOUN,
		get label() {
			return t('Pronoun (Olmosh)');
		},
	},
	{
		value: WordType.PREPOSITION,
		get label() {
			return t("Preposition (Ko'makchi)");
		},
	},
	{
		value: WordType.CONJUNCTION,
		get label() {
			return t("Conjunction (Bog'lovchi)");
		},
	},
	{
		value: WordType.INTERJECTION,
		get label() {
			return t('Interjection (Undov)');
		},
	},
	{
		value: WordType.OTHER,
		get label() {
			return t('Other (Boshqa)');
		},
	},
];

export const CEFR_LEVEL_OPTIONS = [
	{
		value: CEFRLevel.A1,
		get label() {
			return t("A1 - Beginner (Boshlang'ich)");
		},
	},
	{
		value: CEFRLevel.A2,
		get label() {
			return t('A2 - Elementary (Elementar)');
		},
	},
	{
		value: CEFRLevel.B1,
		get label() {
			return t("B1 - Intermediate (O'rta)");
		},
	},
	{
		value: CEFRLevel.B2,
		get label() {
			return t("B2 - Upper-Intermediate (O'rta-yuqori)");
		},
	},
	{
		value: CEFRLevel.C1,
		get label() {
			return t('C1 - Advanced (Yuqori)');
		},
	},
	{
		value: CEFRLevel.C2,
		get label() {
			return t('C2 - Proficiency (Mukammal)');
		},
	},
];

export const CREATOR_TYPE_OPTIONS = [
	{
		value: CreatorType.ADMINISTRATION,
		get label() {
			return t('Tashqi');
		},
	},
	{
		value: CreatorType.CLIENT,
		get label() {
			return t('Shaxsiy');
		},
	},
];

import { ReqDemoOrgTypeEnum } from '@esm-front/shared/enum';
import type { TFunction } from 'i18next';
import { nanoid } from 'nanoid';
import { isValidPhoneNumber } from 'react-phone-number-input';
import type { FormConfig } from '../types/forms';

export const bookDemoFormConfig = (t: TFunction): FormConfig[] => [
	{
		id: nanoid(),
		title: t('Shaxsiy demo versiyani buyurtma qiling'),
		description: t(
			"Mahsulot bo'yicha mutaxassislarimiz bilan 30 daqiqalik jonli namoyishda barcha savollaringizga javob oling.",
		),

		fields: [
			{
				name: 'firstName',
				label: t('Ismi'),
				type: 'text',
				id: nanoid(),
				inputType: 'input',
				placeholder: t('Ismingizni kiriting'),
				validation: {
					rules: [
						{
							method: 'max',
							params: [
								100,
								{
									message: t('Maksimal uzunlik - 100 ta belgi'),
								},
							],
						},
						{
							method: 'min',
							params: [
								2,
								{
									message: t('Minimal uzunlik - 2 ta belgi'),
								},
							],
						},
					],
					type: 'string',
				},
			},
			{
				name: 'lastName',
				label: t('Familiya'),
				type: 'text',
				id: nanoid(),
				inputType: 'input',
				placeholder: t(' Familiyangizni kiriting'),
				validation: {
					rules: [
						{
							method: 'max',
							params: [
								100,
								{
									message: t('Maksimal uzunlik - 100 ta belgi'),
								},
							],
						},
						{
							method: 'min',
							params: [
								2,
								{
									message: t('Minimal uzunlik - 2 ta belgi'),
								},
							],
						},
					],
					type: 'string',
				},
			},
		],
		defaultValues: {
			firstName: '',
			lastName: '',
		},
	},

	{
		id: nanoid(),
		title: t("O'quv markazingiz nomi qanday?"),
		description: '',
		fields: [
			{
				name: 'businessName',
				label: t("O'quv markazi nomi"),
				type: 'text',
				inputType: 'input',
				id: nanoid(),
				placeholder: t("O'quv markazi nomini kiriting"),
				validation: {
					rules: [
						{
							method: 'max',
							params: [100],
						},
						{
							method: 'min',
							params: [
								2,
								{
									message: t('Minimal uzunlik - 2 ta belgi'),
								},
							],
						},
					],
					type: 'string',
					refine: {
						condition: (value: unknown) => {
							if (typeof value !== 'string') return false;
							return value.trim() !== '';
						},
						message: t("Bu maydon bo'sh bo'lishi mumkin emas"),
					},
				},
			},
		],
		defaultValues: {
			businessName: '',
		},
	},

	{
		id: nanoid(),
		title: t('Siz kim sifatida faoliyat yuritasiz?'),
		description: t("O'zingizga mos variantni tanlang"),
		fields: [
			{
				id: nanoid(),
				inputType: 'radio',
				name: 'org_type',
				type: 'radio',
				options: [
					{
						label: t("Mustaqil o'qituvchi"),
						value: ReqDemoOrgTypeEnum.INDIVIDUAL,
					},
					{
						label: t("O'quv markazi vakili"),
						value: ReqDemoOrgTypeEnum.LEGAL_ENTITY,
					},
				],
				validation: {
					rules: [
						{
							method: 'min',
							params: [
								1,
								{
									message: t('Iltimos, variantlardan birini tanlang'),
								},
							],
						},
					],
					type: 'string',
				},
			},
		],
		defaultValues: {
			org_type: ReqDemoOrgTypeEnum.INDIVIDUAL,
		},
	},

	{
		id: nanoid(),
		title: t("O'quvchilar soni nechta?"),
		description: t("O'rtacha nechta o'quvchiga ta'lim berasiz"),
		fields: [
			{
				id: nanoid(),
				inputType: 'providers-select-count-input',
				type: 'providers-select-count',
				placeholder: t("O'quvchilar sonini tanlang"),
				label: t("O'quvchilar soni"),
				options: [
					{
						label: t('10 gacha'),
						value: '1',
					},
					{
						label: '10-30',
						value: '2',
					},
					{
						label: '30-100',
						value: '3',
					},
					{
						label: t('100 dan ortiq'),
						value: '4',
					},
				],
				name: 'providersCount',
				validation: {
					rules: [
						{
							method: 'min',
							params: [
								1,
								{
									message: t("Iltimos, o'quvchilar sonini tanlang"),
								},
							],
						},
					],
					type: 'string',
				},
			},
		],
		defaultValues: {
			providersCount: '',
		},
	},

	{
		id: nanoid(),
		title: t('Vaqtni tanlang'),
		description: t("Demo ko'rsatish uchun qulay vaqtni tanlang"),
		fields: [
			{
				id: nanoid(),
				name: 'slotId',
				type: 'date',
				inputType: 'input',
				label: t('Vaqt'),
				validation: {
					rules: [
						{
							method: 'min',
							params: [
								1,
								{
									message: t("Bu maydonni to'ldirish majburiy."),
								},
							],
						},
					],
					type: 'string',
				},
			},
		],
		defaultValues: {
			slotId: '',
		},
	},

	{
		id: nanoid(),
		title: t('Telefon raqamingiz qanday?'),
		description: t('Hisobingizni tasdiqlash uchun sizga SMS xabar yuboramiz.'),
		fields: [
			{
				inputType: 'text',
				id: nanoid(),
				name: 'phoneNumber',
				type: 'phoneInput',
				validation: {
					rules: [
						{
							method: 'min',
							params: [
								10,
								{
									message: t('Minimal uzunlik - 10 ta belgi'),
								},
							],
						},
						{
							method: 'max',
							params: [
								20,
								{
									message: t('Maksimal uzunlik - 20 ta belgi'),
								},
							],
						},
					],
					refine: {
						condition: (value: unknown) => {
							return isValidPhoneNumber(value as string);
						},
						message: t("Telefon raqam noto'g'ri"),
					},
					type: 'string',
				},
			},
		],
	},

	{
		id: nanoid(),
		title: t('Telefon raqamingizni tasdiqlang'),
		description: t('6 xonali kodni kiriting'),
		fields: [
			{
				id: nanoid(),
				name: 'code',
				inputType: 'text',
				type: 'otp',
				validation: {
					rules: [
						{
							method: 'min',
							params: [
								6,
								{
									message: t('Sizga yuborilgan kodni kiriting.'),
								},
							],
						},
						{
							method: 'max',
							params: [
								7,
								{
									message: t('Bu maydon ortiqcha.'),
								},
							],
						},
					],
					type: 'string',
				},
			},
		],
		defaultValues: {
			code: '',
		},
	},
];

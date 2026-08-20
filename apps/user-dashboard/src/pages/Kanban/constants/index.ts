export type BoardBackground = {
	id: string;
	src: string;
	tags: string[];
	variants: {
		src: string;
		width: number;
	}[];
};

export const boardBackgrounds: Array<BoardBackground> = [
	{
		id: 'backgroundImage1',
		src: 'https://img.freepik.com/free-photo/painting-mountain-lake-with-mountain-background_188544-9126.jpg',
		tags: ['gradient', 'blue', 'purple', 'abstract', 'modern'],
		variants: [
			{
				width: 640,
				src: 'https://img.freepik.com/free-photo/painting-mountain-lake-with-mountain-background_188544-9126.jpg?w=640',
			},
			{
				width: 1280,
				src: 'https://img.freepik.com/free-photo/painting-mountain-lake-with-mountain-background_188544-9126.jpg?w=1280',
			},
			{
				width: 1920,
				src: 'https://img.freepik.com/free-photo/painting-mountain-lake-with-mountain-background_188544-9126.jpg?w=1920',
			},
			{
				width: 2560,
				src: 'https://img.freepik.com/free-photo/painting-mountain-lake-with-mountain-background_188544-9126.jpg?w=2560',
			},
			{
				width: 3840,
				src: 'https://img.freepik.com/free-photo/painting-mountain-lake-with-mountain-background_188544-9126.jpg?w=3840',
			},
		],
	},
	{
		id: 'backgroundImage2',
		src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920',
		tags: ['cityscape', 'modern', 'urban'],
		variants: [
			{
				width: 640,
				src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=640',
			},
			{
				width: 1024,
				src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1024',
			},
			{
				width: 1280,
				src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1280',
			},
			{
				width: 1920,
				src: 'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920',
			},
		],
	},
	{
		id: 'backgroundImage3',
		src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1920',
		tags: ['nature', 'forest', 'trees'],
		variants: [
			{
				width: 640,
				src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=640',
			},
			{
				width: 1024,
				src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1024',
			},
			{
				width: 1280,
				src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1280',
			},
			{
				width: 1920,
				src: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?w=1920',
			},
		],
	},
	{
		id: 'backgroundImage4',
		src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920',
		tags: ['technology', 'circuits', 'abstract'],
		variants: [
			{
				width: 640,
				src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=640',
			},
			{
				width: 1024,
				src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1024',
			},
			{
				width: 1280,
				src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1280',
			},
			{
				width: 1920,
				src: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1920',
			},
		],
	},
	{
		id: 'backgroundImage5',
		src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1920',
		tags: ['gradient', 'colorful', 'abstract'],
		variants: [
			{
				width: 640,
				src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=640',
			},
			{
				width: 1024,
				src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1024',
			},
			{
				width: 1280,
				src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1280',
			},
			{
				width: 1920,
				src: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1920',
			},
		],
	},
];

export const cardLabelColors = [
	{
		id: '#F60000',
	},
	{
		id: '#FF8C00',
	},
	{
		id: '#FFEE00',
	},
	{
		id: '#4DE94C',
	},
	{
		id: '#3783FF',
	},
	{
		id: '#4815AA',
	},
];

'use client';

import { buttonVariants } from '@esm-front/shared-ui';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

export default function CompleteSteps() {
	const { t } = useTranslation();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	// Faster animation variants
	const checkVariants = {
		hidden: {
			pathLength: 0,
			opacity: 0,
		},
		visible: {
			pathLength: 1,
			opacity: 1,
			transition: {
				pathLength: { duration: 0.6, ease: [0.43, 0.13, 0.23, 0.96] },
				opacity: { duration: 0.2 },
			},
		},
	};

	const circleVariants = {
		hidden: {
			scale: 0.8,
			opacity: 0,
		},
		visible: {
			scale: 1,
			opacity: 1,
			transition: {
				scale: { duration: 0.5, bounce: 0.3 },
				opacity: { duration: 0.3 },
			},
		},
	};

	if (!mounted) return null;

	return (
		<div className="flex h-screen flex-col items-center justify-center gap-5">
			<div className="mb-2 relative h-16 w-16">
				<motion.svg
					xmlns="http://www.w3.org/2000/svg"
					width="64"
					height="64"
					viewBox="0 0 24 24"
					fill="none"
					stroke="currentColor"
					strokeWidth="2"
					strokeLinecap="round"
					strokeLinejoin="round"
					className="text-green-500"
					initial="hidden"
					animate="visible"
				>
					<motion.circle
						cx="12"
						cy="12"
						r="10"
						variants={circleVariants}
						className="text-green-100 fill-green-100"
					/>
					<motion.path
						d="M8 12l3 3 5-5"
						variants={checkVariants}
						className="text-green-500 stroke-green-500"
						strokeWidth="3"
					/>
				</motion.svg>
			</div>
			<h1 className="lg:text-2xl font-semibold text-lg">
				{t('Arizangiz muvaffaqiyatli yuborildi')}
			</h1>

			<p className="text-muted-foreground text-base">
				{t(
					'Bizni tanlaganingiz uchun rahmat. Siz bilan tez oroda aloqaga chiqamiz',
				)}
			</p>

			<Link className={buttonVariants({ variant: 'default' })} href="/">
				{t('Bosh sahifa')}
			</Link>
		</div>
	);
}

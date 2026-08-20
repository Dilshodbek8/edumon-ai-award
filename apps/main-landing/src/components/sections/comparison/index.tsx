'use client';
import { cn } from '@esm-front/shared-ui';
import { Check, X } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SectionLabel } from '../../section-label';

const Comparison = () => {
	const { t } = useTranslation();

	const rows = useMemo(
		() => [
			{
				label: t('To‘lovlar'),
				excel: t('Qo‘l bilan kuzatuv'),
				others: t('Cheklangan to‘lov shlyuzlari'),
				edumon: t('Payme + naqd + kassa — bitta tarixda'),
			},
			{
				label: t('Davomat'),
				excel: t('Qog‘oz daftar'),
				others: t('Faqat veb-sayt'),
				edumon: t("Face ID + qo'lda — mobil ilovada"),
			},
			{
				label: t('Ish haqi'),
				excel: t('Excel formulalari'),
				others: t('Qo‘shimcha modul (haq to‘lanadi)'),
				edumon: t('Avtomatik · 4 ta sxema'),
			},
			{
				label: t('Ota-onalar bilan aloqa'),
				excel: t('Telegram guruhi'),
				others: t('Hech narsa'),
				edumon: t('SMS · Telegram · Ota-ona ilovasi'),
			},
			{
				label: t('AI yordamchi'),
				excel: t('Yo‘q'),
				others: t('Yo‘q yoki cheklangan'),
				edumon: t('Gemini · OpenAI · Anthropic + lokal modellar'),
			},
			{
				label: t('Gamifikatsiya'),
				excel: t('Yo‘q'),
				others: t('Yo‘q yoki cheklangan'),
				edumon: t("Lug'at o'yinlari + tanga tizimi"),
			},
			{
				label: t('IELTS testlari'),
				excel: t('Yo‘q'),
				others: t('Cheklangan'),
				edumon: t('Tayyor testlar + AI generatsiya'),
			},
			{
				label: t('Ota-ona dashboardi'),
				excel: t('Yo‘q'),
				others: t('Yo‘q yoki cheklangan'),
				edumon: t('Davomat, vazifa, balans — real vaqtda'),
			},
		],
		[t],
	);

	return (
		<section
			id="comparison"
			className="scroll-mt-24"
			aria-label={t('Solishtirish')}
		>
			<div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
				<SectionLabel>{t('Solishtirish')}</SectionLabel>
				<h2 className="mt-4 font-semibold text-3xl tracking-[-0.015em] md:text-5xl md:leading-[1.05]">
					{t("Boshqalar bilan solishtirib ko'ring.")}
				</h2>
				<p className="mt-4 font-medium text-base text-muted-foreground md:text-lg">
					{t(
						"Edumon to'g'ridan-to'g'ri taqqoslashdan qo'rqmaydi. Mana o'sha taqqoslash.",
					)}
				</p>
			</div>

			{/* Desktop / tablet */}
			<div className="hidden overflow-hidden rounded-2xl border border-border md:block">
				<table className="w-full text-left">
					<colgroup>
						<col className="w-1/4" />
						<col className="w-1/4" />
						<col className="w-1/4" />
						<col className="w-1/4" />
					</colgroup>
					<thead>
						<tr className="border-border border-b">
							<th className="bg-background p-5" />
							<th className="bg-muted/40 p-5">
								<div className="flex items-center gap-2">
									<X className="h-4 w-4 text-muted-foreground" />
									<span className="font-medium text-muted-foreground text-sm">
										{t('Excel + Telegram')}
									</span>
								</div>
							</th>
							<th className="bg-muted/40 p-5">
								<div className="flex items-center gap-2">
									<X className="h-4 w-4 text-muted-foreground" />
									<span className="font-medium text-muted-foreground text-sm">
										{t('Boshqa platformalar')}
									</span>
								</div>
							</th>
							<th className="bg-brand/[0.07] p-5">
								<div className="flex items-center gap-2">
									<Check className="h-4 w-4 text-brand" strokeWidth={3} />
									<span className="font-semibold text-base">Edumon</span>
									<span className="inline-flex items-center rounded-full bg-brand px-2 py-0.5 font-mono font-medium text-[10px] text-brand-foreground uppercase tracking-wider">
										{t('Tavsiya')}
									</span>
								</div>
							</th>
						</tr>
					</thead>
					<tbody>
						{rows.map((row, i) => (
							<tr
								key={row.label}
								className={cn(
									'border-border/60 border-b last:border-b-0',
									i % 2 === 0 && 'bg-muted/[0.15]',
								)}
							>
								<td className="p-5">
									<div className="font-mono text-[11px] text-muted-foreground uppercase tracking-[0.16em]">
										{String(i + 1).padStart(2, '0')}
									</div>
									<div className="mt-0.5 font-semibold text-foreground text-sm md:text-base">
										{row.label}
									</div>
								</td>
								<td className="p-5 align-top text-muted-foreground text-sm">
									{row.excel}
								</td>
								<td className="p-5 align-top text-muted-foreground text-sm">
									{row.others}
								</td>
								<td className="bg-brand/[0.07] p-5 align-top">
									<div className="flex items-start gap-2">
										<Check
											className="mt-0.5 h-4 w-4 shrink-0 text-brand"
											strokeWidth={3}
										/>
										<span className="font-medium text-foreground text-sm md:text-base">
											{row.edumon}
										</span>
									</div>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Mobile */}
			<div className="flex flex-col gap-3 md:hidden">
				{rows.map((row, i) => (
					<div
						key={row.label}
						className="rounded-xl border border-border bg-background p-4"
					>
						<div className="flex items-center justify-between border-border/60 border-b pb-2">
							<span className="font-semibold text-sm">{row.label}</span>
							<span className="font-mono text-[10px] text-muted-foreground">
								{String(i + 1).padStart(2, '0')}
							</span>
						</div>
						<dl className="mt-2 flex flex-col gap-1.5 text-sm">
							<div className="flex items-start justify-between gap-3">
								<dt className="text-muted-foreground text-xs">Excel</dt>
								<dd className="text-right text-muted-foreground">{row.excel}</dd>
							</div>
							<div className="flex items-start justify-between gap-3">
								<dt className="text-muted-foreground text-xs">
									{t('Boshqa platformalar')}
								</dt>
								<dd className="text-right text-muted-foreground">{row.others}</dd>
							</div>
							<div className="-mx-1 mt-1 flex items-start justify-between gap-3 rounded-md bg-brand/[0.08] px-2 py-1.5">
								<dt className="font-semibold text-brand text-xs">Edumon</dt>
								<dd className="text-right font-medium text-foreground">{row.edumon}</dd>
							</div>
						</dl>
					</div>
				))}
			</div>
		</section>
	);
};

export default Comparison;

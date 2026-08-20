export function checkStudentCoinBalance({
	coin_cost,
	productBalance,
}: {
	coin_cost: number;
	productBalance: number;
}) {
	return coin_cost >= productBalance;
}

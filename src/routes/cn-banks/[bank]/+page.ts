import { banks } from '$lib/cn-banks';
import { error } from '@sveltejs/kit';

export function load({ params }) {
	const bank = banks.find((b) => b.id === params.bank);
	if (!bank) error(404, '找不到该银行');
	return { bank };
}

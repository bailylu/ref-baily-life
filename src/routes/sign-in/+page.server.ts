import { clerkConfigured, clerkPublishableKey } from '$lib/server/clerk-config';

export function load({ platform }) {
	return {
		clerkPublishableKey: clerkPublishableKey(platform?.env),
		clerkConfigured: clerkConfigured(platform?.env)
	};
}

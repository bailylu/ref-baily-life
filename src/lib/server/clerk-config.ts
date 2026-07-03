export function clerkPublishableKey(env: App.Platform['env'] | undefined) {
	return (
		env?.PUBLIC_CLERK_PUBLISHABLE_KEY ||
		env?.VITE_CLERK_PUBLISHABLE_KEY ||
		env?.CLERK_PUBLISHABLE_KEY ||
		''
	);
}

export function clerkFrontendApi(env: App.Platform['env'] | undefined) {
	return env?.CLERK_FAPI || env?.CLERK_FRONTEND_API_URL || '';
}

export function clerkConfigured(env: App.Platform['env'] | undefined) {
	return Boolean(clerkPublishableKey(env) && (env?.CLERK_SECRET_KEY || env?.CLERK_JWT_KEY));
}

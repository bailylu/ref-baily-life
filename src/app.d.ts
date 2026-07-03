declare global {
	interface Window {
		Clerk?: any;
		__internal_ClerkUICtor?: any;
	}

	namespace App {
		interface Platform {
			env: {
				DB?: D1Database;
				APP_URL?: string;
				ADMIN_PASSWORD?: string;
				SESSION_SECRET?: string;
				CRM_API_BASE?: string;
				CRM_API_KEY?: string;
				CLERK_PUBLISHABLE_KEY?: string;
				PUBLIC_CLERK_PUBLISHABLE_KEY?: string;
				VITE_CLERK_PUBLISHABLE_KEY?: string;
				CLERK_SECRET_KEY?: string;
				CLERK_JWT_KEY?: string;
				CLERK_FAPI?: string;
				CLERK_FRONTEND_API_URL?: string;
			};
		}
	}
}

export {};

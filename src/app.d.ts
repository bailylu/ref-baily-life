declare global {
	namespace App {
		interface Platform {
			env: {
				DB?: D1Database;
				/** 下一站的 Worker，登录转给它处理 */
				NXT?: Fetcher;
				/** 下一站的账号库，只读 */
				NXT_DB?: D1Database;
				APP_URL?: string;
				ADMIN_PASSWORD?: string;
				SESSION_SECRET?: string;
				CRM_API_BASE?: string;
				CRM_API_KEY?: string;
			};
			ctx?: ExecutionContext;
		}
	}
}

export {};

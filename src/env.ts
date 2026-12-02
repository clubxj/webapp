import { defineEnvVars } from "@sveltejs/kit/env"

const discordWebhook = (value: string | undefined) => {
	if (!value) return undefined
	const url = new URL(value)
	if (url.protocol !== "https:" || !/^(canary\.|ptb\.)?discord(app)?\.com$/.test(url.hostname))
		throw new Error("must be a Discord webhook URL")
	return url.href
}

export const variables = defineEnvVars({
	SUPABASE_URL: { public: true, static: true },
	SUPABASE_ANON_KEY: { public: true, static: true },
	API_URL: { public: true, static: true },
	SUPABASE_SERVICE_KEY: { public: false, static: false },
	BITCART_API_URL: { public: false, static: false },
	BITCART_API_TOKEN: { public: false, static: false },
	BITCART_STORE_ID: { public: false, static: false },
	DISCORD_NEW_SCRIPTS_WEBHOOK_URL: {
		public: false,
		static: false,
		schema: discordWebhook,
		description: "Discord webhook URL, with ?thread_id=, that gets a post when a script first goes public"
	},
	DISCORD_SCRIPT_UPDATES_WEBHOOK_URL: {
		public: false,
		static: false,
		schema: discordWebhook,
		description:
			"Discord webhook URL, with ?thread_id=, that gets a post when a public script gets a new revision"
	}
})

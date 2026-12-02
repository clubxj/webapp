import { DISCORD_NEW_SCRIPTS_WEBHOOK_URL, DISCORD_SCRIPT_UPDATES_WEBHOOK_URL } from "$app/env/private"
import { fetchPublic, type CachedScript } from "./scripts.server"
import { supabaseAdmin } from "./supabase.server"

const TIMEOUT_MS = 5_000
const NEW_SCRIPT_COLOR = 0x57f287
const UPDATE_COLOR = 0x5865f2

const clip = (text: string, max: number) =>
	text.length <= max ? text : text.slice(0, max - 1).trimEnd() + "…"

async function post(webhook: string, embed: Record<string, unknown>) {
	const response = await fetch(webhook, {
		method: "POST",
		headers: { "content-type": "application/json" },
		body: JSON.stringify({ allowed_mentions: { parse: [] }, embeds: [embed] }),
		signal: AbortSignal.timeout(TIMEOUT_MS)
	})
	if (!response.ok)
		throw new Error(`Discord answered ${response.status}: ${(await response.text()).slice(0, 200)}`)
}

const page = (script: CachedScript, origin: string) => `${origin}/scripts/${script.url}`

async function authorOf(script: CachedScript) {
	const { data, error } = await supabaseAdmin()
		.schema("profiles")
		.from("profiles")
		.select("avatar")
		.eq("id", script.protected.author)
		.maybeSingle()
	if (error) throw error
	return data?.avatar
		? { name: `Author: ${script.author}`, icon_url: data.avatar }
		: { name: `Author: ${script.author}` }
}

const newScriptEmbed = async (script: CachedScript, origin: string) => ({
	author: await authorOf(script),
	title: clip(script.title, 256),
	url: page(script, origin),
	description: clip(script.description, 300),
	color: NEW_SCRIPT_COLOR,
	fields: [
		{ name: "Type", value: script.metadata.type === "premium" ? "Premium" : "Free", inline: true },
		{ name: "Stage", value: script.metadata.stage, inline: true }
	],
	footer: { text: "New script" },
	timestamp: new Date().toISOString()
})

const updateEmbed = async (script: CachedScript, origin: string) => ({
	author: await authorOf(script),
	title: clip(`${script.title} · revision ${script.protected.revision}`, 256),
	url: page(script, origin),
	description: script.protected.changelog ? clip(script.protected.changelog, 2000) : "No changelog.",
	color: UPDATE_COLOR,
	footer: { text: "Script update" },
	timestamp: new Date().toISOString()
})

async function claimNewScript(id: string) {
	const { data, error } = await supabaseAdmin()
		.schema("scripts")
		.from("protected")
		.update({ announced_at: new Date().toISOString() })
		.eq("id", id)
		.is("announced_at", null)
		.select("id")
	if (error) throw error
	return data.length > 0
}

async function unclaimNewScript(id: string) {
	const { error } = await supabaseAdmin()
		.schema("scripts")
		.from("protected")
		.update({ announced_at: null })
		.eq("id", id)
	if (error) throw error
}

export async function announceScript(id: string, origin: string, revisionPublished = false) {
	try {
		const [script] = await fetchPublic(id)
		if (!script) return

		if (DISCORD_NEW_SCRIPTS_WEBHOOK_URL && (await claimNewScript(id))) {
			try {
				await post(DISCORD_NEW_SCRIPTS_WEBHOOK_URL, await newScriptEmbed(script, origin))
			} catch (e) {
				await unclaimNewScript(id)
				throw e
			}
			return
		}

		if (revisionPublished && DISCORD_SCRIPT_UPDATES_WEBHOOK_URL)
			await post(DISCORD_SCRIPT_UPDATES_WEBHOOK_URL, await updateEmbed(script, origin))
	} catch (e) {
		console.error("Could not post the script to Discord", e)
	}
}

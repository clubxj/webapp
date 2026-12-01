import { fail, redirect } from "@sveltejs/kit"
import { errorRef, requireAdmin } from "#lib/server/supabase.server"
import { Constants } from "#lib/types/supabase"

const MAX_DOCUMENT_CHARS = 200_000

export const load = async ({ locals }) => {
	const auth = await requireAdmin(locals)
	if ("status" in auth) redirect(303, auth.status === 401 ? "/auth" : "/")
}

export const actions = {
	// Publishes a new version of a legal document; versions are immutable, and a new scripter_tos or community_tos version asks every creator to accept again.
	publish: async ({ request, locals }) => {
		const auth = await requireAdmin(locals)
		if ("status" in auth) return fail(auth.status, { message: auth.message })

		const data = await request.formData()
		const kind = Constants.info.Enums.kind.find((k) => k === data.get("kind"))
		const content = String(data.get("content") ?? "").trim()
		if (!kind) return fail(400, { message: "Pick a document." })
		if (!content) return fail(400, { message: "The document is empty." })
		if (content.length > MAX_DOCUMENT_CHARS) return fail(400, { message: "The document is too long." })

		// The version number is assigned by a trigger, so the generated type's required `version` is cast away; row level security lets only administrators insert.
		const { error: err } = await locals.supabaseServer
			.schema("info")
			.from("documents")
			.insert({ kind, content } as { kind: typeof kind; content: string; version: number })
		if (err?.code === "42501") return fail(403, { message: "Administrators only." })
		if (err) return fail(500, { message: errorRef("Could not publish the document", err) })

		console.log(`Admin ${auth.user.id} published a new ${kind}`)
		return { message: `Published a new version of ${kind}.`, ok: true }
	}
}

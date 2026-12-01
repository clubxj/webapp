<script lang="ts">
	import Head from "#lib/components/Head.svelte"
	import { enhance } from "$app/forms"
	import { Constants } from "#lib/types/supabase"

	const { form } = $props()

	let documentKind = $state("community_tos")
	let documentContent = $state("")
	let documentStatus = $state("")
	let loadingDocument = $state(false)

	async function loadLatest() {
		loadingDocument = true
		documentStatus = ""
		try {
			const res = await fetch(`/admin/documents/latest?kind=${encodeURIComponent(documentKind)}`)
			if (!res.ok) {
				documentStatus = "Could not load the document."
				return
			}
			const body = await res.json()
			if (body.version === null) {
				documentStatus = `No published version of ${documentKind} yet.`
				return
			}
			documentContent = body.content
			documentStatus = `Loaded v${body.version}.`
		} catch {
			documentStatus = "Could not load the document."
		} finally {
			loadingDocument = false
		}
	}
</script>

<Head title="Documents" description="Publish new versions of the legal documents." noindex />

<header>
	<h1 class="text-2xl font-bold">Documents</h1>
</header>

<form class="nv-float flex flex-col gap-3" method="POST" action="?/publish" use:enhance>
	<span class="nv-title">publish a document</span>
	<p class="nv-dim">
		Adds a new version in markdown; published versions can't be edited. A new <b>scripter_tos</b> or
		<b>community_tos</b> version asks every script creator to accept it again before they can create scripts, upload
		revisions or generate share codes. Their existing scripts keep running.
	</p>

	{#if form?.message}
		<small class={"ok" in form ? "text-success-400" : "text-error-400"}>{form.message}</small>
	{/if}

	<label class="label">
		<span class="label-text">document</span>
		<select class="input" name="kind" bind:value={documentKind} required>
			{#each Constants.info.Enums.kind as kind (kind)}
				<option value={kind}>{kind}</option>
			{/each}
		</select>
	</label>
	<label class="label">
		<span class="label-text">content (markdown)</span>
		<textarea
			class="input min-h-48 font-mono"
			name="content"
			maxlength="200000"
			bind:value={documentContent}
			required></textarea>
	</label>

	<div class="mt-1 flex items-center gap-2">
		<button type="submit" class="btn">publish</button>
		<button type="button" class="btn" onclick={loadLatest} disabled={loadingDocument}>
			load latest version
		</button>
		{#if documentStatus}<small class="nv-dim">{documentStatus}</small>{/if}
	</div>
</form>

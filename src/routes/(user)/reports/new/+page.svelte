<script lang="ts">
	import Head from "#lib/components/Head.svelte"
	import { enhance } from "$app/forms"
	import { KIND_LABELS, REPORT_KINDS, TARGET_LABELS } from "#lib/feedback"

	const { data, form } = $props()
</script>

<Head title="New report" description="Report a website bug or request a feature." noindex />

<section class="mx-auto my-8 flex w-full max-w-3xl flex-col gap-6">
	<header class="flex flex-col gap-1">
		<a href="/reports" class="nv-dim self-start">← reports</a>
		<h1 class="text-2xl font-bold">New report</h1>
		<p class="nv-dim">
			Report a website bug, or request a feature for a script, the SDK, the client or the website. Bugs in
			scripts, the SDK and the client go through the loader's feedback page, which sends the run's log and
			game state with them.
		</p>
	</header>

	<form class="nv-float flex flex-col gap-4" method="POST" use:enhance>
		<fieldset class="flex flex-wrap gap-4">
			<legend class="label-text mb-1">kind</legend>
			{#each REPORT_KINDS as kind (kind)}
				<label class="flex items-center gap-2">
					<input type="radio" name="kind" value={kind} checked={kind === data.kind} />
					{KIND_LABELS[kind]}
				</label>
			{/each}
		</fieldset>

		<label class="label">
			<span class="label-text">about</span>
			<select class="input" name="target">
				{#if data.script}
					<option value="script" selected>{data.script.title}</option>
				{/if}
				<option value="website" selected={!data.script}>{TARGET_LABELS.website}</option>
				<option value="sdk">{TARGET_LABELS.sdk}</option>
				<option value="client">{TARGET_LABELS.client}: loader, injector or agent</option>
			</select>
		</label>
		{#if data.script}
			<input type="hidden" name="script" value={data.script.id} />
		{/if}

		<label class="label">
			<span class="label-text">description</span>
			<textarea class="input min-h-40" name="description" maxlength="2000" required></textarea>
		</label>

		<div class="flex flex-wrap items-center gap-3">
			<button type="submit" class="btn">send</button>
			{#if form?.message}
				<small class="text-error-400">{form.message}</small>
			{/if}
		</div>
	</form>
</section>

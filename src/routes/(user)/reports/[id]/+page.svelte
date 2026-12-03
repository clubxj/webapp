<script lang="ts">
	import { fmt } from "#lib/format.svelte.js"
	import Head from "#lib/components/Head.svelte"
	import JsonTree from "#lib/components/JsonTree.svelte"
	import UUID from "#lib/components/UUID.svelte"
	import { enhance } from "$app/forms"
	import {
		KIND_COLORS,
		KIND_LABELS,
		KIND_PATHS,
		REPORT_KINDS,
		REPORT_STATUSES,
		REPORT_TARGETS,
		reportSubject,
		STATUS_COLORS,
		STATUS_LABELS,
		TARGET_LABELS
	} from "#lib/feedback"

	const { data, form } = $props()
	const report = $derived(data.report)
	const failed = $derived(
		form?.message &&
			!form.message.endsWith("saved.") &&
			!form.message.endsWith("assigned.") &&
			!form.message.endsWith("removed.") &&
			!form.message.endsWith("moved.")
	)
	const subject = $derived(reportSubject(report))
	let stamps = $state(true)
	let tag = $state("")
	const shownLog = $derived(
		data.log?.entries
			.filter((entry) => !tag || entry.tag === tag)
			.map((entry) => (stamps ? entry.stamp : "") + entry.text)
			.join("\n")
	)
</script>

{#snippet json(title: string, value: unknown)}
	<div class="nv-float flex flex-col gap-2">
		<span class="nv-title">{title}</span>
		{#if value}
			<div class="max-h-[30rem] overflow-auto rounded-md bg-(--tn-bg-dark) px-3 py-2 font-mono text-sm">
				<JsonTree {value} />
			</div>
		{:else}
			<p class="nv-dim">None.</p>
		{/if}
	</div>
{/snippet}

<Head title="{KIND_LABELS[report.kind]}: {subject}" description="A bug report or feature request." noindex />

<section class="mx-auto my-8 flex w-full max-w-5xl flex-col gap-6">
	<header class="flex flex-col gap-1">
		<a href={KIND_PATHS[report.kind]} class="nv-dim self-start">← {KIND_LABELS[report.kind]}s</a>
		<h1 class="text-2xl font-bold">
			<span style="color: {KIND_COLORS[report.kind]}">{KIND_LABELS[report.kind]}:</span>
			{#if report.target === "script" && report.script_url}<a href="/scripts/{report.script_url}">{subject}</a
				>{:else}{subject}{/if}
			{#if report.revision}<span class="nv-dim text-base font-normal">revision #{report.revision}</span>{/if}
		</h1>
		<div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
			{#if report.target !== "script" && report.script_title}
				<span class="nv-dim"
					>sent from a run of {#if report.script_url}<a href="/scripts/{report.script_url}"
							>{report.script_title}</a
						>{:else}{report.script_title}{/if}</span
				>
			{/if}
			<span style="color: {STATUS_COLORS[report.status]}">{STATUS_LABELS[report.status]}</span>
			<span>by <b>{report.username}</b></span>
			<span class="nv-dim">{fmt.dateTime(report.created_at)}</span>
			{#if report.assignee}<span class="nv-dim"
					>assigned to <b class="text-(--tn-fg)">{report.assignee}</b></span
				>{/if}
			<UUID uuid={report.id} />
		</div>
	</header>

	<div class="nv-float flex flex-col gap-2">
		<span class="nv-title">description</span>
		<p class="whitespace-pre-wrap">{report.description || "No description."}</p>
	</div>

	{#if data.canManage || data.canMove || data.canDelete}
		<div class="nv-float @container flex flex-wrap items-end gap-4">
			<span class="nv-title">manage</span>
			{#if data.canManage}
				<form
					method="POST"
					action="?/status"
					class="flex w-full flex-col gap-2 @2xl:w-auto @2xl:flex-row @2xl:items-end"
					use:enhance
				>
					<label class="label">
						<span class="label-text">status</span>
						<select class="input" name="status">
							{#each REPORT_STATUSES as status (status)}
								<option value={status} selected={status === report.status}>{STATUS_LABELS[status]}</option>
							{/each}
						</select>
					</label>
					<button type="submit" class="btn">save</button>
				</form>
			{/if}
			{#if data.canAssign}
				<form
					method="POST"
					action="?/assign"
					class="flex w-full flex-col gap-2 @2xl:w-auto @2xl:flex-row @2xl:items-end"
					use:enhance
				>
					<label class="label">
						<span class="label-text">assigned tester</span>
						<select class="input" name="user">
							<option value="" selected={!report.assigned_to}>nobody</option>
							{#each data.testers as tester (tester.id)}
								<option value={tester.id} selected={tester.id === report.assigned_to}
									>{tester.username} ({tester.role})</option
								>
							{/each}
						</select>
					</label>
					<button type="submit" class="btn">assign</button>
				</form>
			{/if}
			{#if data.canMove}
				<form
					method="POST"
					action="?/move"
					class="flex w-full flex-col gap-2 @2xl:w-auto @2xl:flex-row @2xl:items-end"
					use:enhance
				>
					<label class="label">
						<span class="label-text">kind</span>
						<select class="input" name="kind">
							{#each REPORT_KINDS as kind (kind)}
								<option value={kind} selected={kind === report.kind}>{KIND_LABELS[kind]}</option>
							{/each}
						</select>
					</label>
					<label class="label">
						<span class="label-text">about</span>
						<select class="input" name="target">
							{#each REPORT_TARGETS as target (target)}
								{#if target !== "script" || report.script_id}
									<option value={target} selected={target === report.target}>{TARGET_LABELS[target]}</option>
								{/if}
							{/each}
						</select>
					</label>
					<button type="submit" class="btn">move</button>
				</form>
			{/if}
			{#if data.canDelete}
				<form
					method="POST"
					action="?/delete"
					class="mx-auto @2xl:mr-0"
					use:enhance={({ cancel }) => {
						if (!confirm("Delete this report and its attachments?")) cancel()
					}}
				>
					<button type="submit" class="btn btn-danger">delete</button>
				</form>
			{/if}
			{#if form?.message}
				<small class="w-full {failed ? 'text-error-400' : 'text-success-400'}">{form.message}</small>
			{/if}
		</div>
	{/if}

	{@render json("diagnostics", report.diagnostics)}
	{#if report.session_id}
		{@render json("settings", report.settings)}
	{/if}
	{@render json("game state", report.snapshot)}

	<div class="nv-float flex flex-col gap-2">
		<div class="flex flex-wrap items-center gap-x-4 gap-y-2">
			<span class="nv-title">log</span>
			{#if data.log}
				{#if data.log.tags.length}
					<select class="input w-auto" bind:value={tag} aria-label="tag">
						<option value="">all tags</option>
						{#each data.log.tags as name (name)}
							<option value={name}>{name}</option>
						{/each}
					</select>
				{/if}
				<label class="flex h-[2.25em] cursor-pointer items-center gap-2">
					<input type="checkbox" bind:checked={stamps} />
					<span>timestamps</span>
				</label>
			{/if}
		</div>
		{#if data.log}
			<pre class="max-h-[40rem] overflow-auto rounded-md bg-(--tn-bg-dark) px-3 py-2 text-sm"><code
					>{shownLog}</code
				></pre>
		{:else}
			<p class="nv-dim">None.</p>
		{/if}
	</div>
</section>

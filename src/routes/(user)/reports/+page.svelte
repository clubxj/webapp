<script lang="ts">
	import { fmt } from "#lib/format.svelte.js"
	import Head from "#lib/components/Head.svelte"
	import {
		KIND_COLORS,
		KIND_LABELS,
		REPORT_KINDS,
		REPORT_STATUSES,
		REPORT_TARGETS,
		reportSubject,
		STATUS_COLORS,
		STATUS_LABELS,
		TARGET_LABELS
	} from "#lib/feedback"
	import { page } from "$app/state"
	import { withParam } from "#lib/utils"

	const { data } = $props()

	const href = (key: string, value: string | null) => withParam(page.url, key, value)
</script>

<Head title="Reports" description="Bug reports and feature requests." noindex />

<section class="mx-auto my-8 flex w-full max-w-5xl flex-col gap-6">
	<header class="flex flex-wrap items-end gap-3">
		<div class="flex flex-col gap-1">
			<h1 class="text-2xl font-bold">Reports</h1>
			<p class="nv-dim">
				Bug reports and feature requests: yours, those on your scripts and those assigned to you.
				{#if data.filter.script}
					Showing <b class="text-(--tn-fg)">{data.scriptTitle ?? "one script"}</b> only,
					<a href={href("script", null)}>show all</a>.
				{/if}
			</p>
		</div>
		<a class="btn ml-auto" href="/reports/new">new report</a>
	</header>

	<nav class="flex flex-col gap-2 text-sm" aria-label="Filters">
		<div class="flex flex-wrap gap-2">
			<a href={href("kind", null)} class="nv-pill" class:font-bold={!data.filter.kind}>all kinds</a>
			{#each REPORT_KINDS as kind (kind)}
				<a
					href={href("kind", kind)}
					class="nv-pill"
					class:font-bold={data.filter.kind === kind}
					style="color: {KIND_COLORS[kind]}">{KIND_LABELS[kind]}s</a
				>
			{/each}
		</div>
		<div class="flex flex-wrap gap-2">
			<a href={href("target", null)} class="nv-pill" class:font-bold={!data.filter.target}>about anything</a>
			{#each REPORT_TARGETS as target (target)}
				<a href={href("target", target)} class="nv-pill" class:font-bold={data.filter.target === target}
					>{TARGET_LABELS[target]}</a
				>
			{/each}
		</div>
		<div class="flex flex-wrap gap-2">
			<a href={href("status", null)} class="nv-pill" class:font-bold={!data.filter.status}>any status</a>
			{#each REPORT_STATUSES as status (status)}
				<a
					href={href("status", status)}
					class="nv-pill"
					class:font-bold={data.filter.status === status}
					style="color: {STATUS_COLORS[status]}">{STATUS_LABELS[status]}</a
				>
			{/each}
		</div>
	</nav>

	{#if data.reports.length}
		<ul class="flex flex-col gap-2">
			{#each data.reports as report (report.id)}
				{@const attachments = [
					report.has_log && "log",
					report.has_snapshot && "snapshot",
					report.has_diagnostics && "diagnostics"
				].filter(Boolean)}
				<li>
					<a
						href="/reports/{report.id}"
						class="flex flex-col gap-1 rounded-md border border-(--tn-bg-hl) bg-(--tn-bg-float) px-4 py-3 text-sm text-(--tn-fg) hover:border-(--tn-blue) hover:no-underline"
					>
						<div class="flex flex-wrap items-baseline gap-x-3">
							<span style="color: {KIND_COLORS[report.kind]}">{KIND_LABELS[report.kind]}</span>
							<span class="font-bold text-(--tn-blue)">{reportSubject(report)}</span>
							{#if report.target !== "script" && report.script_title}
								<span class="nv-dim">from {report.script_title}</span>
							{/if}
							{#if report.revision}<span class="nv-dim">#{report.revision}</span>{/if}
							<span style="color: {STATUS_COLORS[report.status]}">{STATUS_LABELS[report.status]}</span>
							<span class="nv-dim">by {report.username}</span>
							{#if report.assignee}<span class="nv-dim">→ {report.assignee}</span>{/if}
							<span class="nv-dim ml-auto">{fmt.dateTime(report.created_at)}</span>
						</div>
						<p class="truncate">
							{report.description || "No description."}
						</p>
						{#if attachments.length}
							<p class="nv-dim">{attachments.join(", ")}</p>
						{/if}
					</a>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="nv-dim">No reports match.</p>
	{/if}
</section>

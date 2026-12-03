<script lang="ts">
	import JsonTree from "./JsonTree.svelte"

	const { value, name }: { value: unknown; name?: string | number } = $props()

	const isArray = $derived(Array.isArray(value))
	const entries = $derived(
		value !== null && typeof value === "object" ? Object.entries(value as Record<string, unknown>) : null
	)
	const [open, close] = $derived(isArray ? ["[", "]"] : ["{", "}"])
	const count = $derived(
		entries ? `${entries.length} ${isArray ? "item" : "key"}${entries.length === 1 ? "" : "s"}` : ""
	)
	const tone = $derived(
		typeof value === "string"
			? "text-(--tn-green)"
			: typeof value === "number"
				? "text-(--tn-orange)"
				: typeof value === "boolean"
					? "text-(--tn-purple)"
					: "text-(--tn-comment)"
	)
</script>

{#snippet label()}
	{#if name !== undefined}
		<span class={typeof name === "number" ? "text-(--tn-comment)" : "text-(--tn-blue)"}
			>{typeof name === "number" ? name : JSON.stringify(name)}</span
		><span class="pr-[0.5rem] text-(--tn-fg-dark)">:</span>
	{/if}
{/snippet}

{#if entries && entries.length}
	<details class="group">
		<summary class="cursor-pointer rounded-sm hover:bg-(--tn-bg-hl)">
			{@render label()}<span class="text-(--tn-fg-dark)">{open}</span><span class="group-open:hidden"
				><span class="text-(--tn-comment)">…</span><span class="text-(--tn-fg-dark)">{close}</span>
				<span class="text-(--tn-comment)">{count}</span></span
			>
		</summary>
		<div class="ml-[0.3rem] border-l border-(--tn-bg-hl) pl-4">
			{#each entries as [key, child] (key)}
				<JsonTree value={child} name={isArray ? Number(key) : key} />
			{/each}
		</div>
		<span class="text-(--tn-fg-dark)">{close}</span>
	</details>
{:else}
	<div class="pl-[0.9rem]">
		{@render label()}{#if entries}<span class="text-(--tn-fg-dark)">{open}{close}</span>{:else}<span
				class="break-all {tone}">{value === undefined ? "null" : JSON.stringify(value)}</span
			>{/if}
	</div>
{/if}

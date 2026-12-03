<script lang="ts">
	import Check from "@lucide/svelte/icons/check"
	import Copy from "@lucide/svelte/icons/copy"
	import { clipboard } from "#lib/clipboard.svelte.js"

	const { text, label = "copy" }: { text: string; label?: string } = $props()
	const clip = clipboard()
</script>

<button type="button" class="btn text-sm" onclick={() => clip.copy(text)}>
	{#if clip.copied === text}<Check class="size-3.5 shrink-0" /> copied{:else}<Copy
			class="size-3.5 shrink-0"
		/>
		{label}{/if}
</button>

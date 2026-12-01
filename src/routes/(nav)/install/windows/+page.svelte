<script lang="ts">
	import Head from "#lib/components/Head.svelte"
	import { SITE_NAME } from "#lib/utils"

	let { data } = $props()

	const download = $derived(data.release?.windows ?? null)
</script>

<Head
	title="Install on Windows"
	description="Download the {SITE_NAME} loader for Windows and get it running."
	keywords="download, install, loader, windows"
/>

{#if !download}
	<div class="nv-float flex flex-col gap-2">
		<span class="nv-title">no download</span>
		<p>This release has no Windows build.</p>
	</div>
{:else}
	<div class="nv-float flex flex-col gap-3">
		<span class="nv-title">windows</span>
		<ol class="flex list-decimal flex-col gap-3 pl-6">
			<li>
				<a href={download.url} class="btn" download>Download {download.name}</a>
			</li>
			<li>
				Run the installer. Windows may warn that the app is unrecognized because the loader isn't code-signed
				yet: choose <em>More info</em>, then <em>Run anyway</em>.
			</li>
			<li>
				Choose who to install it for. Just for you needs no administrator and updates without asking. For
				everyone on this PC asks an administrator to approve the install and every update.
			</li>
			<li>Start <em>VOLCREN</em> from the Start menu.</li>
			<li>
				Sign in with Discord when the loader asks, start your game client, and pick a script from the Store
				tab.
			</li>
		</ol>
		<small class="nv-dim">
			To check the download, its SHA-256 is <code class="break-all">{download.sha256}</code> (in PowerShell:
			<code>Get-FileHash {download.name}</code>).
		</small>
		<ul class="flex list-disc flex-col gap-2 pl-6">
			<li>
				The loader updates itself when you open it, as long as no script is running. If you used the old zip,
				delete its folder.
			</li>
			<li>To switch between the two install types, uninstall first. Installing the other type keeps both.</li>
			<li>
				Smart App Control blocks unsigned apps and has no exception for a single app. If it is on, the loader
				can't run until you turn it off in Windows Security.
			</li>
		</ul>
	</div>
{/if}

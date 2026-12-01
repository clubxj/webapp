<script lang="ts">
	import { page } from "$app/state"
	import Head from "#lib/components/Head.svelte"
	import { clipboard } from "#lib/clipboard.svelte.js"
	import { SITE_NAME } from "#lib/utils"
	import Clipboard from "@lucide/svelte/icons/clipboard"
	import ClipboardCheck from "@lucide/svelte/icons/clipboard-check"

	let { data } = $props()

	const download = $derived(data.release?.linux ?? null)

	const linuxCommands = $derived(
		download
			? [
					"mkdir -p ~/volcren && cd ~/volcren",
					`curl -fSL -O ${download.url}`,
					`echo "${download.sha256}  ${download.name}" | sha256sum -c`,
					`tar -xzf ${download.name}`,
					"./volcren/loader"
				].join("\n")
			: ""
	)

	const shortcutCommands = $derived(
		[
			"mkdir -p ~/.local/share/icons ~/.local/share/applications",
			`curl -fSL -o ~/.local/share/icons/volcren.png ${page.url.origin}/favicon.png`,
			"cat > ~/.local/share/applications/volcren.desktop <<EOF",
			"[Desktop Entry]",
			"Type=Application",
			"Name=VOLCREN",
			"Exec=$HOME/volcren/volcren/loader",
			"Path=$HOME/volcren/volcren",
			"Icon=$HOME/.local/share/icons/volcren.png",
			"Terminal=false",
			"Categories=Game;",
			"EOF"
		].join("\n")
	)

	// Clipboard access can be refused; the commands are selectable as well
	const clip = clipboard()
</script>

{#snippet commands(text: string)}
	<div class="relative">
		<pre class="overflow-x-auto bg-(--tn-bg-dark) p-3 pr-24 text-sm"><code>{text}</code></pre>
		<button class="btn absolute top-2 right-2 text-sm" type="button" onclick={() => clip.copy(text)}>
			{#if clip.copied === text}
				Copied <ClipboardCheck class="size-3.5 shrink-0" />
			{:else}
				Copy <Clipboard class="size-3.5 shrink-0" />
			{/if}
		</button>
	</div>
{/snippet}

<Head
	title="Install on Linux"
	description="Download the {SITE_NAME} loader for Linux and get it running."
	keywords="download, install, loader, linux"
/>

{#if !download}
	<div class="nv-float flex flex-col gap-2">
		<span class="nv-title">no download</span>
		<p>This release has no Linux build.</p>
	</div>
{:else}
	<div class="nv-float flex flex-col gap-3">
		<span class="nv-title">linux</span>
		<p>
			The game client runs under Wine, for example inside Bolt's prefix (<code
				>~/.local/share/bolt-launcher/</code
			>), so Wine has to be installed. Paste this into a terminal:
		</p>
		{@render commands(linuxCommands)}
		<p>
			Optionally, add a <em>VOLCREN</em> entry with the site logo to your application menu. Run this after the commands
			above:
		</p>
		{@render commands(shortcutCommands)}
		<ul class="flex list-disc flex-col gap-2 pl-6">
			<li>
				The archive holds <code>loader</code>, <code>injector</code>, <code>injector.exe</code> and
				<code>agent.dll</code>. Keep them together; the loader finds the others next to itself.
			</li>
			<li>
				The loader updates itself when you open it, as long as its folder is writable. Otherwise, run the same
				commands again.
			</li>
			<li>
				Sign-in keeps its token in your system keyring, so a keyring service such as gnome-keyring or KWallet
				has to be running.
			</li>
		</ul>
	</div>
{/if}

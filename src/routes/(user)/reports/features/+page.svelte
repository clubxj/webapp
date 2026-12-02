<script lang="ts">
	import ReportList from "../ReportList.svelte"

	const { data } = $props()
</script>

<ReportList {data} kind="feature" />

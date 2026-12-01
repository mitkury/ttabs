<script lang="ts">
  import TileRow from "./TileRow.svelte";
  import type { TtabsProps } from "./props";
  import type { TileGridState } from "../types/tile-types";
  import { calculateSizes } from "../utils/size-utils";

  let { ttabs, id }: TtabsProps = $props();
  let height = $state(0);
  const grid = $derived(ttabs.getTile<TileGridState>(id));
  const sizedRows = $derived(calculateSizes(height,
    (grid?.rows ?? []).map(id => ({ id, size: ttabs.getRow(id).height }))));
</script>

{#if grid?.type === "grid"}
  <div
    class="ttabs-grid {ttabs.theme?.classes?.grid || ''}"
    data-tile-id={id}
    bind:clientHeight={height}
  >
    {#if sizedRows.length > 0}
      {#each sizedRows as row, index (row.id)}
        <TileRow
          {ttabs}
          id={row.id}
          heightPx={row.computedSize}
          dividerPercent={height > 0 ? 100 * row.computedSize / height : 0}
          isLast={index === sizedRows.length - 1}
        />
      {/each}
    {:else if ttabs.defaultComponentIdForEmptyTiles}
      {@const NoContent = ttabs.getContentComponent(ttabs.defaultComponentIdForEmptyTiles)?.component}
      {#if NoContent}
        <div class="ttabs-direct-content">
          <NoContent />
        </div>
      {/if}
    {/if}
  </div>
{:else}
  <div class="ttabs-error {ttabs.theme?.classes?.error || ''}">
    Grid not found or invalid type
  </div>
{/if}

<style>
  :global {
    .ttabs-grid {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      overflow: hidden;
      background-color: var(--ttabs-grid-bg, #f0f0f0);
      border: var(--ttabs-grid-border, 1px solid #ddd);
      color: var(--ttabs-text-color, inherit);
      border-radius: none;
    }

    .ttabs-error {
      padding: var(--ttabs-error-padding, 1rem);
      color: var(--ttabs-error-color, tomato);
      background-color: var(--ttabs-error-bg, #fff5f5);
      border: var(--ttabs-error-border, 1px solid tomato);
      border-radius: none;
    }
  }
</style>

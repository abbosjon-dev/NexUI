<!-- Svelte / SvelteKit.  +layout.svelte: import 'nexui/css'; -->
<script>
  import { onMount } from 'svelte';
  import { init, toast, Modal } from 'nexui';
  let modal;
  onMount(() => init({ locale: 'uz' }));
</script>

<main class="nx-container nx-py-8 nx-cluster">
  <button class="nx-btn nx-btn-primary" on:click={() => toast.success('Saqlandi!')}>Toast</button>
  <button class="nx-btn nx-btn-outline" on:click={() => Modal.open(modal)}>Modal</button>
</main>
<div bind:this={modal} class="nx-modal" aria-hidden="true">
  <div class="nx-modal-content"><div class="nx-modal-body">Svelte ❤ NexUI <button class="nx-close" data-nx-dismiss="modal">×</button></div></div>
</div>

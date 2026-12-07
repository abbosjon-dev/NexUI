<!-- Vue 3 / Nuxt / Vite.  main.js:  import 'nexui/css'; import { init } from 'nexui'; init({ locale: 'uz' }) -->
<script setup>
import { ref } from 'vue';
import { Modal, toast, t, setLocale } from 'nexui';
const modal = ref(null);
const locale = ref('uz');
const changeLocale = () => setLocale(locale.value);
</script>

<template>
  <main class="nx-container nx-py-8 nx-stack">
    <div class="nx-cluster">
      <button class="nx-btn nx-btn-primary" @click="toast.success('Saqlandi!')">Toast</button>
      <button class="nx-btn nx-btn-outline" @click="Modal.open(modal)">Modal</button>
      <select v-model="locale" class="nx-select" style="width:auto" @change="changeLocale">
        <option value="uz">Oʻzbekcha</option><option value="ru">Русский</option><option value="en">English</option>
      </select>
    </div>
    <div ref="modal" class="nx-modal" aria-hidden="true">
      <div class="nx-modal-content">
        <div class="nx-modal-header"><h3 class="nx-modal-title">Vue modal</h3><button class="nx-close" data-nx-dismiss="modal">×</button></div>
        <div class="nx-modal-body">{{ t('loading') }}</div>
      </div>
    </div>
  </main>
</template>

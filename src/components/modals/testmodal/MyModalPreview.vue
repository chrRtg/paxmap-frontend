<script setup lang="ts">
import { useModal } from 'vue-final-modal'
import MyModal from '@/components/modals/testmodal/MyModal.vue'

const { open } = useModal({
  component: MyModal,
  attrs: {
    title: 'Login to your account',
  },
  slots: {
    default: '<p>The content of the modal</p>',
  },
})
</script>

<template>
  <button @click="() => open()">Open Modal</button>
</template>

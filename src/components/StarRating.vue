<script setup>
defineProps({
  modelValue: { type: Number, default: null },
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="d-flex">
    <button
      v-for="n in 5"
      :key="n"
      type="button"
      class="btn btn-link p-0 fs-4 text-decoration-none"
      :class="n <= modelValue ? 'text-warning' : 'text-secondary'"
      :aria-label="n + (n === 1 ? ' star' : ' stars')"
      @click="emit('update:modelValue', n)"
    >
      &#9733;
    </button>
  </div>
</template>

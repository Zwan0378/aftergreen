<script setup>
defineProps({
  modelValue: { type: Number, default: null },
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="ag-stars">
    <button
      v-for="n in 5"
      :key="n"
      type="button"
      class="ag-star"
      :class="{ 'is-on': n <= modelValue }"
      :aria-label="n + (n === 1 ? ' star' : ' stars')"
      @click="emit('update:modelValue', n)"
    >
      &#9733;
    </button>
  </div>
</template>

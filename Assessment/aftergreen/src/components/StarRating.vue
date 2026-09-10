<script setup>
defineProps({
  modelValue: { type: Number, default: null },
  name: { type: String, required: true },
})

const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <fieldset class="ag-stars">
    <legend class="visually-hidden">Your rating out of 5</legend>
    <label
      v-for="n in 5"
      :key="n"
      class="ag-star"
      :class="{ 'is-on': n <= (modelValue || 0) }"
    >
      <input
        class="visually-hidden"
        type="radio"
        :name="name"
        :value="n"
        :checked="modelValue === n"
        @change="emit('update:modelValue', n)"
      />
      <span aria-hidden="true">&#9733;</span>
      <span class="visually-hidden">{{ n }} {{ n === 1 ? 'star' : 'stars' }}</span>
    </label>
  </fieldset>
</template>

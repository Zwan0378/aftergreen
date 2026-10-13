<script setup>
const props = defineProps({
  trees: { type: Array, required: true },
  sortKey: { type: String, required: true },
  sortAscending: { type: Boolean, required: true },
})

const emit = defineEmits(['sort'])

const columns = [
  { key: 'id', label: 'Tree ID' },
  { key: 'commonName', label: 'Species' },
  { key: 'precinct', label: 'Precinct' },
  { key: 'age', label: 'Age' },
  { key: 'uleYears', label: 'Useful life left' },
]

function sortIcon(key) {
  if (props.sortKey !== key) return '↕'
  if (props.sortAscending) return '↑'
  return '↓'
}

function sortState(key) {
  if (props.sortKey !== key) return 'none'
  if (props.sortAscending) return 'ascending'
  return 'descending'
}

// Dot colour for how many years of useful life are left
function lifeColour(years) {
  if (years === null) return 'var(--c-track)'
  if (years > 40) return 'var(--c-a)'
  if (years > 30) return 'var(--c-b)'
  if (years > 20) return 'var(--c-c)'
  if (years > 10) return 'var(--c-d)'
  return 'var(--c-e)'
}
</script>

<template>
  <div>
    <div class="ag-tablewrap d-none d-lg-block">
      <table class="ag-table">
        <caption class="visually-hidden">Tree records, sortable by column</caption>
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              class="ag-th-sort"
              :aria-sort="sortState(column.key)"
            >
              <button type="button" class="ag-sortbtn" @click="emit('sort', column.key)">
                {{ column.label }}
                <span aria-hidden="true">{{ sortIcon(column.key) }}</span>
              </button>
            </th>
            <th scope="col">Location</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="tree in trees" :key="tree.id">
            <td class="ag-mono">{{ tree.id }}</td>
            <td>
              <span class="ag-strong">{{ tree.commonName }}</span>
              <span class="ag-sci d-block">{{ tree.scientificName }}</span>
            </td>
            <td>{{ tree.precinct }}</td>
            <td>
              <span v-if="tree.age !== null" class="ag-mono">{{ tree.age }} yrs</span>
              <span v-else class="ag-sci">{{ tree.ageDescription }}</span>
            </td>
            <td>
              <span class="ag-life">
                <span class="ag-dot" :style="{ background: lifeColour(tree.uleYears) }"></span>
                <span v-if="tree.usefulLife">{{ tree.usefulLife }}</span>
                <span v-else>Not assessed</span>
              </span>
            </td>
            <td>{{ tree.locatedIn }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <ul class="ag-treecards list-unstyled d-lg-none mb-0">
      <li v-for="tree in trees" :key="tree.id" class="ag-card">
        <div class="ag-card-top">
          <p class="ag-mono ag-hint mb-1">#{{ tree.id }}</p>
          <span class="ag-tag">{{ tree.locatedIn }}</span>
        </div>
        <p class="ag-strong mb-1">{{ tree.commonName }}</p>
        <p class="ag-sci mb-2">{{ tree.scientificName }}</p>
        <p class="ag-hint mb-0">
          {{ tree.precinct }} &middot;
          <span v-if="tree.age !== null">{{ tree.age }} years old</span>
          <span v-else>{{ tree.ageDescription }}</span>
        </p>
        <p class="ag-hint mb-0">
          <span class="ag-life">
            <span class="ag-dot" :style="{ background: lifeColour(tree.uleYears) }"></span>
            <span v-if="tree.usefulLife">{{ tree.usefulLife }}</span>
            <span v-else>Not assessed</span>
          </span>
        </p>
      </li>
    </ul>
  </div>
</template>


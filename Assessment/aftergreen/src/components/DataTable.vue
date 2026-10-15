<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  columns: { type: Array, required: true },
  rows: { type: Array, required: true },
  caption: { type: String, required: true },
})

// Empty key means search every column
const searchKey = ref('')
const searchText = ref('')

const sortKey = ref(props.columns[0].key)
const sortAscending = ref(true)
const page = ref(1)

function cellText(value) {
  if (value === null) return '-'
  return String(value)
}

// Rows whose chosen column contains the search text
const filtered = computed(() => {
  const term = searchText.value.trim().toLowerCase()
  if (term === '') return props.rows

  let keys = props.columns.map((c) => c.key)
  if (searchKey.value !== '') keys = [searchKey.value]

  return props.rows.filter((row) => {
    return keys.some((key) => cellText(row[key]).toLowerCase().includes(term))
  })
})

// A column can sort by another field, e.g. a number behind a text label
const sorted = computed(() => {
  const column = props.columns.find((c) => c.key === sortKey.value)
  const field = column.sortBy || column.key
  const list = filtered.value.slice()

  list.sort((a, b) => {
    const left = a[field]
    const right = b[field]
    if (left === null) return 1
    if (right === null) return -1

    let result = 0
    if (left < right) result = -1
    if (left > right) result = 1
    return sortAscending.value ? result : -result
  })

  return list
})

const totalPages = computed(() => Math.max(1, Math.ceil(sorted.value.length / 10)))

const paged = computed(() => sorted.value.slice((page.value - 1) * 10, page.value * 10))

function toggleSort(key) {
  if (sortKey.value === key) {
    sortAscending.value = !sortAscending.value
  } else {
    sortKey.value = key
    sortAscending.value = true
  }
}

// Download every filtered and sorted row, not just this page, as CSV
function exportCsv() {
  const quote = (value) => '"' + (value === null ? '' : String(value)).replaceAll('"', '""') + '"'
  const lines = [props.columns.map((c) => quote(c.label)).join(',')]
  for (const row of sorted.value) {
    lines.push(props.columns.map((c) => quote(row[c.key])).join(','))
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }))
  link.download = props.caption.toLowerCase().replaceAll(' ', '-') + '.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

function sortIcon(key) {
  if (sortKey.value !== key) return '↕'
  return sortAscending.value ? '↑' : '↓'
}

function sortState(key) {
  if (sortKey.value !== key) return 'none'
  return sortAscending.value ? 'ascending' : 'descending'
}
</script>

<template>
  <div class="ag-tabletools">
    <form class="ag-tablesearch" role="search" @submit.prevent>
      <select v-model="searchKey" class="ag-control" aria-label="Column to search" @change="page = 1">
        <option value="">All columns</option>
        <option v-for="column in columns" :key="column.key" :value="column.key">
          {{ column.label }}
        </option>
      </select>
      <input
        v-model="searchText"
        type="search"
        class="ag-control"
        placeholder="Search"
        aria-label="Search text"
        @input="page = 1"
      />
    </form>
    <button type="button" class="ag-btn ag-btn--ghost" @click="exportCsv">Export CSV</button>
  </div>

  <div class="ag-tablewrap ag-tablewrap--scroll">
    <table class="ag-table">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            class="ag-th-sort"
            :aria-sort="sortState(column.key)"
          >
            <button type="button" class="ag-sortbtn" @click="toggleSort(column.key)">
              {{ column.label }}
              <span aria-hidden="true">{{ sortIcon(column.key) }}</span>
            </button>
          </th>
          <th v-if="$slots.actions" scope="col"><span class="visually-hidden">Actions</span></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(row, index) in paged" :key="index">
          <td v-for="column in columns" :key="column.key">{{ cellText(row[column.key]) }}</td>
          <td v-if="$slots.actions" class="ag-td-action"><slot name="actions" :row="row" /></td>
        </tr>
        <tr v-if="paged.length === 0">
          <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="ag-hint">No matching records.</td>
        </tr>
      </tbody>
    </table>
  </div>

  <nav class="ag-pagination" :aria-label="caption + ' pages'">
    <button type="button" class="ag-page" :disabled="page === 1" @click="page--">Previous</button>
    <span class="ag-page-status ag-mono">{{ page }} / {{ totalPages }}</span>
    <button type="button" class="ag-page" :disabled="page === totalPages" @click="page++">Next</button>
  </nav>
</template>

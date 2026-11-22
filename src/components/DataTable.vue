<script setup>
import { computed, ref, watch } from 'vue'
import { jsPDF } from 'jspdf'
import { autoTable } from 'jspdf-autotable'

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

// After rows are removed, step back if this page no longer exists
watch(totalPages, () => {
  if (page.value > totalPages.value) page.value = totalPages.value
})

function toggleSort(key) {
  if (sortKey.value === key) {
    sortAscending.value = !sortAscending.value
  } else {
    sortKey.value = key
    sortAscending.value = true
  }
}

// File name from the caption, e.g. "tree-records"
const fileName = props.caption.toLowerCase().replaceAll(' ', '-')

// Download every filtered and sorted row, not just this page, as CSV
function exportCsv() {
  const quote = (value) => '"' + (value === null ? '' : String(value)).replaceAll('"', '""') + '"'
  const lines = [props.columns.map((c) => quote(c.label)).join(',')]
  for (const row of sorted.value) {
    lines.push(props.columns.map((c) => quote(row[c.key])).join(','))
  }
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/csv' }))
  link.download = fileName + '.csv'
  link.click()
  URL.revokeObjectURL(link.href)
}

// The same rows as the CSV, drawn as a table in a PDF file
function exportPdf() {
  const pdf = new jsPDF()
  pdf.text(props.caption, 14, 15)
  autoTable(pdf, {
    startY: 20,
    head: [props.columns.map((c) => c.label)],
    body: sorted.value.map((row) => props.columns.map((c) => cellText(row[c.key]))),
  })
  pdf.save(fileName + '.pdf')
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
  <div class="d-flex flex-wrap justify-content-between gap-2 mb-3">
    <form class="d-flex gap-2" role="search" @submit.prevent>
      <select v-model="searchKey" class="form-select w-auto" aria-label="Column to search" @change="page = 1">
        <option value="">All columns</option>
        <option v-for="column in columns" :key="column.key" :value="column.key">
          {{ column.label }}
        </option>
      </select>
      <input
        v-model="searchText"
        type="search"
        class="form-control"
        placeholder="Search"
        aria-label="Search text"
        @input="page = 1"
      />
    </form>
    <div class="d-flex gap-2">
      <button type="button" class="btn btn-outline-success" @click="exportCsv">Export CSV</button>
      <button type="button" class="btn btn-outline-success" @click="exportPdf">Export PDF</button>
    </div>
  </div>

  <div class="table-responsive">
    <table class="table table-striped table-hover align-middle">
      <caption class="visually-hidden">{{ caption }}</caption>
      <thead>
        <tr>
          <th
            v-for="column in columns"
            :key="column.key"
            scope="col"
            :aria-sort="sortState(column.key)"
          >
            <button type="button" class="btn btn-link p-0 text-decoration-none fw-semibold" @click="toggleSort(column.key)">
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
          <td v-if="$slots.actions"><slot name="actions" :row="row" /></td>
        </tr>
        <tr v-if="paged.length === 0">
          <td :colspan="columns.length + ($slots.actions ? 1 : 0)" class="text-muted small">No matching records.</td>
        </tr>
      </tbody>
    </table>
  </div>

  <nav class="d-flex align-items-center gap-2 mt-3" :aria-label="caption + ' pages'">
    <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="page === 1" @click="page--">Previous</button>
    <span class="small">{{ page }} / {{ totalPages }}</span>
    <button type="button" class="btn btn-outline-secondary btn-sm" :disabled="page === totalPages" @click="page++">Next</button>
  </nav>
</template>

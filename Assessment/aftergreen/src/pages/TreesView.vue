<script setup>
import { computed, onMounted, ref } from 'vue'
import TreeTable from '../components/TreeTable.vue'

const trees = ref([])
const suburbs = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const treeResponse = await fetch('/data/trees.json')
  trees.value = await treeResponse.json()

  const suburbResponse = await fetch('/data/suburbs.json')
  suburbs.value = await suburbResponse.json()

  isLoading.value = false
})

const search = ref('')
const precinctFilter = ref('')
const locationFilter = ref('')
const sortKey = ref('id')
const sortAscending = ref(true)
const page = ref(1)

// Trees that match the search box and the two dropdowns
const filtered = computed(() => {
  const text = search.value.trim().toLowerCase()
  const list = []

  for (const tree of trees.value) {
    if (precinctFilter.value !== '' && tree.precinct !== precinctFilter.value) continue
    if (locationFilter.value !== '' && tree.locatedIn !== locationFilter.value) continue

    if (text !== '') {
      const name = tree.commonName.toLowerCase()
      const scientific = tree.scientificName.toLowerCase()
      const id = String(tree.id)
      if (!name.includes(text) && !scientific.includes(text) && !id.includes(text)) continue
    }

    list.push(tree)
  }

  return list
})

// Compare two trees by the selected column
function compareTrees(a, b) {
  const left = a[sortKey.value]
  const right = b[sortKey.value]

  if (left === null) return 1
  if (right === null) return -1

  let result = 0
  if (left < right) result = -1
  if (left > right) result = 1
  if (!sortAscending.value) result = -result
  return result
}

const sorted = computed(() => {
  const list = filtered.value.slice()
  list.sort(compareTrees)
  return list
})

const totalPages = computed(() => Math.ceil(sorted.value.length / 10))

const paged = computed(() => {
  const start = (page.value - 1) * 10
  return sorted.value.slice(start, start + 10)
})

function goToFirstPage() {
  page.value = 1
}

function toggleSort(key) {
  if (sortKey.value === key) {
    sortAscending.value = !sortAscending.value
  } else {
    sortKey.value = key
    sortAscending.value = true
  }
}

function resetFilters() {
  search.value = ''
  precinctFilter.value = ''
  locationFilter.value = ''
  page.value = 1
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row">
      <div class="col-12 col-lg-9 col-xxl-8">
        <h1 class="ag-h1 mb-3">Tree Explorer</h1>
        <p class="ag-lede mb-0">
          A 1,217 record sample of the 82,064 public trees in the City of Melbourne Urban
          Forest dataset, searchable by species, precinct and position.
        </p>
      </div>
    </div>
  </div>

  <div class="container-xxl ag-section ag-rule-top">
    <p v-if="isLoading" class="ag-hint" role="status">Loading tree records…</p>

    <template v-else>
      <form class="ag-filter-grid mb-4" role="search" @submit.prevent>
        <div class="ag-field">
          <label for="tree-search">Search species or tree ID</label>
          <input
            id="tree-search"
            v-model="search"
            type="search"
            class="ag-control"
            placeholder="London Plane, Eucalyptus, 1023218"
            @input="goToFirstPage"
          />
        </div>

        <div class="ag-field">
          <label for="tree-precinct">Precinct</label>
          <select id="tree-precinct" v-model="precinctFilter" class="ag-control" @change="goToFirstPage">
            <option value="">All precincts</option>
            <option v-for="s in suburbs" :key="s.name" :value="s.name">{{ s.name }}</option>
          </select>
        </div>

        <div class="ag-field">
          <label for="tree-location">Position</label>
          <select id="tree-location" v-model="locationFilter" class="ag-control" @change="goToFirstPage">
            <option value="">Anywhere</option>
            <option value="Street">Street</option>
            <option value="Park">Park</option>
          </select>
        </div>

        <div class="ag-field">
          <button type="button" class="ag-btn ag-btn--ghost" @click="resetFilters">Reset</button>
        </div>
      </form>

      <p class="ag-strong mb-3" aria-live="polite">
        {{ sorted.length }} of {{ trees.length }} trees
        <span v-if="sorted.length > 0" class="ag-muted ag-normal">
          &middot; page {{ page }} of {{ totalPages }}
        </span>
      </p>

      <p v-if="sorted.length === 0" class="ag-hint" role="status">
        No trees match those filters. Try clearing the search box or choosing all precincts.
      </p>

      <template v-else>
        <TreeTable
          :trees="paged"
          :sort-key="sortKey"
          :sort-ascending="sortAscending"
          @sort="toggleSort"
        />

        <nav class="ag-pagination" aria-label="Tree records pagination">
          <button type="button" class="ag-page" :disabled="page === 1" @click="page--">
            Previous
          </button>
          <span class="ag-page-status ag-mono">{{ page }} / {{ totalPages }}</span>
          <button type="button" class="ag-page" :disabled="page === totalPages" @click="page++">
            Next
          </button>
        </nav>
      </template>
    </template>
  </div>
</template>

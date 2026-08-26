<script setup>
import { computed, onMounted, ref, watch } from 'vue'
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

// 搜索和筛选
const filtered = computed(() => {
  const text = search.value.trim().toLowerCase()

  return trees.value.filter((tree) => {
    if (precinctFilter.value !== '' && tree.precinct !== precinctFilter.value) return false
    if (locationFilter.value !== '' && tree.locatedIn !== locationFilter.value) return false
    if (text === '') return true

    return (
      tree.commonName.toLowerCase().includes(text) ||
      tree.scientificName.toLowerCase().includes(text) ||
      String(tree.id).includes(text)
    )
  })
})

// 排序
const sorted = computed(() => {
  const direction = sortAscending.value ? 1 : -1

  // 先复制一份再排。sort 会直接改原数组，不复制的话会污染上面的 filtered
  return [...filtered.value].sort((a, b) => {
    const left = a[sortKey.value]
    const right = b[sortKey.value]

    // 年龄和寿命在数据集里真的会缺，这些行统一排到最后
    if (left === null) return 1
    if (right === null) return -1

    if (typeof left === 'number') return (left - right) * direction
    return left.localeCompare(right) * direction
  })
})

// 分页，每页 10 条
const totalPages = computed(() => Math.ceil(sorted.value.length / 10))
const paged = computed(() => sorted.value.slice((page.value - 1) * 10, page.value * 10))

// 换了筛选条件就回第一页，不然会停在一个空白页上
watch([search, precinctFilter, locationFilter], () => {
  page.value = 1
})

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
        <div class="ag-field ag-filter-wide">
          <label for="tree-search">Search species or tree ID</label>
          <input
            id="tree-search"
            v-model="search"
            type="search"
            class="ag-control"
            placeholder="London Plane, Eucalyptus, 1023218"
          />
        </div>

        <div class="ag-field">
          <label for="tree-precinct">Precinct</label>
          <select id="tree-precinct" v-model="precinctFilter" class="ag-control">
            <option value="">All precincts</option>
            <option v-for="s in suburbs" :key="s.name" :value="s.name">{{ s.name }}</option>
          </select>
        </div>

        <div class="ag-field">
          <label for="tree-location">Position</label>
          <select id="tree-location" v-model="locationFilter" class="ag-control">
            <option value="">Anywhere</option>
            <option value="Street">Street</option>
            <option value="Park">Park</option>
          </select>
        </div>

        <div class="ag-field ag-filter-action">
          <button type="button" class="ag-btn ag-btn--ghost" @click="resetFilters">Reset</button>
        </div>
      </form>

      <!-- aria-live：筛选后结果数量变了，屏幕阅读器会自动念出来 -->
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

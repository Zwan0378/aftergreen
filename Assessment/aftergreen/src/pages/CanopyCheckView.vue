<script setup>
import { computed, onMounted, ref } from 'vue'
import { checkPostcodeInput } from '../helpers/validators'
import SuburbChart from '../components/SuburbChart.vue'
import CanopyResult from '../components/CanopyResult.vue'

const suburbs = ref([])
const trees = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const suburbResponse = await fetch('/data/suburbs.json')
  suburbs.value = await suburbResponse.json()
  isLoading.value = false

  const treeResponse = await fetch('/data/trees.json')
  trees.value = await treeResponse.json()
})

const query = ref('')
const lookupError = ref('')
const result = ref(null)

// The five most common species in the chosen precinct
const topSpecies = computed(() => {
  const list = []

  for (const tree of trees.value) {
    if (tree.precinct !== result.value.name) continue

    let found = null
    for (const item of list) {
      if (item.name === tree.commonName) found = item
    }

    if (found === null) {
      list.push({ name: tree.commonName, count: 1 })
    } else {
      found.count += 1
    }
  }

  list.sort((a, b) => b.count - a.count)
  return list.slice(0, 5)
})

function handleCheck() {
  lookupError.value = checkPostcodeInput(query.value)
  if (lookupError.value !== '') {
    result.value = null
    document.getElementById('canopy-query').focus()
    return
  }

  const text = query.value.trim().toLowerCase()
  const list = suburbs.value.slice()
  list.sort((a, b) => b.treeCount - a.treeCount)

  let found = null
  for (const s of list) {
    if (s.postcodes.includes(text) || s.name.toLowerCase().startsWith(text)) {
      found = s
      break
    }
  }

  if (found === null) {
    lookupError.value = 'We hold no City of Melbourne tree records for "' + query.value + '". This dataset covers 13 precincts, so try 3053 or Kensington.'
    result.value = null
    document.getElementById('canopy-query').focus()
    return
  }

  lookupError.value = ''
  result.value = found
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="ag-hero">
      <div>
        <h1 class="ag-h1 mb-4">How much of your street will still be standing in 2056?</h1>

        <form class="ag-lookup" novalidate @submit.prevent="handleCheck">
          <div class="ag-field">
            <label for="canopy-query">
              Postcode or precinct <span class="ag-req" aria-hidden="true">*</span>
            </label>

            <div class="ag-lookup-row">
              <input
                id="canopy-query"
                v-model="query"
                type="text"
                class="ag-control"
                :class="{ 'is-invalid': lookupError }"
                list="suburb-options"
                autocomplete="postal-code"
                :aria-invalid="lookupError !== ''"
              />
              <button type="submit" class="ag-btn">Check my street</button>
            </div>

            <p v-if="lookupError" class="ag-error mb-0">
              <span aria-hidden="true">&#9888;</span><span>{{ lookupError }}</span>
            </p>
          </div>

          <datalist id="suburb-options">
            <option v-for="s in suburbs" :key="s.name" :value="s.postcodes[0]">
              {{ s.name }}
            </option>
          </datalist>
        </form>
      </div>

      <p v-if="isLoading" class="ag-hint" role="status">Loading the urban forest dataset…</p>
      <SuburbChart
        v-else
        :suburbs="suburbs"
        :highlight="result ? result.name : ''"
      />
    </div>
  </div>

  <div v-if="result" class="container-xxl ag-section ag-rule-top">
    <CanopyResult :suburb="result" :top-species="topSpecies" />
  </div>
</template>


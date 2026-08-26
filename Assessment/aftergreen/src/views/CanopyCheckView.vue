<script setup>
import { computed, onMounted, ref } from 'vue'
import { checkPostcodeInput } from '../utils/validators'
import SuburbChart from '../components/SuburbChart.vue'
import CanopyResult from '../components/CanopyResult.vue'

// 两份数据。onMounted 里去 public/data 拿，拿回来 ref 一变页面就自己更新了（BR B.2）
const suburbs = ref([])
const trees = ref([])
const isLoading = ref(true)

onMounted(async () => {
  const suburbResponse = await fetch('/data/suburbs.json')
  suburbs.value = await suburbResponse.json()

  const treeResponse = await fetch('/data/trees.json')
  trees.value = await treeResponse.json()

  isLoading.value = false
})

const query = ref('')
const lookupError = ref('')
const result = ref(null)

// 数一数这个 precinct 最常见的五种树（BR B.2）
const topSpecies = computed(() => {
  const counts = {}
  for (const tree of trees.value) {
    if (tree.precinct === result.value.name) {
      counts[tree.commonName] = (counts[tree.commonName] || 0) + 1
    }
  }

  const list = []
  for (const name in counts) {
    list.push({ name: name, count: counts[name] })
  }
  list.sort((a, b) => b.count - a.count)
  return list.slice(0, 5)
})

function handleCheck() {
  // 第一层：必填，而且纯数字必须正好四位
  lookupError.value = checkPostcodeInput(query.value)
  if (lookupError.value !== '') {
    result.value = null
    document.getElementById('canopy-query').focus()
    return
  }

  // 第二层：格式没问题，还得真的在数据里找得到。
  // 先按树木数量从多到少排，所以 3031 查出来是 Kensington 而不是 Flemington。
  const text = query.value.trim().toLowerCase()
  const list = [...suburbs.value]
  list.sort((a, b) => b.treeCount - a.treeCount)

  let found = null
  for (const s of list) {
    if (s.postcodes.includes(text) || s.name.toLowerCase().startsWith(text)) {
      found = s
      break
    }
  }

  if (found === null) {
    lookupError.value = `We hold no City of Melbourne tree records for “${query.value}”. This dataset covers 13 precincts, so try 3053 or Kensington.`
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
        <h1 class="ag-h1 mb-3">How much of your street will still be standing in 2056?</h1>
        <p class="ag-lede mb-4">
          The City of Melbourne records the useful life left in every public tree it owns.
          Enter a postcode to see how much of your canopy is running out of time.
        </p>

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
                aria-describedby="canopy-hint"
                :aria-invalid="lookupError !== ''"
              />
              <button type="submit" class="ag-btn">Check my street</button>
            </div>

            <span id="canopy-hint" class="ag-hint">
              No account needed. Try 3053, 3002 or Docklands.
            </span>
            <p v-if="lookupError" class="ag-error mb-0">
              <span aria-hidden="true">&#9888;</span><span>{{ lookupError }}</span>
            </p>
          </div>

          <!-- 浏览器自带的输入建议，不用写 JavaScript -->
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

  <div class="container-xxl ag-section ag-rule-top">
    <!-- 查过了就显示结果 -->
    <CanopyResult v-if="result" :suburb="result" :top-species="topSpecies" />

    <!-- 还没查过就说明这个网站怎么用 -->
    <div v-else class="row g-4 g-xxl-5">
      <div class="col-12 col-md-6 col-xxl-5">
        <p class="ag-label mb-2">Step one</p>
        <h2 class="ag-h2 mb-2">Find out where you stand</h2>
        <p class="ag-prose mb-0 ag-muted">
          One field, no account, no newsletter. The answer is a single A to E grade rather
          than a table of percentages, because a grade is something a person can act on.
        </p>
      </div>

      <div class="col-12 col-md-6 col-xxl-5">
        <p class="ag-label mb-2">Step two</p>
        <h2 class="ag-h2 mb-2">Turn that into a Saturday</h2>
        <p class="ag-prose mb-0 ag-muted">
          Every planting event publishes its physical intensity, seating and toilet access
          before you commit, rather than after you arrive.
        </p>
      </div>
    </div>
  </div>
</template>

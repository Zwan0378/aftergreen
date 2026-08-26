<script setup>
// 同一份数据两套布局（BR A.2）：992px 以上是表格，以下换成卡片。
// 六列表格在手机上根本读不了，缩小字号或者横向滚动都不算真的响应式。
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
  return props.sortAscending ? '↑' : '↓'
}

// aria-sort 告诉屏幕阅读器现在按哪列排、是升还是降
function sortState(key) {
  if (props.sortKey !== key) return 'none'
  return props.sortAscending ? 'ascending' : 'descending'
}

// 剩余寿命越长颜色越深，让「哪些树快没了」一眼扫得出来
function lifeColour(years) {
  if (years === null) return '--c-track'
  if (years > 40) return '--c-a'
  if (years > 30) return '--c-b'
  if (years > 20) return '--c-c'
  if (years > 10) return '--c-d'
  return '--c-e'
}
</script>

<template>
  <div>
    <!-- 992px 以上：表格 -->
    <div class="ag-tablewrap d-none d-lg-block">
      <table class="ag-table">
        <caption class="visually-hidden">Tree records, sortable by column</caption>
        <thead>
          <tr>
            <th
              v-for="column in columns"
              :key="column.key"
              scope="col"
              role="button"
              tabindex="0"
              :aria-sort="sortState(column.key)"
              @click="emit('sort', column.key)"
              @keydown.enter.prevent="emit('sort', column.key)"
              @keydown.space.prevent="emit('sort', column.key)"
            >
              {{ column.label }}
              <span aria-hidden="true">{{ sortIcon(column.key) }}</span>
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
            <!-- 三分之一的记录没有种植年份（数据集拿 1900 当占位符），
                 这些行改用永远有值的 Age Description，不留空白 -->
            <td>
              <span v-if="tree.age !== null" class="ag-mono">{{ tree.age }} yrs</span>
              <span v-else class="ag-sci">{{ tree.ageDescription }}</span>
            </td>
            <td>
              <span class="ag-life">
                <span class="ag-dot" :style="{ background: `var(${lifeColour(tree.uleYears)})` }"></span>
                <span v-if="tree.usefulLife">{{ tree.usefulLife }}</span>
                <span v-else>Not assessed</span>
              </span>
            </td>
            <td>{{ tree.locatedIn }}</td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 992px 以下：卡片 -->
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
            <span class="ag-dot" :style="{ background: `var(${lifeColour(tree.uleYears)})` }"></span>
            <span v-if="tree.usefulLife">{{ tree.usefulLife }}</span>
            <span v-else>Not assessed</span>
          </span>
        </p>
      </li>
    </ul>
  </div>
</template>

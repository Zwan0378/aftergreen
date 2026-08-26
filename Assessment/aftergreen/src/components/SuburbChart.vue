<script setup>
import { computed } from 'vue'
import { getGrade } from '../utils/canopy'

// 首页右边那张图。用真实数据本身当主视觉，不用配图。
const props = defineProps({
  suburbs: { type: Array, required: true },
  highlight: { type: String, default: '' },
})

// 按稳固度从高到低排，顺便算好每条用什么颜色
const rows = computed(() => {
  const list = [...props.suburbs]
  list.sort((a, b) => b.securePercent - a.securePercent)
  return list.map((s) => ({ ...s, colour: getGrade(s.securePercent).colour }))
})
</script>

<template>
  <figure class="mb-0">
    <!-- 标题一句话讲完，单位单独放右边，用户不用读整段就知道这张图在说什么 -->
    <figcaption class="ag-chart-head">
      <span class="ag-chart-title">Still standing in 2056</span>
      <span class="ag-label">Per cent of trees</span>
    </figcaption>

    <!-- 榜首榜尾各标一个词，眼睛一扫就知道该看哪一头 -->
    <p class="ag-label mb-2">Safest</p>

    <div class="ag-chart">
      <div
        v-for="row in rows"
        :key="row.name"
        class="ag-chart-row"
        :class="{ 'is-highlight': row.name === highlight }"
      >
        <span>{{ row.name }}</span>
        <span class="ag-chart-bar">
          <span :style="{ width: row.securePercent + '%', background: `var(${row.colour})` }"></span>
        </span>
        <!-- toFixed(1) 是为了让 21.0 不显示成 21，不然整列数字对不齐 -->
        <span class="ag-mono ag-chart-value">{{ row.securePercent.toFixed(1) }}</span>
      </div>
    </div>

    <p class="ag-label mt-2 mb-0">Most at risk</p>
  </figure>
</template>

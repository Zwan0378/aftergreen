<script setup>
import { computed } from 'vue'
import { getGrade } from '../utils/canopy'

const props = defineProps({
  suburb: { type: Object, required: true },
  topSpecies: { type: Array, default: () => [] },
})

const grade = computed(() => getGrade(props.suburb.securePercent))

// 剩下这些树就是要在 30 年内更替掉的。toFixed(1) 是因为浮点减法会算出 17.200000000000003
const atRisk = computed(() => (100 - props.suburb.securePercent).toFixed(1))

// A、B 底色深所以配浅色字，C 到 E 底色浅所以配墨色字，两种都过 4.5:1 对比度
const gradeStyle = computed(() => {
  const letter = grade.value.letter
  return {
    background: `var(${grade.value.colour})`,
    color: letter === 'A' || letter === 'B' ? 'var(--paper)' : 'var(--ink)',
  }
})
</script>

<template>
  <section class="ag-card" aria-labelledby="canopy-result-heading">
    <p class="ag-label mb-2">Your neighbourhood</p>

    <div class="ag-result">
      <div class="ag-grade" :style="gradeStyle">{{ grade.letter }}</div>

      <div>
        <h2 id="canopy-result-heading" class="ag-h2 mb-2">
          The canopy in {{ suburb.name }} is {{ grade.label }}.
        </h2>

        <div class="ag-ramp mb-1" role="img" :aria-label="`Grade ${grade.letter} of A to E`">
          <i
            v-for="letter in ['A', 'B', 'C', 'D', 'E']"
            :key="letter"
            :class="{ 'is-current': letter === grade.letter }"
          ></i>
        </div>
        <p class="ag-hint mb-3">A is the most secure canopy, E the most at risk.</p>

        <p class="ag-prose mb-3">{{ grade.text }}</p>

        <div class="ag-meter-head">
          <span>Secure beyond 30 years</span>
          <span class="ag-mono">{{ suburb.securePercent }}%</span>
        </div>
        <div
          class="ag-meter"
          role="progressbar"
          :aria-valuenow="suburb.securePercent"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="`Share of trees in ${suburb.name} with more than 30 years of useful life left`"
        >
          <span :style="{ width: suburb.securePercent + '%', background: `var(${grade.colour})` }"></span>
        </div>
        <p class="ag-hint mt-2 mb-0">
          The other {{ atRisk }}% reach the end of their useful life sooner.
          Based on {{ suburb.assessedCount.toLocaleString('en-AU') }} assessed trees.
        </p>

        <!-- 下面这些数字全是从数据集算出来的，没有一个写死（BR B.2） -->
        <dl class="ag-figures">
          <div>
            <dt class="ag-hint">Public trees</dt>
            <dd class="ag-figure-value mb-0">{{ suburb.treeCount.toLocaleString('en-AU') }}</dd>
          </div>
          <div>
            <dt class="ag-hint">Median age</dt>
            <dd class="ag-figure-value mb-0">{{ suburb.medianAge }} yrs</dd>
          </div>
          <div>
            <dt class="ag-hint">Mature</dt>
            <dd class="ag-figure-value mb-0">{{ suburb.maturePercent }}%</dd>
          </div>
          <div>
            <dt class="ag-hint">On streets</dt>
            <dd class="ag-figure-value mb-0">{{ suburb.streetPercent }}%</dd>
          </div>
        </dl>

        <div v-if="topSpecies.length > 0" class="mt-3">
          <p class="ag-label mb-2">Most common species in the sample</p>
          <ul class="ag-tagrow list-unstyled mb-0">
            <li v-for="s in topSpecies" :key="s.name">
              <span class="ag-tag">{{ s.name }} &middot; {{ s.count }}</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </section>
</template>

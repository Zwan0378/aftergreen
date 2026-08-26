<script setup>
import { computed } from 'vue'
import RegistrationForm from './RegistrationForm.vue'

// 活动卡片。因为活动是用 v-for 一张张排出来的，所以抽成组件。
// 报名表单就在卡片里展开，不跳新页面。
const props = defineProps({
  event: { type: Object, required: true },
  placesLeft: { type: Number, required: true },
  isBooked: { type: Boolean, default: false },
  isOpen: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle', 'registered'])

const taken = computed(() => props.event.capacity - props.placesLeft)
const isFull = computed(() => props.placesLeft === 0)

const eventDate = computed(() =>
  new Date(props.event.date + 'T00:00:00').toLocaleDateString('en-AU', {
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  })
)

const intensityColour = { Low: '--c-a', Moderate: '--c-c', High: '--alert' }

// 满员时按钮变灰但保留在原位，直接消失的话用户会以为页面没加载完
const buttonLabel = computed(() => {
  if (isFull.value) return 'Registration closed'
  if (props.isOpen) return 'Close form'
  return 'Register'
})
</script>

<template>
  <!-- 展开表单时给自己加 is-open，让这张卡在网格里占满一整行 -->
  <article class="ag-card" :class="{ 'is-open': isOpen }">
    <p class="ag-label mb-2">
      {{ event.precinct }} &middot; {{ eventDate }} &middot;
      {{ event.startTime }}–{{ event.endTime }}
    </p>

    <h3 class="ag-h3 mb-2">{{ event.title }}</h3>
    <p class="ag-prose ag-muted mb-3">{{ event.summary }}</p>

    <!-- 无障碍信息放最前面：Barry 需要在出门前就知道自己应不应付得来 -->
    <ul class="ag-tagrow list-unstyled mb-3">
      <li>
        <span class="ag-tag">
          <span class="ag-dot" :style="{ background: `var(${intensityColour[event.physicalIntensity]})` }"></span>
          {{ event.physicalIntensity }} intensity
        </span>
      </li>
      <li v-if="event.childrenWelcome"><span class="ag-tag">Children welcome</span></li>
      <li v-if="event.seatingProvided"><span class="ag-tag">Seating</span></li>
      <li v-if="event.accessibleToilet"><span class="ag-tag">Accessible toilet</span></li>
      <li v-if="isBooked"><span class="ag-tag ag-tag--ok">You are registered</span></li>
    </ul>

    <p class="ag-hint mb-3">{{ event.publicTransport }}</p>

    <!-- margin-top:auto 把这一块推到卡片底部，同一行的卡片按钮就对齐了 -->
    <div class="ag-card-foot">
      <div class="ag-meter-head">
        <span>{{ taken }} of {{ event.capacity }} places taken</span>
        <span :class="{ 'ag-danger': isFull }">
          {{ isFull ? 'Full' : placesLeft + ' left' }}
        </span>
      </div>
      <div
        class="ag-meter"
        role="progressbar"
        :aria-label="`Places filled for ${event.title}`"
        :aria-valuenow="taken"
        aria-valuemin="0"
        :aria-valuemax="event.capacity"
      >
        <span :style="{
          width: (taken / event.capacity) * 100 + '%',
          background: isFull ? 'var(--alert)' : 'var(--c-b)',
        }"></span>
      </div>

      <div class="ag-card-actions">
        <button
          type="button"
          class="ag-btn"
          :class="{ 'ag-btn--ghost': isOpen }"
          :disabled="isFull"
          :aria-expanded="isFull ? undefined : isOpen"
          @click="emit('toggle', event.id)"
        >
          {{ buttonLabel }}
        </button>

        <p v-if="isFull" class="ag-hint mb-0">
          Registration closes automatically at the limit, so no more volunteers arrive than
          the site can equip.
        </p>
      </div>
    </div>

    <div v-if="isOpen" class="ag-regpanel">
      <RegistrationForm
        :event="event"
        :places-left="placesLeft"
        @registered="(details) => emit('registered', details)"
        @cancel="emit('toggle', event.id)"
      />
    </div>
  </article>
</template>

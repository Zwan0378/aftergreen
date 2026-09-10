<script setup>
import { computed, reactive, ref } from 'vue'
import {
  checkFullName,
  checkEmail,
  checkMobile,
  checkPartySize,
  checkAccessNeeds,
  checkNotes,
  checkConsent,
} from '../helpers/validators'
import { currentUser } from '../storage/users'

const props = defineProps({
  event: { type: Object, required: true },
  placesLeft: { type: Number, required: true },
})

const emit = defineEmits(['registered', 'cancel'])

// Name and email start from the signed-in account
const form = reactive({
  fullName: currentUser.value.fullName,
  email: currentUser.value.email,
  mobile: '',
  partySize: 1,
  accessNeeds: '',
  notes: '',
  consent: false,
})

const errors = reactive({
  fullName: '',
  email: '',
  mobile: '',
  partySize: '',
  accessNeeds: '',
  notes: '',
  consent: '',
})

const tried = ref(false)

const maxPeople = computed(() => Math.min(4, props.placesLeft))

function validate(name) {
  if (name === 'fullName') errors.fullName = checkFullName(form.fullName)
  if (name === 'email') errors.email = checkEmail(form.email)
  if (name === 'mobile') errors.mobile = checkMobile(form.mobile)
  if (name === 'partySize') errors.partySize = checkPartySize(form.partySize, maxPeople.value)
  if (name === 'accessNeeds') errors.accessNeeds = checkAccessNeeds(form.accessNeeds)
  if (name === 'notes') errors.notes = checkNotes(form.notes)
  if (name === 'consent') errors.consent = checkConsent(form.consent)
}

function recheck(name) {
  if (errors[name] !== '') validate(name)
}

const fieldNames = ['fullName', 'email', 'mobile', 'partySize', 'accessNeeds', 'notes', 'consent']

const errorList = computed(() => {
  const list = []
  for (const name of fieldNames) {
    if (errors[name] !== '') list.push({ name: name, message: errors[name] })
  }
  return list
})

const notesLeft = computed(() => 200 - form.notes.length)

function handleSubmit() {
  tried.value = true
  for (const name of fieldNames) validate(name)

  if (errorList.value.length > 0) {
    document.getElementById('reg-' + errorList.value[0].name).focus()
    return
  }

  emit('registered', {
    eventId: props.event.id,
    eventTitle: props.event.title,
    eventDate: props.event.date,
    fullName: form.fullName.trim(),
    email: form.email.trim().toLowerCase(),
    mobile: form.mobile.replace(/\s/g, ''),
    partySize: form.partySize,
    accessNeeds: form.accessNeeds,
    notes: form.notes.trim(),
  })
}
</script>

<template>
  <form novalidate @submit.prevent="handleSubmit">
    <p class="ag-hint mb-3">
      {{ placesLeft }} places remaining. Fields marked with an asterisk are required.
    </p>

    <div aria-live="assertive">
      <div v-if="tried && errorList.length > 0" class="ag-alert" role="alert">
        <p class="ag-strong mb-2">There are {{ errorList.length }} problems with this form:</p>
        <ul class="mb-0 ps-3">
          <li v-for="item in errorList" :key="item.name">
            <a :href="'#reg-' + item.name">{{ item.message }}</a>
          </li>
        </ul>
      </div>
    </div>

    <div class="ag-formgrid">
      <div class="ag-field">
        <label for="reg-fullName">Full name <span class="ag-req" aria-hidden="true">*</span></label>
        <input
          id="reg-fullName"
          v-model="form.fullName"
          type="text"
          class="ag-control"
          :class="{ 'is-invalid': errors.fullName }"
          autocomplete="name"
          aria-describedby="hint-fullName"
          :aria-invalid="errors.fullName !== ''"
          @blur="validate('fullName')"
          @input="recheck('fullName')"
        />
        <span id="hint-fullName" class="ag-hint">As it should appear on the attendance sheet.</span>
        <p v-if="errors.fullName" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.fullName }}</span>
        </p>
      </div>

      <div class="ag-field">
        <label for="reg-email">Email address <span class="ag-req" aria-hidden="true">*</span></label>
        <input
          id="reg-email"
          v-model="form.email"
          type="email"
          class="ag-control"
          :class="{ 'is-invalid': errors.email }"
          autocomplete="email"
          aria-describedby="hint-email"
          :aria-invalid="errors.email !== ''"
          @blur="validate('email')"
          @input="recheck('email')"
        />
        <span id="hint-email" class="ag-hint">Your site briefing is sent here.</span>
        <p v-if="errors.email" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.email }}</span>
        </p>
      </div>

      <div class="ag-field">
        <label for="reg-mobile">Mobile number <span class="ag-req" aria-hidden="true">*</span></label>
        <input
          id="reg-mobile"
          v-model="form.mobile"
          type="tel"
          class="ag-control"
          :class="{ 'is-invalid': errors.mobile }"
          autocomplete="tel"
          placeholder="0412 345 678"
          aria-describedby="hint-mobile"
          :aria-invalid="errors.mobile !== ''"
          @blur="validate('mobile')"
          @input="recheck('mobile')"
        />
        <span id="hint-mobile" class="ag-hint">Only used if the event is cancelled for weather.</span>
        <p v-if="errors.mobile" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.mobile }}</span>
        </p>
      </div>

      <div class="ag-field">
        <label for="reg-partySize">Number of people <span class="ag-req" aria-hidden="true">*</span></label>
        <input
          id="reg-partySize"
          v-model.number="form.partySize"
          type="number"
          class="ag-control"
          :class="{ 'is-invalid': errors.partySize }"
          min="1"
          :max="maxPeople"
          aria-describedby="hint-partySize"
          :aria-invalid="errors.partySize !== ''"
          @blur="validate('partySize')"
          @input="recheck('partySize')"
        />
        <span id="hint-partySize" class="ag-hint">Between 1 and {{ maxPeople }}.</span>
        <p v-if="errors.partySize" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.partySize }}</span>
        </p>
      </div>

      <div class="ag-field ag-formgrid-full">
        <label for="reg-accessNeeds">
          Access needs on the day <span class="ag-req" aria-hidden="true">*</span>
        </label>
        <select
          id="reg-accessNeeds"
          v-model="form.accessNeeds"
          class="ag-control"
          :class="{ 'is-invalid': errors.accessNeeds }"
          aria-describedby="hint-accessNeeds"
          :aria-invalid="errors.accessNeeds !== ''"
          @blur="validate('accessNeeds')"
          @change="recheck('accessNeeds')"
        >
          <option value="" disabled>Please choose an option</option>
          <option value="none">None</option>
          <option value="seating">Seating and rest breaks</option>
          <option value="step-free">Step-free access to the site</option>
          <option value="light-duties">Light duties only</option>
          <option value="other">Something else, described in the notes</option>
        </select>
        <span id="hint-accessNeeds" class="ag-hint">
          Tells the coordinator what to prepare. Choose None if nothing applies.
        </span>
        <p v-if="errors.accessNeeds" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.accessNeeds }}</span>
        </p>
      </div>

      <div class="ag-field ag-formgrid-full">
        <label for="reg-notes">Anything the coordinator should know</label>
        <textarea
          id="reg-notes"
          v-model="form.notes"
          class="ag-control"
          :class="{ 'is-invalid': errors.notes }"
          rows="3"
          aria-describedby="hint-notes"
          :aria-invalid="errors.notes !== ''"
          @blur="validate('notes')"
          @input="recheck('notes')"
        ></textarea>
        <span id="hint-notes" class="ag-hint">{{ notesLeft }} characters remaining.</span>
        <p v-if="errors.notes" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.notes }}</span>
        </p>
      </div>
    </div>

    <div class="ag-checkline">
      <input
        id="reg-consent"
        v-model="form.consent"
        type="checkbox"
        :aria-invalid="errors.consent !== ''"
        @change="validate('consent')"
      />
      <label for="reg-consent">
        I have read the site safety briefing and confirm the details above are correct.
        <span class="ag-req" aria-hidden="true">*</span>
      </label>
    </div>
    <p v-if="errors.consent" class="ag-error mb-0">
      <span aria-hidden="true">&#9888;</span><span>{{ errors.consent }}</span>
    </p>

    <div class="ag-stack-sm d-flex flex-column flex-sm-row gap-2 mt-4">
      <button type="submit" class="ag-btn">Confirm my place</button>
      <button type="button" class="ag-btn ag-btn--ghost" @click="emit('cancel')">
        Cancel
      </button>
    </div>
  </form>
</template>


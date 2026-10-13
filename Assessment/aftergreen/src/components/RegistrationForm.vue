<script setup>
import { computed, ref } from 'vue'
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
const form = ref({
  fullName: currentUser.value.fullName,
  email: currentUser.value.email,
  mobile: '',
  partySize: 1,
  accessNeeds: '',
  notes: '',
  consent: false,
})

const errors = ref({
  fullName: '',
  email: '',
  mobile: '',
  partySize: '',
  accessNeeds: '',
  notes: '',
  consent: '',
})

const maxPeople = computed(() => Math.min(4, props.placesLeft))

const notesLeft = computed(() => 200 - form.value.notes.length)

function validateFullName() {
  errors.value.fullName = checkFullName(form.value.fullName)
}

function validateEmail() {
  errors.value.email = checkEmail(form.value.email)
}

function validateMobile() {
  errors.value.mobile = checkMobile(form.value.mobile)
}

function validatePartySize() {
  errors.value.partySize = checkPartySize(form.value.partySize, maxPeople.value)
}

function validateAccessNeeds() {
  errors.value.accessNeeds = checkAccessNeeds(form.value.accessNeeds)
}

function validateNotes() {
  errors.value.notes = checkNotes(form.value.notes)
}

function validateConsent() {
  errors.value.consent = checkConsent(form.value.consent)
}

function hasErrors() {
  for (const key in errors.value) {
    if (errors.value[key] !== '') return true
  }
  return false
}

function handleSubmit() {
  validateFullName()
  validateEmail()
  validateMobile()
  validatePartySize()
  validateAccessNeeds()
  validateNotes()
  validateConsent()
  if (hasErrors()) return

  emit('registered', {
    eventId: props.event.id,
    eventTitle: props.event.title,
    eventDate: props.event.date,
    fullName: form.value.fullName.trim(),
    email: form.value.email.trim().toLowerCase(),
    mobile: form.value.mobile.replace(/\s/g, ''),
    partySize: form.value.partySize,
    accessNeeds: form.value.accessNeeds,
    notes: form.value.notes.trim(),
  })
}
</script>

<template>
  <form novalidate @submit.prevent="handleSubmit">
    <p class="ag-hint mb-3">
      {{ placesLeft }} places remaining. Fields marked with an asterisk are required.
    </p>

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
          @blur="validateFullName"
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
          @blur="validateEmail"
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
          @blur="validateMobile"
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
          @blur="validatePartySize"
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
          @change="validateAccessNeeds"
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
          @blur="validateNotes"
        ></textarea>
        <span id="hint-notes" class="ag-hint">{{ notesLeft }} characters remaining.</span>
        <p v-if="errors.notes" class="ag-error mb-0">
          <span aria-hidden="true">&#9888;</span><span>{{ errors.notes }}</span>
        </p>
      </div>
    </div>

    <div class="ag-checkline">
      <input id="reg-consent" v-model="form.consent" type="checkbox" @change="validateConsent" />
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

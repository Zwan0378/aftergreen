<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  checkFullName,
  checkEmail,
  checkPassword,
  checkPasswordConfirm,
} from '../helpers/validators'
import { register } from '../storage/users'

const router = useRouter()

const form = reactive({ fullName: '', email: '', password: '', confirm: '' })
const errors = reactive({ fullName: '', email: '', password: '', confirm: '' })
const tried = ref(false)
const registerError = ref('')

const fieldNames = ['fullName', 'email', 'password', 'confirm']

function validate(name) {
  if (name === 'fullName') errors.fullName = checkFullName(form.fullName)
  if (name === 'email') errors.email = checkEmail(form.email)
  if (name === 'password') errors.password = checkPassword(form.password)
  if (name === 'confirm') errors.confirm = checkPasswordConfirm(form.confirm, form.password)
}

function recheck(name) {
  if (errors[name] !== '') validate(name)
}

const errorList = computed(() => {
  const list = []
  for (const name of fieldNames) {
    if (errors[name] !== '') list.push({ name: name, message: errors[name] })
  }
  return list
})

async function handleSubmit() {
  tried.value = true
  registerError.value = ''
  for (const name of fieldNames) validate(name)

  if (errorList.value.length > 0) {
    document.getElementById('reg-' + errorList.value[0].name).focus()
    return
  }

  registerError.value = await register(form)

  if (registerError.value !== '') {
    document.getElementById('reg-email').focus()
    return
  }
  router.push({ name: 'events' })
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6 col-xxl-5">
        <p class="ag-label mb-2">New volunteer</p>
        <h1 class="ag-h1 mb-3">Create an account</h1>
        <p class="ag-lede mb-4">
          One account lets you register for planting days and rate the ones you attend.
          Coordinator accounts are set up by AfterGreen, not through this form.
        </p>

        <form class="ag-card" novalidate @submit.prevent="handleSubmit">
          <p class="ag-hint mb-3">Fields marked with an asterisk are required.</p>

          <div aria-live="assertive">
            <div v-if="tried && errorList.length > 0" class="ag-alert mb-3" role="alert">
              <p class="ag-strong mb-2">There are {{ errorList.length }} problems with this form:</p>
              <ul class="mb-0 ps-3">
                <li v-for="item in errorList" :key="item.name">
                  <a :href="'#reg-' + item.name">{{ item.message }}</a>
                </li>
              </ul>
            </div>
            <div v-if="registerError" class="ag-alert mb-3" role="alert">
              <p class="ag-strong mb-0">{{ registerError }}</p>
            </div>
          </div>

          <div class="ag-formgrid">
            <div class="ag-field ag-formgrid-full">
              <label for="reg-fullName">Full name <span class="ag-req" aria-hidden="true">*</span></label>
              <input
                id="reg-fullName"
                v-model="form.fullName"
                type="text"
                class="ag-control"
                :class="{ 'is-invalid': errors.fullName }"
                autocomplete="name"
                :aria-invalid="errors.fullName !== ''"
                @blur="validate('fullName')"
                @input="recheck('fullName')"
              />
              <p v-if="errors.fullName" class="ag-error mb-0">
                <span aria-hidden="true">&#9888;</span><span>{{ errors.fullName }}</span>
              </p>
            </div>

            <div class="ag-field ag-formgrid-full">
              <label for="reg-email">Email address <span class="ag-req" aria-hidden="true">*</span></label>
              <input
                id="reg-email"
                v-model="form.email"
                type="email"
                class="ag-control"
                :class="{ 'is-invalid': errors.email }"
                autocomplete="email"
                aria-describedby="hint-reg-email"
                :aria-invalid="errors.email !== ''"
                @blur="validate('email')"
                @input="recheck('email')"
              />
              <span id="hint-reg-email" class="ag-hint">You log in with this address.</span>
              <p v-if="errors.email" class="ag-error mb-0">
                <span aria-hidden="true">&#9888;</span><span>{{ errors.email }}</span>
              </p>
            </div>

            <div class="ag-field">
              <label for="reg-password">Password <span class="ag-req" aria-hidden="true">*</span></label>
              <input
                id="reg-password"
                v-model="form.password"
                type="password"
                class="ag-control"
                :class="{ 'is-invalid': errors.password }"
                autocomplete="new-password"
                aria-describedby="hint-reg-password"
                :aria-invalid="errors.password !== ''"
                @blur="validate('password')"
                @input="recheck('password')"
              />
              <span id="hint-reg-password" class="ag-hint">
                At least 8 characters with a letter and a number.
              </span>
              <p v-if="errors.password" class="ag-error mb-0">
                <span aria-hidden="true">&#9888;</span><span>{{ errors.password }}</span>
              </p>
            </div>

            <div class="ag-field">
              <label for="reg-confirm">Confirm password <span class="ag-req" aria-hidden="true">*</span></label>
              <input
                id="reg-confirm"
                v-model="form.confirm"
                type="password"
                class="ag-control"
                :class="{ 'is-invalid': errors.confirm }"
                autocomplete="new-password"
                :aria-invalid="errors.confirm !== ''"
                @blur="validate('confirm')"
                @input="recheck('confirm')"
              />
              <p v-if="errors.confirm" class="ag-error mb-0">
                <span aria-hidden="true">&#9888;</span><span>{{ errors.confirm }}</span>
              </p>
            </div>
          </div>

          <div class="ag-stack-sm d-flex flex-column flex-sm-row gap-2 mt-4">
            <button type="submit" class="ag-btn">Create account</button>
            <RouterLink class="ag-btn ag-btn--ghost" :to="{ name: 'login' }">
              I already have an account
            </RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

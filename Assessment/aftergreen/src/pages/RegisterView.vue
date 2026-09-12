<script setup>
import { reactive, ref } from 'vue'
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
const registerError = ref('')

function validateFullName() {
  errors.fullName = checkFullName(form.fullName)
}

function validateEmail() {
  errors.email = checkEmail(form.email)
}

function validatePassword() {
  errors.password = checkPassword(form.password)
}

function validateConfirm() {
  errors.confirm = checkPasswordConfirm(form.confirm, form.password)
}

async function handleSubmit() {
  registerError.value = ''
  validateFullName()
  validateEmail()
  validatePassword()
  validateConfirm()
  if (errors.fullName !== '' || errors.email !== '' || errors.password !== '' || errors.confirm !== '') {
    return
  }

  registerError.value = await register(form)
  if (registerError.value !== '') return
  router.push({ name: 'events' })
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6 col-xxl-5">
        <p class="ag-label mb-2">New volunteer</p>
        <h1 class="ag-h1 mb-4">Create an account</h1>

        <form class="ag-card" novalidate @submit.prevent="handleSubmit">
          <p class="ag-hint mb-3">Fields marked with an asterisk are required.</p>

          <div v-if="registerError" class="ag-alert mb-3" role="alert">
            <p class="ag-strong mb-0">{{ registerError }}</p>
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
                @blur="validateFullName"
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
                @blur="validateEmail"
              />
              <span class="ag-hint">You log in with this address.</span>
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
                @blur="validatePassword"
              />
              <span class="ag-hint">At least 8 characters with a letter and a number.</span>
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
                @blur="validateConfirm"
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

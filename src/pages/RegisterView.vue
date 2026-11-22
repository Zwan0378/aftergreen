<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import {
  checkFullName,
  checkEmail,
  checkPassword,
  checkPasswordConfirm,
} from '../helpers/validators'
import { register } from '../storage/users'

const router = useRouter()

const form = ref({ fullName: '', email: '', password: '', confirm: '' })
const errors = ref({ fullName: '', email: '', password: '', confirm: '' })
const registerError = ref('')

function validateFullName() {
  errors.value.fullName = checkFullName(form.value.fullName)
}

function validateEmail() {
  errors.value.email = checkEmail(form.value.email)
}

function validatePassword() {
  errors.value.password = checkPassword(form.value.password)
}

function validateConfirm() {
  errors.value.confirm = checkPasswordConfirm(form.value.confirm, form.value.password)
}

async function handleSubmit() {
  registerError.value = ''
  validateFullName()
  validateEmail()
  validatePassword()
  validateConfirm()
  if (errors.value.fullName !== '' || errors.value.email !== '') return
  if (errors.value.password !== '' || errors.value.confirm !== '') return

  registerError.value = await register(form.value)
  if (registerError.value !== '') return
  router.push({ name: 'events' })
}
</script>

<template>
  <div class="container-xxl py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6 col-xxl-5">
        <p class="fs-6 text-muted text-uppercase mb-2">New volunteer</p>
        <h1 class="mb-4">Create an account</h1>

        <form class="card p-3" novalidate @submit.prevent="handleSubmit">
          <p class="text-muted small mb-3">Fields marked with an asterisk are required.</p>

          <div v-if="registerError" class="alert alert-danger mb-3" role="alert">
            <p class="fw-semibold mb-0">{{ registerError }}</p>
          </div>

          <div class="row g-3">
            <div class="col-12">
              <label class="form-label" for="reg-fullName">Full name <span class="text-danger" aria-hidden="true">*</span></label>
              <input
                id="reg-fullName"
                v-model="form.fullName"
                type="text"
                class="form-control"
                :class="{ 'is-invalid': errors.fullName }"
                :aria-invalid="errors.fullName !== ''"
                :aria-describedby="errors.fullName ? 'reg-fullName-error' : null"
                autocomplete="name"
                @blur="validateFullName"
              />
              <p v-if="errors.fullName" id="reg-fullName-error" class="text-danger small mb-0">
                <span class="me-1" aria-hidden="true">&#9888;</span><span>{{ errors.fullName }}</span>
              </p>
            </div>

            <div class="col-12">
              <label class="form-label" for="reg-email">Email address <span class="text-danger" aria-hidden="true">*</span></label>
              <input
                id="reg-email"
                v-model="form.email"
                type="email"
                class="form-control"
                :class="{ 'is-invalid': errors.email }"
                :aria-invalid="errors.email !== ''"
                :aria-describedby="errors.email ? 'reg-email-error' : null"
                autocomplete="email"
                @blur="validateEmail"
              />
              <span class="text-muted small">You log in with this address.</span>
              <p v-if="errors.email" id="reg-email-error" class="text-danger small mb-0">
                <span class="me-1" aria-hidden="true">&#9888;</span><span>{{ errors.email }}</span>
              </p>
            </div>

            <div class="col-md-6">
              <label class="form-label" for="reg-password">Password <span class="text-danger" aria-hidden="true">*</span></label>
              <input
                id="reg-password"
                v-model="form.password"
                type="password"
                class="form-control"
                :class="{ 'is-invalid': errors.password }"
                :aria-invalid="errors.password !== ''"
                :aria-describedby="errors.password ? 'reg-password-error' : null"
                autocomplete="new-password"
                @blur="validatePassword"
              />
              <span class="text-muted small">At least 8 characters with a letter and a number.</span>
              <p v-if="errors.password" id="reg-password-error" class="text-danger small mb-0">
                <span class="me-1" aria-hidden="true">&#9888;</span><span>{{ errors.password }}</span>
              </p>
            </div>

            <div class="col-md-6">
              <label class="form-label" for="reg-confirm">Confirm password <span class="text-danger" aria-hidden="true">*</span></label>
              <input
                id="reg-confirm"
                v-model="form.confirm"
                type="password"
                class="form-control"
                :class="{ 'is-invalid': errors.confirm }"
                :aria-invalid="errors.confirm !== ''"
                :aria-describedby="errors.confirm ? 'reg-confirm-error' : null"
                autocomplete="new-password"
                @blur="validateConfirm"
              />
              <p v-if="errors.confirm" id="reg-confirm-error" class="text-danger small mb-0">
                <span class="me-1" aria-hidden="true">&#9888;</span><span>{{ errors.confirm }}</span>
              </p>
            </div>
          </div>

          <div class="d-flex flex-column flex-sm-row gap-2 mt-4">
            <button type="submit" class="btn btn-success">Create account</button>
            <RouterLink class="btn btn-outline-success" :to="{ name: 'login' }">
              I already have an account
            </RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

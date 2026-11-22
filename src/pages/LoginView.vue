<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { checkEmail } from '../helpers/validators'
import { login, resetPassword } from '../storage/users'

const route = useRoute()
const router = useRouter()

const form = ref({ email: '', password: '' })
const errors = ref({ email: '', password: '' })
const loginError = ref('')
const resetNote = ref('')

function validateEmail() {
  errors.value.email = checkEmail(form.value.email)
}

function validatePassword() {
  if (form.value.password === '') {
    errors.value.password = 'Password is required.'
  } else {
    errors.value.password = ''
  }
}

async function handleSubmit() {
  loginError.value = ''
  resetNote.value = ''
  validateEmail()
  validatePassword()
  if (errors.value.email !== '' || errors.value.password !== '') return

  loginError.value = await login(form.value.email, form.value.password)
  if (loginError.value !== '') {
    form.value.password = ''
    return
  }
  router.push(route.query.redirect || { name: 'events' })
}

async function forgotPassword() {
  loginError.value = ''
  resetNote.value = ''
  validateEmail()
  if (errors.value.email !== '') return

  loginError.value = await resetPassword(form.value.email)
  if (loginError.value === '') {
    resetNote.value = 'If an account uses this email, a link to reset the password has been sent.'
  }
}
</script>

<template>
  <div class="container-xxl py-5">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6 col-xxl-5">
        <h1 class="mb-4">Log in</h1>

        <form class="card p-3" novalidate @submit.prevent="handleSubmit">
          <div v-if="loginError" class="alert alert-danger mb-3" role="alert">
            <p class="fw-semibold mb-0">{{ loginError }}</p>
          </div>
          <p v-if="resetNote" class="text-muted small mb-3" role="status">{{ resetNote }}</p>

          <div class="row g-3">
            <div class="col-12">
              <label class="form-label" for="login-email">Email address <span class="text-danger" aria-hidden="true">*</span></label>
              <input
                id="login-email"
                v-model="form.email"
                type="email"
                class="form-control"
                :class="{ 'is-invalid': errors.email }"
                :aria-invalid="errors.email !== ''"
                :aria-describedby="errors.email ? 'login-email-error' : null"
                autocomplete="email"
                @blur="validateEmail"
              />
              <p v-if="errors.email" id="login-email-error" class="text-danger small mb-0">
                <span class="me-1" aria-hidden="true">&#9888;</span><span>{{ errors.email }}</span>
              </p>
            </div>

            <div class="col-12">
              <label class="form-label" for="login-password">Password <span class="text-danger" aria-hidden="true">*</span></label>
              <input
                id="login-password"
                v-model="form.password"
                type="password"
                class="form-control"
                :class="{ 'is-invalid': errors.password }"
                :aria-invalid="errors.password !== ''"
                :aria-describedby="errors.password ? 'login-password-error' : null"
                autocomplete="current-password"
                @blur="validatePassword"
              />
              <p v-if="errors.password" id="login-password-error" class="text-danger small mb-0">
                <span class="me-1" aria-hidden="true">&#9888;</span><span>{{ errors.password }}</span>
              </p>
              <button type="button" class="btn btn-outline-success btn-sm mt-2" @click="forgotPassword">
                Forgot password?
              </button>
            </div>
          </div>

          <div class="d-flex flex-column flex-sm-row gap-2 mt-4">
            <button type="submit" class="btn btn-success">Log in</button>
            <RouterLink class="btn btn-outline-success" :to="{ name: 'register' }">
              Create an account
            </RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

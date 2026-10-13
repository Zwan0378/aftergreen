<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { checkEmail } from '../helpers/validators'
import { login } from '../storage/users'

const router = useRouter()

const form = ref({ email: '', password: '' })
const errors = ref({ email: '', password: '' })
const loginError = ref('')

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
  validateEmail()
  validatePassword()
  if (errors.value.email !== '' || errors.value.password !== '') return

  loginError.value = await login(form.value.email, form.value.password)
  if (loginError.value !== '') {
    form.value.password = ''
    return
  }
  router.push({ name: 'events' })
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6 col-xxl-5">
        <h1 class="ag-h1 mb-4">Log in</h1>

        <form class="ag-card" novalidate @submit.prevent="handleSubmit">
          <div v-if="loginError" class="ag-alert mb-3" role="alert">
            <p class="ag-strong mb-0">{{ loginError }}</p>
          </div>

          <div class="ag-formgrid">
            <div class="ag-field ag-formgrid-full">
              <label for="login-email">Email address <span class="ag-req" aria-hidden="true">*</span></label>
              <input
                id="login-email"
                v-model="form.email"
                type="email"
                class="ag-control"
                :class="{ 'is-invalid': errors.email }"
                autocomplete="email"
                @blur="validateEmail"
              />
              <p v-if="errors.email" class="ag-error mb-0">
                <span aria-hidden="true">&#9888;</span><span>{{ errors.email }}</span>
              </p>
            </div>

            <div class="ag-field ag-formgrid-full">
              <label for="login-password">Password <span class="ag-req" aria-hidden="true">*</span></label>
              <input
                id="login-password"
                v-model="form.password"
                type="password"
                class="ag-control"
                :class="{ 'is-invalid': errors.password }"
                autocomplete="current-password"
                @blur="validatePassword"
              />
              <p v-if="errors.password" class="ag-error mb-0">
                <span aria-hidden="true">&#9888;</span><span>{{ errors.password }}</span>
              </p>
            </div>
          </div>

          <div class="ag-stack-sm d-flex flex-column flex-sm-row gap-2 mt-4">
            <button type="submit" class="ag-btn">Log in</button>
            <RouterLink class="ag-btn ag-btn--ghost" :to="{ name: 'register' }">
              Create an account
            </RouterLink>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

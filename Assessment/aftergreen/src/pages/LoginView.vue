<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { checkEmail } from '../helpers/validators'
import { login } from '../storage/users'

const router = useRouter()

const form = reactive({ email: '', password: '' })
const errors = reactive({ email: '', password: '' })
const tried = ref(false)
const loginError = ref('')

function validate(name) {
  if (name === 'email') errors.email = checkEmail(form.email)
  if (name === 'password') errors.password = form.password === '' ? 'Password is required.' : ''
}

function recheck(name) {
  if (errors[name] !== '') validate(name)
}

const errorList = computed(() => {
  const list = []
  for (const name of ['email', 'password']) {
    if (errors[name] !== '') list.push({ name: name, message: errors[name] })
  }
  return list
})

async function handleSubmit() {
  tried.value = true
  loginError.value = ''
  validate('email')
  validate('password')

  if (errorList.value.length > 0) {
    document.getElementById('login-' + errorList.value[0].name).focus()
    return
  }

  loginError.value = await login(form.email, form.password)

  if (loginError.value !== '') {
    form.password = ''
    document.getElementById('login-password').focus()
    return
  }
  router.push({ name: 'events' })
}
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row justify-content-center">
      <div class="col-12 col-md-8 col-lg-6 col-xxl-5">
        <p class="ag-label mb-2">Volunteers and coordinators</p>
        <h1 class="ag-h1 mb-3">Log in</h1>
        <p class="ag-lede mb-4">
          Registering for a planting day and rating events need an account, so your places
          and ratings stay with you.
        </p>

        <form class="ag-card" novalidate @submit.prevent="handleSubmit">
          <div aria-live="assertive">
            <div v-if="tried && errorList.length > 0" class="ag-alert mb-3" role="alert">
              <p class="ag-strong mb-2">There are {{ errorList.length }} problems with this form:</p>
              <ul class="mb-0 ps-3">
                <li v-for="item in errorList" :key="item.name">
                  <a :href="'#login-' + item.name">{{ item.message }}</a>
                </li>
              </ul>
            </div>
            <div v-if="loginError" class="ag-alert mb-3" role="alert">
              <p class="ag-strong mb-0">{{ loginError }}</p>
            </div>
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
                :aria-invalid="errors.email !== ''"
                @blur="validate('email')"
                @input="recheck('email')"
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
                :aria-invalid="errors.password !== ''"
                @blur="validate('password')"
                @input="recheck('password')"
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

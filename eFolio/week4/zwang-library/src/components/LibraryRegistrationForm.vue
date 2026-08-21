<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-12 col-md-8 offset-md-2">
                <h1 class="text-center">User Information Form</h1>

                <form @submit.prevent="submitForm">
                    <div class="row mb-3">
                        <div class="col-12 col-sm-6 mb-3 mb-sm-0">
                            <label for="username" class="form-label">Username</label>
                            <input type="text" class="form-control" id="username"
                                @blur="() => validateName(true)"
                                @input="() => validateName(false)"
                                v-model="formData.username" />
                            <div v-if="errors.username" class="text-danger">{{ errors.username }}</div>
                        </div>
                        <div class="col-12 col-sm-6">
                            <label for="password" class="form-label">Password</label>
                            <input type="password" class="form-control" id="password"
                                @blur="() => validatePassword(true)"
                                @input="() => validatePassword(false)"
                                v-model="formData.password" />
                            <div v-if="errors.password" class="text-danger">{{ errors.password }}</div>
                        </div>
                    </div>

                    <div class="row mb-3">
                        <div class="col-12 col-sm-6 mb-3 mb-sm-0">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input" id="isAustralian"
                                    @change="() => validateResident(true)"
                                    v-model="formData.isAustralian" />
                                <label class="form-check-label" for="isAustralian">Australian Resident?</label>
                            </div>
                            <div v-if="errors.resident" class="text-danger">{{ errors.resident }}</div>
                        </div>
                        <div class="col-12 col-sm-6">
                            <label for="gender" class="form-label">Gender</label>
                            <select class="form-select" id="gender"
                                @change="() => validateGender(true)"
                                @blur="() => validateGender(true)"
                                v-model="formData.gender">
                                <option value="" disabled>Please select</option>
                                <option value="female">Female</option>
                                <option value="male">Male</option>
                                <option value="other">Other</option>
                            </select>
                            <div v-if="errors.gender" class="text-danger">{{ errors.gender }}</div>
                        </div>
                    </div>

                    <div class="mb-3">
                        <label for="reason" class="form-label">Reason for joining</label>
                        <textarea class="form-control" id="reason" rows="3"
                            @blur="() => validateReason(true)"
                            @input="() => validateReason(false)"
                            v-model="formData.reason"></textarea>
                        <div v-if="errors.reason" class="text-danger">{{ errors.reason }}</div>
                        <div class="form-text">{{ formData.reason.length }} / 200 characters</div>
                    </div>

                    <div class="d-grid gap-2 d-sm-block text-sm-center">
                        <button type="submit" class="btn btn-primary me-sm-2">Submit</button>
                        <button type="button" class="btn btn-secondary" @click="clearForm">Clear</button>
                    </div>
                </form>
            </div>
        </div>

        <div class="row mt-5" v-if="submittedCards.length">
            <div class="col-12">
                <h2 class="text-center mb-3">Submitted User Information</h2>
                <DataTable :value="submittedCards" stripedRows paginator :rows="5"
                    tableStyle="min-width: 50rem">
                    <Column field="username" header="Username" sortable></Column>
                    <Column field="password" header="Password"></Column>
                    <Column field="isAustralian" header="Australian Resident" sortable>
                        <template #body="slotProps">
                            {{ slotProps.data.isAustralian ? 'Yes' : 'No' }}
                        </template>
                    </Column>
                    <Column field="gender" header="Gender" sortable></Column>
                    <Column field="reason" header="Reason"></Column>
                </DataTable>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from 'vue'
import DataTable from 'primevue/datatable'
import Column from 'primevue/column'

const formData = ref({
    username: '',
    password: '',
    isAustralian: false,
    reason: '',
    gender: ''
})

const submittedCards = ref([])

const errors = ref({
    username: null,
    password: null,
    resident: null,
    gender: null,
    reason: null
})

// Validation 1 - Username
const validateName = (blur) => {
    if (formData.value.username.length < 3) {
        if (blur) errors.value.username = 'Name must be at least 3 characters'
    } else {
        errors.value.username = null
    }
}

// Validation 2 - Password
const validatePassword = (blur) => {
    const password = formData.value.password
    const minLength = 8
    const hasUppercase = /[A-Z]/.test(password)
    const hasLowercase = /[a-z]/.test(password)
    const hasNumber = /\d/.test(password)
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)

    if (password.length < minLength) {
        if (blur) errors.value.password = `Password must be at least ${minLength} characters long.`
    } else if (!hasUppercase) {
        if (blur) errors.value.password = 'Password must contain at least one uppercase letter.'
    } else if (!hasLowercase) {
        if (blur) errors.value.password = 'Password must contain at least one lowercase letter.'
    } else if (!hasNumber) {
        if (blur) errors.value.password = 'Password must contain at least one number.'
    } else if (!hasSpecialChar) {
        if (blur) errors.value.password = 'Password must contain at least one special character.'
    } else {
        errors.value.password = null
    }
}

// Validation 3 - Australian Resident (extra)
const validateResident = (blur) => {
    if (!formData.value.isAustralian) {
        if (blur) errors.value.resident = 'You must confirm Australian residency to register.'
    } else {
        errors.value.resident = null
    }
}

// Validation 4 - Gender (extra)
const validateGender = (blur) => {
    if (!formData.value.gender) {
        if (blur) errors.value.gender = 'Please select a gender.'
    } else {
        errors.value.gender = null
    }
}

// Validation 5 - Reason for joining (extra)
const validateReason = (blur) => {
    const reason = formData.value.reason.trim()

    if (reason.length === 0) {
        if (blur) errors.value.reason = 'Please tell us why you are joining.'
    } else if (reason.length < 10) {
        if (blur) errors.value.reason = 'Reason must be at least 10 characters.'
    } else if (reason.length > 200) {
        errors.value.reason = 'Reason must not exceed 200 characters.'
    } else {
        errors.value.reason = null
    }
}

const submitForm = () => {
    validateName(true)
    validatePassword(true)
    validateResident(true)
    validateGender(true)
    validateReason(true)

    if (
        !errors.value.username &&
        !errors.value.password &&
        !errors.value.resident &&
        !errors.value.gender &&
        !errors.value.reason
    ) {
        submittedCards.value.push({ ...formData.value })
        clearForm()
    }
}

const clearForm = () => {
    formData.value = {
        username: '',
        password: '',
        isAustralian: false,
        reason: '',
        gender: ''
    }
    errors.value = {
        username: null,
        password: null,
        resident: null,
        gender: null,
        reason: null
    }
}
</script>

<style scoped>
</style>
<template>
    <div class="container mt-5">
        <div class="row">
            <div class="col-md-8 offset-md-2">
                <h1 class="text-center">🗄️ W7. Library Registration Form</h1>
                <p class="text-center">
                    This form now includes validation. Registered users are displayed in a data table below
                    (PrimeVue).
                </p>
                <form @submit.prevent="submitForm">
                    <div class="row mb-3">
                        <div class="col-md-6 col-sm-6">
                            <label for="username" class="form-label">Username</label>
                            <input type="text" class="form-control" id="username"
                                @blur="() => validateName(true)"
                                @input="() => validateName(false)"
                                v-model="formData.username" />
                            <div v-if="errors.username" class="text-danger">{{ errors.username }}</div>
                        </div>
                        <div class="col-md-6 col-sm-6">
                            <label for="password" class="form-label">Password</label>
                            <input type="password" class="form-control" id="password"
                                @blur="() => validatePassword(true)"
                                @input="() => validatePassword(false)"
                                v-model="formData.password" />
                            <div v-if="errors.password" class="text-danger">{{ errors.password }}</div>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <div class="col-md-6 col-sm-6">
                            <div class="form-check">
                                <input type="checkbox" class="form-check-input" id="isAustralian"
                                    @change="() => validateResident(true)"
                                    v-model="formData.isAustralian" />
                                <label class="form-check-label" for="isAustralian">Australian Resident?</label>
                            </div>
                            <div v-if="errors.resident" class="text-danger">{{ errors.resident }}</div>
                        </div>
                        <div class="col-md-6 col-sm-6">
                            <label for="gender" class="form-label">Gender</label>
                            <select class="form-select" id="gender"
                                @change="() => validateGender(true)"
                                @blur="() => validateGender(true)"
                                v-model="formData.gender">
                                <option value="" disabled>Please select</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                            <div v-if="errors.gender" class="text-danger">{{ errors.gender }}</div>
                        </div>
                    </div>
                    <div class="row mb-3">
                        <div class="col-md-6 col-sm-6">
                            <label for="confirm-password" class="form-label">Confirm password</label>
                            <input type="password" class="form-control" id="confirm-password"
                                @blur="() => validateConfirmPassword(true)"
                                v-model="formData.confirmPassword" />
                            <div v-if="errors.confirmPassword" class="text-danger">{{ errors.confirmPassword }}</div>
                        </div>
                    </div>
                    <div class="mb-3">
                        <label for="reason" class="form-label">Reason for joining</label>
                        <textarea class="form-control" id="reason" rows="3"
                            @blur="() => validateReason(true)"
                            @input="() => { validateReason(false); checkFriend() }"
                            v-model="formData.reason"></textarea>
                        <div v-if="errors.reason" class="text-danger">{{ errors.reason }}</div>
                        <div v-if="reasonMessage" class="text-success">{{ reasonMessage }}</div>
                    </div>
                    <div class="text-center">
                        <button type="submit" class="btn btn-primary me-2">Submit</button>
                        <button type="button" class="btn btn-secondary" @click="clearForm">Clear</button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div class="container">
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

        <div class="row mt-5" v-if="submittedCards.length">
            <div class="d-flex flex-wrap justify-content-start">
                <div v-for="(card, index) in submittedCards" :key="index" class="card m-2" style="width: 18rem">
                    <div class="card-header">User Information</div>
                    <ul class="list-group list-group-flush">
                        <li class="list-group-item">Username: {{ card.username }}</li>
                        <li class="list-group-item">Password: {{ card.password }}</li>
                        <li class="list-group-item">Australian Resident: {{ card.isAustralian ? 'Yes' : 'No' }}</li>
                        <li class="list-group-item">Gender: {{ card.gender }}</li>
                        <li class="list-group-item">Reason: {{ card.reason }}</li>
                    </ul>
                </div>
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
    confirmPassword: '',
    isAustralian: false,
    reason: '',
    gender: ''
})

const submittedCards = ref([])
const reasonMessage = ref(null)

const errors = ref({
    username: null,
    password: null,
    confirmPassword: null,
    resident: null,
    gender: null,
    reason: null
})

const validateName = (blur) => {
    if (formData.value.username.length < 3) {
        if (blur) errors.value.username = 'Name must be at least 3 characters'
    } else {
        errors.value.username = null
    }
}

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

const validateConfirmPassword = (blur) => {
    if (formData.value.password !== formData.value.confirmPassword) {
        if (blur) errors.value.confirmPassword = 'Passwords do not match.'
    } else {
        errors.value.confirmPassword = null
    }
}

const validateResident = (blur) => {
    if (!formData.value.isAustralian) {
        if (blur) errors.value.resident = 'You must confirm Australian residency to register.'
    } else {
        errors.value.resident = null
    }
}

const validateGender = (blur) => {
    if (!formData.value.gender) {
        if (blur) errors.value.gender = 'Please select a gender.'
    } else {
        errors.value.gender = null
    }
}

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

const checkFriend = () => {
    if (formData.value.reason.toLowerCase().includes('friend')) {
        reasonMessage.value = 'Great to have a friend'
    } else {
        reasonMessage.value = null
    }
}

const submitForm = () => {
    validateName(true)
    validatePassword(true)
    validateConfirmPassword(true)
    validateResident(true)
    validateGender(true)
    validateReason(true)

    if (
        !errors.value.username &&
        !errors.value.password &&
        !errors.value.confirmPassword &&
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
        confirmPassword: '',
        isAustralian: false,
        reason: '',
        gender: ''
    }
    errors.value = {
        username: null,
        password: null,
        confirmPassword: null,
        resident: null,
        gender: null,
        reason: null
    }
    reasonMessage.value = null
}
</script>

<style scoped>
.form {
    text-align: center;
    margin-top: 50px;
}

#username:focus,
#password:focus,
#isAustralian:focus,
.card {
    border: 1px solid #ccc;
    border-radius: 10px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.card-header {
    background-color: #275fda;
    color: white;
    padding: 10px;
    border-radius: 10px 10px 0 0;
}

.list-group-item {
    padding: 10px;
}
</style>

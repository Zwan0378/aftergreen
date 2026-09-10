<script setup>
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row">
      <div class="col-12 col-lg-7 col-xxl-6">
        <p class="ag-label mb-3">Error 404</p>
        <h1 class="ag-h1 mb-3">That page is not part of AfterGreen.</h1>
        <p class="ag-lede mb-4">
          The address may have been mistyped, or the page may have moved.
        </p>
        <div class="d-flex flex-column flex-sm-row gap-2 ag-stack-sm">
          <RouterLink class="ag-btn" :to="{ name: 'canopy-check' }">
            Back to Canopy Check
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>


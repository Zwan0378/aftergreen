<script setup>
const year = new Date().getFullYear()
</script>

<template>
  <footer class="border-top py-4 mt-5 small text-muted">
    <div class="container-xxl">
      <div class="row g-3 align-items-center">
        <div class="col-12 col-md-6">
          <p class="fw-semibold mb-0">AfterGreen</p>
        </div>
        <div class="col-12 col-md-6">
          <p class="mb-0">
            Tree data comes from the City of Melbourne open dataset
            <em>Trees, with species and dimensions (Urban Forest)</em>, licensed CC BY 4.0.
            Precinct figures are calculated from all 82,064 records; the explorer browses a
            1,217 record sample.
          </p>
          <p class="mb-0 mt-2">&copy; {{ year }} AfterGreen. Student prototype.</p>
        </div>
      </div>
    </div>
  </footer>
</template>

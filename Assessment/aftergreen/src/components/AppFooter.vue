<script setup>
const year = new Date().getFullYear()
</script>

<template>
  <footer class="ag-footer">
    <div class="container-xxl">
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <p class="ag-strong mb-1">AfterGreen</p>
          <p class="mb-0 ag-prose">
            Planting trees that will thrive after most of the planters have passed away.
          </p>
        </div>
        <div class="col-12 col-md-6">
          <!-- CC BY 4.0 要求标明数据来源，这段是合规内容jieshi -->
          <p class="mb-0 ag-prose">
            Tree data comes from the City of Melbourne open dataset
            <em>Trees, with species and dimensions (Urban Forest)</em>, licensed CC BY 4.0.
            Precinct figures are calculated from all 82,064 records; the explorer browses a
            1,217 record sample. Planting events are illustrative and not real bookings.
          </p>
          <p class="mb-0 mt-2">&copy; {{ year }} AfterGreen. Student prototype.</p>
        </div>
      </div>
    </div>
  </footer>
</template>

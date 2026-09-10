<script setup>
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row">
      <div class="col-12 col-lg-7 col-xxl-6">
        <p class="ag-label mb-3">Error 403</p>
        <h1 class="ag-h1 mb-3">This page is for coordinators only.</h1>
        <p class="ag-lede mb-4">
          Your account does not have permission to view it. Volunteers can register for
          planting days and rate events from the Events page.
        </p>
        <div class="d-flex flex-column flex-sm-row gap-2 ag-stack-sm">
          <RouterLink class="ag-btn" :to="{ name: 'events' }">Go to Events</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

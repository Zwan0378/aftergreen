<template>
  <div class="container-xxl py-5">
    <div class="row">
      <div class="col-12 col-lg-7 col-xxl-6">
        <p class="fs-6 text-muted text-uppercase mb-3">Error 403</p>
        <h1 class="mb-3">This page is for coordinators only.</h1>
        <p class="lead mb-4">
          Your account does not have permission to view it. Volunteers can register for
          planting days and rate events from the Events page.
        </p>
        <div class="d-flex flex-column flex-sm-row gap-2">
          <RouterLink class="btn btn-success" :to="{ name: 'events' }">Go to Events</RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

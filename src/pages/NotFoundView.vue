<template>
  <div class="container-xxl py-5">
    <div class="row">
      <div class="col-12 col-lg-7 col-xxl-6">
        <p class="fs-6 text-muted text-uppercase mb-3">Error 404</p>
        <h1 class="mb-3">That page is not part of AfterGreen.</h1>
        <p class="lead mb-4">
          The address may have been mistyped, or the page may have moved.
        </p>
        <div class="d-flex flex-column flex-sm-row gap-2">
          <RouterLink class="btn btn-success" :to="{ name: 'canopy-check' }">
            Back to Canopy Check
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// 年份取自运行时，不写死，避免跨年后显示过期信息。
const year = new Date().getFullYear()
</script>

<template>
  <footer class="ag-footer">
    <div class="container-xxl">
      <div class="row g-3">
        <div class="col-12 col-md-6">
          <p class="mb-1" style="color: var(--ink); font-weight: 600">AfterGreen</p>
          <p class="mb-0 ag-prose">
            Planting trees that will thrive after most of the planters have passed away.
          </p>
        </div>
        <div class="col-12 col-md-6">
          <!-- 开放数据的署名要求：City of Melbourne 数据集采用 CC BY 4.0 许可，
               使用时必须标明来源，所以这段文字是合规要求而非装饰 -->
          <p class="mb-0 ag-prose">
            Tree records are a sample extract modelled on the City of Melbourne Urban Forest
            dataset, licensed CC BY 4.0. Canopy percentages are indicative figures used for
            demonstration.
          </p>
          <p class="mb-0 mt-2">&copy; {{ year }} AfterGreen. Student prototype.</p>
        </div>
      </div>
    </div>
  </footer>
</template>
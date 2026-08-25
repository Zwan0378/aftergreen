<script setup>
// Step 2 只搭页面骨架。
// 邮编查询表单、suburb 覆盖率图表、查询结果面板都在 Step 3 接入数据后加进来。
// 目前页面上能看到的部分已经是最终形态，后面不会再改。
</script>

<template>
  <div class="container-xxl ag-section">
    <div class="row">
      <!-- 大屏幕上把标题限制在 8/12 栏宽以内：
           正文一行超过约 62 个字符就会明显难读 -->
      <div class="col-12 col-lg-9 col-xxl-8">
        <h1 class="ag-h1 mb-3">How much shade does your street actually have?</h1>
        <p class="ag-lede mb-0">
          39% of Melbourne's trees reach the end of their useful life within twenty years.
          Enter a postcode to see the canopy cover where you live, and the nearest planting
          day you can join.
        </p>
      </div>
    </div>

    <!-- Step 3 在这里插入查询表单与 suburb 覆盖率图表 -->
  </div>

  <div class="container-xxl ag-section ag-rule-top">
    <!-- 这两块是真实的先后顺序（先查询、再报名），
         所以用「Step one / Step two」标号是有含义的，不是为了装饰 -->
    <div class="row g-4 g-xxl-5">
      <div class="col-12 col-md-6 col-xxl-5">
        <p class="ag-label mb-2">Step one</p>
        <h2 class="ag-h2 mb-2">Find out where you stand</h2>
        <p class="ag-prose mb-0 ag-muted">
          One field, no account, no newsletter. The answer comes back as a single A to E
          grade rather than a table of percentages, because a grade is something a person
          can act on.
        </p>
      </div>

      <div class="col-12 col-md-6 col-xxl-5">
        <p class="ag-label mb-2">Step two</p>
        <h2 class="ag-h2 mb-2">Turn that into a Saturday</h2>
        <p class="ag-prose mb-0 ag-muted">
          Every result links to a nearby planting day, with the physical intensity, seating
          and toilet access published before you commit rather than after you arrive.
        </p>
      </div>
    </div>
  </div>
</template>
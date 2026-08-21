<script setup>
const myName = 'Zifan'
</script>

<template>
  <h2 class="myname">My Name is {{ myName }}</h2>
</template>

<style scoped>
.myname {
  color: hsla(160, 100%, 37%, 1);
  font-weight: 600;
  margin: 1rem 0;
  text-align: center;
}
</style>
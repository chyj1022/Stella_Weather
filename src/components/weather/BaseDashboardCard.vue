<script setup>
defineProps({
  variant: {
    type: String,
    default: 'default',
  },
})
</script>

<template>
  <section class="base-dashboard-card" :class="`base-dashboard-card--${variant}`">
    <header v-if="$slots.header" class="base-dashboard-card__header">
      <slot name="header" />
    </header>
    <div class="base-dashboard-card__body">
      <slot />
    </div>
    <footer v-if="$slots.footer" class="base-dashboard-card__footer">
      <slot name="footer" />
    </footer>
  </section>
</template>

<style scoped>
.base-dashboard-card {
  border: 1px solid rgba(255, 255, 255, 0.13);
  border-radius: 22px;
  background: rgba(15, 17, 35, 0.5);
  box-shadow: inset 0 1px rgba(255, 255, 255, 0.025);
  backdrop-filter: blur(20px);
}

.base-dashboard-card--search {
  width: 100%;
  margin-top: 50px;
  overflow: visible;
  border: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}

.base-dashboard-card--list {
  border: 0;
  background: transparent;
  box-shadow: none;
  backdrop-filter: none;
}

.base-dashboard-card__header,
.base-dashboard-card__footer {
  padding: 16px 18px;
}

.base-dashboard-card__body:empty {
  display: none;
}
</style>

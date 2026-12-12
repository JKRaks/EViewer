<script setup lang="ts">
import { useTimeout } from '@vueuse/core'
import { RotateCw } from '@lucide/vue'
import { t } from '@/i18n'
import ActionButton from '@/components/primitives/ActionButton.vue'

defineProps<{ ordinal: number }>()
const emit = defineEmits<{ reload: [] }>()
const { ready: showReload, start } = useTimeout(5000, { controls: true })

function reload() {
  start()
  emit('reload')
}
</script>

<template>
  <div class="reader-loading">
    <div
      class="reader-loading__bar"
      role="progressbar"
      :aria-label="t('正在加载第 {p0} 张图片', { p0: ordinal })"
    />
    <ActionButton
      v-if="showReload"
      :icon="RotateCw"
      :aria-label="t('重新加载第 {p0} 张图片', { p0: ordinal })"
      @click="reload"
    >
      {{ t('重新加载') }}
    </ActionButton>
  </div>
</template>

<style scoped>
.reader-loading {
  position: sticky;
  top: 0;
  height: min(100%, 80dvh);
  display: grid;
  grid-template-rows: 5px 44px;
  align-content: center;
  place-items: center;
  gap: 16px;
}

.reader-loading__bar {
  width: min(160px, 60%);
  height: 100%;
  overflow: hidden;
  border-radius: 999px;
  background: var(--border);
}

.reader-loading__bar::before {
  content: '';
  display: block;
  width: 40%;
  height: 100%;
  border-radius: inherit;
  background: var(--accent);
  animation: reader-slide 1.2s ease-in-out infinite alternate;
}

@keyframes reader-slide {
  to {
    transform: translateX(150%);
  }
}
</style>

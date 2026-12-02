<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import Notice from '@/components/primitives/Notice.vue'
import { Button } from '@/components/ui/button'
import { t } from '@/i18n'
import { connectorState } from '@/core/connector/connectorClient'
import { connectionSettings, galleryOrigin } from '@/core/connector/connectionSettings'
import { ASSISTANT_SETTINGS } from '@/core/connector/connectorProtocol'

const failedSource = computed(() => {
  const origin = connectorState.requestFailure?.origin
  return origin &&
    ['https://e-hentai.org', 'https://exhentai.org', 'https://hentaiverse.org'].includes(origin)
    ? origin
    : galleryOrigin()
})
</script>

<template>
  <div
    v-if="
      connectorState.versionStatus === 'mismatch' &&
      connectorState.environment === 'production' &&
      connectorState.identity
    "
    class="assistant-notice"
  >
    <Notice
      :key="connectorState.expectedVersion"
      closable
      tone="warning"
      :title="t('浏览器助手版本与 main 线上版本不一致')"
    >
      <p>
        {{
          t('已安装 {p0}，线上 {p1}。请更新或替换脚本后刷新。', {
            p0: connectorState.identity.scriptVersion,
            p1: connectorState.expectedVersion,
          })
        }}
      </p>
      <RouterLink :to="ASSISTANT_SETTINGS">{{ t('前往设置安装或更新浏览器助手') }}</RouterLink>
    </Notice>
  </div>
  <div
    v-else-if="
      connectionSettings.mode === 'local' && !['ready', 'detecting'].includes(connectorState.phase)
    "
    class="assistant-notice"
  >
    <Notice tone="warning" :title="t('本机代理不可用，请检查脚本或切换请求方式')">
      <RouterLink :to="ASSISTANT_SETTINGS">{{ t('前往设置安装或更新浏览器助手') }}</RouterLink>
    </Notice>
  </div>
  <div
    v-if="connectionSettings.mode === 'local' && connectorState.requestFailure"
    class="assistant-notice"
  >
    <Notice tone="warning" :title="t('请求失败，打开源站后重试。')">
      <div class="mt-2 flex flex-wrap items-center gap-3">
        <Button
          as="a"
          variant="outline"
          :href="failedSource"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ t('打开源站') }}
        </Button>
        <RouterLink :to="ASSISTANT_SETTINGS">{{ t('查看诊断') }}</RouterLink>
      </div>
    </Notice>
  </div>
</template>

<style scoped>
.assistant-notice {
  max-width: 960px;
  margin: 12px auto;
  padding: 0 20px;
}
a:not([data-slot='button']) {
  color: var(--primary);
  text-decoration: underline;
}
@media (max-width: 560px) {
  .assistant-notice {
    padding: 0 68px 0 14px;
  }
}
</style>

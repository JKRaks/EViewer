import { onMounted, onUnmounted, watch } from 'vue'
import { connectorState, startConnector, stopConnector } from '@/core/connector/connectorClient'
import {
  connectionSettings,
  listenForConnectionSettings,
} from '@/core/connector/connectionSettings'
import { localSession, refreshLocalAuthState, refreshServerAuthState } from '@/core/auth/authState'
import { getLayoutScrollTop, scrollLayoutTo } from './layoutScroll'

const reloadKey = () => `assistant-reload:${location.href}`
export let assistantReload: { top: number; installOpen: boolean } | undefined

try {
  const saved = sessionStorage.getItem(reloadKey())
  if (saved) {
    assistantReload = JSON.parse(saved)
    sessionStorage.removeItem(reloadKey())
  }
} catch {
  // 浏览器禁用存储时使用默认位置。
}

export function reloadForAssistant(installOpen: boolean) {
  try {
    sessionStorage.setItem(reloadKey(), JSON.stringify({ top: getLayoutScrollTop(), installOpen }))
  } catch {
    // 存储不可用时仍可刷新页面。
  }
  window.location.reload()
}

export function restoreAssistantScroll() {
  const saved = assistantReload
  if (!saved) return false
  requestAnimationFrame(() => {
    scrollLayoutTo(saved.top)
    assistantReload = undefined
  })
  return true
}

/** Discovery also runs in the guide; authentication starts only with app content. */
export function useBrowserAssistant(contentEnabled: () => boolean) {
  let stopStorage: (() => void) | undefined
  onMounted(() => {
    startConnector()
    stopStorage = listenForConnectionSettings()
  })
  watch(
    contentEnabled,
    (enabled, _, onCleanup) => {
      if (!enabled) return
      const controller = new AbortController()
      onCleanup(() => controller.abort())
      void refreshServerAuthState(controller.signal).catch(() => {
        /* Existing account hint remains until verification succeeds. */
      })
    },
    { immediate: true },
  )
  watch(
    () =>
      [
        contentEnabled(),
        connectionSettings.mode,
        connectorState.phase,
        connectionSettings.site,
        localSession.checking,
      ] as const,
    ([enabled, mode, phase]) => {
      if (
        enabled &&
        mode === 'local' &&
        phase === 'ready' &&
        Date.now() - localSession.checkedAt > 5 * 60_000
      )
        void refreshLocalAuthState()
    },
    { immediate: true },
  )
  onUnmounted(() => {
    stopConnector()
    stopStorage?.()
  })
}

<script setup lang="ts">
import { siteConfig } from './config'

defineProps<{
  title: string
  description: string
  slug?: string
  showSiteInfo?: boolean
}>()
</script>

<template>
  <div class="header-meta absolute inset-0 flex min-w-0 items-center justify-between gap-3 px-4 lg:px-16">
    <!-- 左侧：描述和标题 -->
    <div class="flex min-w-0 shrink grow flex-col">
      <small class="min-w-0 truncate">
        <span class="text-gray-600/60 dark:text-gray-300/60">
          {{ description }}
        </span>
      </small>
      <h2 class="min-w-0 truncate text-[1.2rem] font-medium leading-normal text-zinc-800 dark:text-zinc-100">
        {{ title }}
      </h2>
    </div>

    <!-- 右侧：站点信息（仅桌面端） -->
    <div
      v-if="showSiteInfo"
      class="hidden min-w-0 shrink-[5] flex-col text-right leading-5 lg:flex"
    >
      <small class="min-w-0 truncate whitespace-pre text-gray-600/60 dark:text-gray-300/60">
        {{ slug }}
      </small>
      <span class="font-medium text-gray-600 dark:text-gray-300">
        {{ siteConfig.seoTitle }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.header-meta {
  animation: meta-fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

@keyframes meta-fade-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

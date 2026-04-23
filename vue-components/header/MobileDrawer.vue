<script setup lang="ts">
import { watch, onMounted, onUnmounted, nextTick } from 'vue'
import type { IHeaderMenu } from './config'

const props = defineProps<{
  isOpen: boolean
  menuConfig: IHeaderMenu[]
}>()

const emit = defineEmits<{
  close: []
}>()

// 检查是否是外部链接
const isExternal = (path: string): boolean => path.startsWith('http')

// 处理菜单点击
const handleMenuClick = (path: string) => {
  if (!isExternal(path)) {
    emit('close')
  }
}

// 锁定 body 滚动
watch(() => props.isOpen, (open) => {
  if (open) {
    document.body.style.overflow = 'hidden'
  } else {
    document.body.style.overflow = ''
  }
})

onUnmounted(() => {
  document.body.style.overflow = ''
})
</script>

<template>
  <Teleport to="body">
    <!-- 遮罩层 -->
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isOpen"
        class="drawer-overlay fixed inset-0 z-[998] bg-neutral-800/40 backdrop-blur-sm lg:hidden"
        @click="emit('close')"
      />
    </Transition>

    <!-- 抽屉面板 -->
    <Transition
      enter-active-class="transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)]"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <div
        v-if="isOpen"
        class="drawer-panel fixed inset-y-0 left-0 z-[999] w-[90vw] max-w-sm bg-base-100 rounded-r-[12px] shadow-2xl lg:hidden"
      >
        <!-- 拖拽指示器 -->
        <div class="flex justify-center pt-4 pb-2">
          <div class="h-1.5 w-12 rounded-full bg-zinc-300 dark:bg-neutral-700" />
        </div>

        <!-- 菜单内容 -->
        <div class="scrollbar-none mt-8 max-h-[85dvh] space-y-4 overflow-auto px-6 pb-24">
          <section
            v-for="(item, index) in menuConfig"
            :key="item.path"
            class="drawer-item"
            :style="{ '--delay': `${index * 0.06}s` }"
          >
            <!-- 主菜单项 -->
            <component
              :is="isExternal(item.path) ? 'a' : 'router-link'"
              :to="isExternal(item.path) ? undefined : item.path"
              :href="isExternal(item.path) ? item.path : undefined"
              :target="isExternal(item.path) ? '_blank' : undefined"
              class="drawer-menu-item block py-3 transition-colors duration-150 hover:text-accent"
              @click="handleMenuClick(item.path)"
            >
              <span class="flex items-center gap-3 text-lg font-medium">
                <span class="drawer-icon flex size-6 items-center justify-center text-accent/80">
                  <component :is="item.icon" />
                </span>
                <span>{{ item.title }}</span>
              </span>
            </component>

            <!-- 子菜单 -->
            <ul v-if="item.subMenu?.length" class="mt-2 grid grid-cols-2 gap-2 pl-9">
              <li
                v-for="(sub, subIndex) in item.subMenu"
                :key="sub.path"
                class="drawer-subitem"
                :style="{ '--delay': `${(index * 0.06) + (subIndex * 0.03)}s` }"
              >
                <component
                  :is="isExternal(sub.path) ? 'a' : 'router-link'"
                  :to="isExternal(sub.path) ? undefined : sub.path"
                  :href="isExternal(sub.path) ? sub.path : undefined"
                  :target="isExternal(sub.path) ? '_blank' : undefined"
                  class="drawer-submenu-item flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-zinc-600 transition-all duration-150 hover:bg-accent/5 hover:text-accent dark:text-zinc-400"
                  @click="handleMenuClick(sub.path)"
                >
                  <span class="flex items-center text-accent/60">
                    <component :is="sub.icon" />
                  </span>
                  <span>{{ sub.title }}</span>
                </component>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.bg-base-100 {
  background-color: #fff;
}

.dark .bg-base-100 {
  background-color: #18181b;
}

/* 抽屉菜单项错开动画 */
.drawer-item {
  opacity: 0;
  transform: translateX(-20px);
  animation: drawer-slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  animation-delay: var(--delay, 0s);
}

.drawer-subitem {
  opacity: 0;
  transform: translateY(10px);
  animation: drawer-fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
  animation-delay: calc(var(--delay, 0s) + 0.1s);
}

@keyframes drawer-slide-in {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes drawer-fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 图标动画 */
.drawer-icon {
  transition: transform 0.2s ease;
}

.drawer-menu-item:hover .drawer-icon {
  transform: scale(1.15);
}

/* 滚动条隐藏 */
.scrollbar-none {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}

/* Accent 颜色 */
.text-accent {
  color: oklch(var(--a));
}

.text-accent\/80 {
  color: oklch(var(--a) / 0.8);
}

.text-accent\/60 {
  color: oklch(var(--a) / 0.6);
}

.hover\:text-accent:hover {
  color: oklch(var(--a));
}

.hover\:bg-accent\/5:hover {
  background-color: oklch(var(--a) / 0.05);
}
</style>

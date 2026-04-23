<script setup lang="ts">
import { ref, computed, watch, onMounted, h, type Component as VueComponent } from 'vue'
import { useRoute } from 'vue-router'
import type { IHeaderMenu } from './config'

const props = defineProps<{
  menuConfig: IHeaderMenu[]
  shouldHideNavBg?: boolean
  animatedIcon?: boolean
}>()

const route = useRoute()

// 鼠标位置用于 spotlight 效果
const mouseX = ref(0)
const mouseY = ref(0)
const radius = ref(0)

// 当前激活的 popover
const activePopover = ref<string | null>(null)
let hidePopoverTimer: ReturnType<typeof setTimeout> | null = null

// 鼠标移动处理
const handleMouseMove = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  mouseX.value = e.clientX - rect.left
  mouseY.value = e.clientY - rect.top
  radius.value = Math.sqrt(rect.width ** 2 + rect.height ** 2) / 2.5
}

// Spotlight 背景样式
const spotlightStyle = computed(() => ({
  background: `radial-gradient(${radius.value}px circle at ${mouseX.value}px ${mouseY.value}px, var(--spotlight-color) 0%, transparent 65%)`,
}))

// 检查菜单项是否激活
const isMenuActive = (item: IHeaderMenu): boolean => {
  const currentPath = route.path
  const currentFullPath = route.fullPath

  // 精确匹配
  if (currentPath === item.path) return true

  // 前缀匹配（排除根路径和锚点）
  if (item.path !== '/' && item.path !== '#' && currentPath.startsWith(`${item.path}/`)) {
    if (item.exclude?.includes(currentPath)) return false
    return true
  }

  // 检查子菜单是否有激活项
  const subItemActive = item.subMenu?.findIndex((sub) => {
    // 处理带查询参数的路径
    if (sub.path.includes('?')) {
      return currentFullPath === sub.path || currentFullPath.startsWith(sub.path + '&')
    }
    return sub.path === currentPath || currentPath.slice(1) === sub.path
  })

  if (subItemActive !== undefined && subItemActive > -1) return true

  return false
}

// 获取当前激活的子菜单项
const getActiveSubItem = (item: IHeaderMenu): IHeaderMenu | undefined => {
  const currentPath = route.path
  const currentFullPath = route.fullPath

  return item.subMenu?.find((sub) => {
    if (sub.path.includes('?')) {
      return currentFullPath === sub.path || currentFullPath.startsWith(sub.path + '&')
    }
    return sub.path === currentPath || currentPath.slice(1) === sub.path
  })
}

// 检查是否是外部链接
const isExternal = (path: string): boolean => path.startsWith('http')

// 显示 popover
const showPopover = (path: string) => {
  if (hidePopoverTimer) {
    clearTimeout(hidePopoverTimer)
    hidePopoverTimer = null
  }
  activePopover.value = path
}

// 延迟隐藏 popover
const hidePopover = () => {
  hidePopoverTimer = setTimeout(() => {
    activePopover.value = null
  }, 150)
}

// 取消隐藏
const cancelHidePopover = () => {
  if (hidePopoverTimer) {
    clearTimeout(hidePopoverTimer)
    hidePopoverTimer = null
  }
}
</script>

<template>
  <nav
    class="nav-container relative rounded-full bg-gradient-to-b from-zinc-50/70 to-white/90 shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur-md dark:from-zinc-900/70 dark:to-zinc-800/90 dark:ring-zinc-100/10 group [--spotlight-color:oklch(var(--a)_/_0.12)] pointer-events-auto duration-200"
    :class="[shouldHideNavBg && 'nav-container--hidden']"
    @mousemove="handleMouseMove"
  >
    <!-- Spotlight 效果 -->
    <div
      class="pointer-events-none absolute -inset-px rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      :style="spotlightStyle"
      aria-hidden="true"
    />

    <div class="flex px-4 font-medium text-zinc-800 dark:text-zinc-200">
      <div
        v-for="item in menuConfig"
        :key="item.path"
        class="relative"
        @mouseenter="item.subMenu?.length ? showPopover(item.path) : undefined"
        @mouseleave="hidePopover"
      >
        <!-- 菜单项链接 -->
        <component
          :is="isExternal(item.path) ? 'a' : 'router-link'"
          :to="isExternal(item.path) ? undefined : item.path"
          :href="isExternal(item.path) ? item.path : undefined"
          :target="isExternal(item.path) ? '_blank' : undefined"
          class="menu-item relative block whitespace-nowrap px-4 py-2 transition-all duration-200"
          :class="[
            isMenuActive(item) ? 'text-accent active' : 'hover:text-accent/80',
          ]"
        >
          <span class="relative flex items-center">
            <!-- 激活状态显示图标 -->
            <span
              v-if="isMenuActive(item)"
              class="mr-2 flex items-center"
              :class="animatedIcon !== false && 'menu-icon-animate'"
            >
              <component :is="getActiveSubItem(item)?.icon || item.icon" />
            </span>
            <!-- 菜单标题 -->
            <span class="menu-title">
              {{ getActiveSubItem(item)?.title || item.title }}
            </span>
          </span>

          <!-- 激活下划线 -->
          <span
            v-if="isMenuActive(item)"
            class="active-indicator absolute inset-x-1 -bottom-px h-px bg-gradient-to-r from-accent/0 via-accent/70 to-accent/0"
          />
        </component>

        <!-- 子菜单弹出层 -->
        <Transition
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 translate-y-2"
        >
          <div
            v-if="item.subMenu?.length && activePopover === item.path"
            class="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 z-[19]"
            @mouseenter="cancelHidePopover"
            @mouseleave="hidePopover"
          >
            <div
              class="popover-content select-none rounded-xl bg-white/60 outline-none dark:bg-neutral-900/60 border border-zinc-900/5 shadow-lg shadow-zinc-800/5 backdrop-blur-md dark:border-zinc-100/10 relative flex w-[130px] flex-col overflow-hidden"
            >
              <component
                :is="isExternal(sub.path) ? 'a' : 'router-link'"
                v-for="sub in item.subMenu"
                :key="sub.path"
                :to="isExternal(sub.path) ? undefined : sub.path"
                :href="isExternal(sub.path) ? sub.path : undefined"
                :target="isExternal(sub.path) ? '_blank' : undefined"
                class="popover-item relative flex w-full items-center justify-around space-x-2 px-4 py-3 duration-200 hover:bg-accent/5 hover:text-accent"
              >
                <span class="flex items-center">
                  <component :is="sub.icon" />
                </span>
                <span>{{ sub.title }}</span>
              </component>
            </div>
          </div>
        </Transition>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.nav-container--hidden {
  background: none !important;
  box-shadow: none !important;
  --tw-ring-color: transparent !important;
}

/* 图标弹入动画 */
.menu-icon-animate {
  animation: icon-pop-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes icon-pop-in {
  0% {
    opacity: 0;
    transform: scale(0.5) rotate(-10deg);
  }
  50% {
    transform: scale(1.1) rotate(3deg);
  }
  100% {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

/* 标题过渡 */
.menu-title {
  transition: all 0.2s ease;
}

/* 激活指示器动画 */
.active-indicator {
  animation: indicator-slide-in 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

@keyframes indicator-slide-in {
  from {
    transform: scaleX(0);
    opacity: 0;
  }
  to {
    transform: scaleX(1);
    opacity: 1;
  }
}

/* Popover 内容样式 */
.popover-content {
  animation: popover-in 0.2s ease-out;
}

@keyframes popover-in {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.popover-item {
  transition: all 0.15s ease;
}

.popover-item:first-child {
  border-radius: 0.75rem 0.75rem 0 0;
}

.popover-item:last-child {
  border-radius: 0 0 0.75rem 0.75rem;
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'

// 菜单配置数据（写死）
interface MenuItem {
  title: string
  path: string
  icon: string
  subMenu?: MenuItem[]
}

const menuConfig: MenuItem[] = [
  {
    title: '首页',
    path: '/',
    icon: 'i-mingcute-home-4-line',
    subMenu: [],
  },
  {
    title: '文稿',
    path: '/posts',
    icon: 'i-mingcute-document-line',
    subMenu: [],
  },
  {
    title: '手记',
    path: '/notes',
    icon: 'i-mingcute-edit-line',
    subMenu: [],
  },
  {
    title: '时光',
    icon: 'i-mingcute-time-line',
    path: '/timeline',
    subMenu: [
      { title: '手记', icon: 'i-mingcute-edit-line', path: '/timeline?type=note' },
      { title: '文稿', icon: 'i-mingcute-book-line', path: '/timeline?type=post' },
      { title: '回忆', icon: 'i-mingcute-history-line', path: '/timeline?memory=1' },
      { title: '专栏', icon: 'i-mingcute-layout-bottom-line', path: '/notes/topics' },
    ],
  },
  {
    title: '友链',
    icon: 'i-mingcute-group-line',
    path: '/friends',
    subMenu: [],
  },
  {
    title: '更多',
    icon: 'i-mingcute-more-1-line',
    path: '#',
    subMenu: [
      { title: '思考', icon: 'i-mingcute-bulb-line', path: '/thinking' },
      { title: '项目', icon: 'i-mingcute-flask-line', path: '/projects' },
      { title: '一言', icon: 'i-mingcute-chat-1-line', path: '/says' },
      { title: '跃迁', icon: 'i-mingcute-planet-line', path: 'https://travel.moe/go.html' },
    ],
  },
]

// 站点信息（写死）
const siteInfo = {
  avatar: '/avatar.png',
  title: 'My Blog',
}

// 响应式状态
const route = useRoute()
const scrollY = ref(0)
const isMobileMenuOpen = ref(false)
const activePopover = ref<string | null>(null)
const mousePosition = ref({ x: 0, y: 0 })

// 计算属性
const headerOpacity = computed(() => {
  return Math.min(scrollY.value / 100, 1)
})

const showShadow = computed(() => {
  return scrollY.value > 100 && headerOpacity.value > 0.8
})

// 检查菜单项是否激活
const isMenuActive = (item: MenuItem): boolean => {
  const currentPath = route.path
  if (currentPath === item.path) return true
  if (item.path !== '/' && currentPath.startsWith(item.path)) return true
  if (item.subMenu?.some((sub) => sub.path === currentPath)) return true
  return false
}

// 检查是否是外部链接
const isExternal = (path: string): boolean => {
  return path.startsWith('http')
}

// 鼠标移动处理（用于 spotlight 效果）
const handleMouseMove = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  mousePosition.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  }
}

// 滚动处理
const handleScroll = () => {
  scrollY.value = window.scrollY
}

// 切换移动端菜单
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

// 关闭移动端菜单
const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

// 显示子菜单
const showPopover = (path: string) => {
  activePopover.value = path
}

// 隐藏子菜单
const hidePopover = () => {
  activePopover.value = null
}

// 生命周期钩子
onMounted(() => {
  window.addEventListener('scroll', handleScroll)
  handleScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <header
    class="fixed inset-x-0 top-0 z-50 h-[4.5rem] overflow-hidden transition-shadow duration-200"
    :class="[
      showShadow && 'shadow-sm shadow-neutral-100 dark:shadow-neutral-800/50',
    ]"
  >
    <!-- 模糊背景 -->
    <div
      class="absolute inset-0 transform-gpu backdrop-blur-xl backdrop-saturate-[180%] bg-white/70 dark:bg-zinc-900/70 border-b border-zinc-200/20 dark:border-zinc-700/20"
      :style="{ opacity: headerOpacity }"
    />

    <!-- 主内容区域 -->
    <div
      class="relative mx-auto grid h-full min-h-0 max-w-7xl grid-cols-[4.5rem_auto_4.5rem] lg:grid-cols-[auto_1fr_auto] lg:px-8"
    >
      <!-- 移动端菜单按钮 -->
      <div class="flex items-center justify-center lg:hidden">
        <button
          type="button"
          class="flex items-center justify-center size-10 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          @click="toggleMobileMenu"
        >
          <i class="i-mingcute-menu-line text-xl" />
        </button>
      </div>

      <!-- Logo 区域 -->
      <div class="relative flex items-center justify-center lg:justify-start">
        <router-link to="/" class="flex items-center gap-2">
          <img
            :src="siteInfo.avatar"
            :alt="siteInfo.title"
            class="size-10 rounded-full ring-2 ring-slate-200 dark:ring-neutral-800"
          />
          <span class="hidden lg:inline font-medium text-zinc-800 dark:text-zinc-200">
            {{ siteInfo.title }}
          </span>
        </router-link>
      </div>

      <!-- 桌面端导航菜单 -->
      <nav
        class="hidden lg:flex items-center justify-center"
        @mousemove="handleMouseMove"
      >
        <div
          class="relative rounded-full bg-gradient-to-b from-zinc-50/70 to-white/90 shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur-md dark:from-zinc-900/70 dark:to-zinc-800/90 dark:ring-zinc-100/10 group"
        >
          <!-- Spotlight 效果 -->
          <div
            class="pointer-events-none absolute -inset-px rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            :style="{
              background: `radial-gradient(${Math.sqrt(400 ** 2 + 40 ** 2) / 2.5}px circle at ${mousePosition.x}px ${mousePosition.y}px, oklch(var(--a) / 0.12) 0%, transparent 65%)`,
            }"
          />

          <div class="flex px-4 font-medium text-zinc-800 dark:text-zinc-200">
            <div
              v-for="item in menuConfig"
              :key="item.path"
              class="relative"
              @mouseenter="item.subMenu?.length ? showPopover(item.path) : null"
              @mouseleave="hidePopover"
            >
              <component
                :is="isExternal(item.path) ? 'a' : 'router-link'"
                :to="isExternal(item.path) ? undefined : item.path"
                :href="isExternal(item.path) ? item.path : undefined"
                :target="isExternal(item.path) ? '_blank' : undefined"
                class="relative block whitespace-nowrap px-4 py-2 transition"
                :class="[
                  isMenuActive(item) ? 'text-accent' : 'hover:text-accent/80',
                ]"
              >
                <span class="relative flex items-center gap-2">
                  <i v-if="isMenuActive(item)" :class="item.icon" />
                  <span>{{ item.title }}</span>
                </span>

                <!-- 激活指示线 -->
                <span
                  v-if="isMenuActive(item)"
                  class="absolute inset-x-1 -bottom-px h-px bg-gradient-to-r from-accent/0 via-accent/70 to-accent/0"
                />
              </component>

              <!-- 子菜单弹出层 -->
              <Transition
                enter-active-class="transition duration-200 ease-out"
                enter-from-class="opacity-0 translate-y-1"
                enter-to-class="opacity-100 translate-y-0"
                leave-active-class="transition duration-150 ease-in"
                leave-from-class="opacity-100 translate-y-0"
                leave-to-class="opacity-0 translate-y-1"
              >
                <div
                  v-if="item.subMenu?.length && activePopover === item.path"
                  class="absolute top-full left-1/2 -translate-x-1/2 mt-2 z-50"
                >
                  <div
                    class="select-none rounded-xl bg-white/60 dark:bg-neutral-900/60 border border-zinc-900/5 shadow-lg shadow-zinc-800/5 backdrop-blur-md dark:border-zinc-100/10 w-[130px] flex flex-col overflow-hidden"
                  >
                    <component
                      :is="isExternal(sub.path) ? 'a' : 'router-link'"
                      v-for="sub in item.subMenu"
                      :key="sub.path"
                      :to="isExternal(sub.path) ? undefined : sub.path"
                      :href="isExternal(sub.path) ? sub.path : undefined"
                      :target="isExternal(sub.path) ? '_blank' : undefined"
                      class="relative flex w-full items-center justify-center gap-2 px-4 py-3 transition-colors hover:bg-accent/5 hover:text-accent"
                    >
                      <i v-if="sub.icon" :class="sub.icon" />
                      <span>{{ sub.title }}</span>
                    </component>
                  </div>
                </div>
              </Transition>
            </div>
          </div>
        </div>
      </nav>

      <!-- 右侧用户区域 -->
      <div class="flex items-center justify-center">
        <button
          type="button"
          class="flex items-center justify-center size-10 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          <i class="i-mingcute-user-3-line text-xl" />
        </button>
      </div>
    </div>

    <!-- 移动端抽屉菜单 -->
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm lg:hidden"
        @click="closeMobileMenu"
      >
        <Transition
          enter-active-class="transition duration-300 ease-out"
          enter-from-class="-translate-x-full"
          enter-to-class="translate-x-0"
          leave-active-class="transition duration-200 ease-in"
          leave-from-class="translate-x-0"
          leave-to-class="-translate-x-full"
        >
          <div
            v-if="isMobileMenuOpen"
            class="absolute inset-y-0 left-0 w-[80vw] max-w-sm bg-white dark:bg-zinc-900 shadow-xl"
            @click.stop
          >
            <div class="p-6 pt-20 space-y-4 overflow-y-auto max-h-screen">
              <section
                v-for="(item, index) in menuConfig"
                :key="item.path"
                class="animate-fade-in-up"
                :style="{ animationDelay: `${index * 80}ms` }"
              >
                <component
                  :is="isExternal(item.path) ? 'a' : 'router-link'"
                  :to="isExternal(item.path) ? undefined : item.path"
                  :href="isExternal(item.path) ? item.path : undefined"
                  :target="isExternal(item.path) ? '_blank' : undefined"
                  class="flex items-center gap-2 py-2 text-lg font-medium"
                  :class="[
                    isMenuActive(item)
                      ? 'text-accent'
                      : 'text-zinc-800 dark:text-zinc-200',
                  ]"
                  @click="closeMobileMenu"
                >
                  <i :class="item.icon" />
                  <span>{{ item.title }}</span>
                </component>

                <ul
                  v-if="item.subMenu?.length"
                  class="mt-2 grid grid-cols-2 gap-2 pl-6"
                >
                  <li v-for="sub in item.subMenu" :key="sub.path">
                    <component
                      :is="isExternal(sub.path) ? 'a' : 'router-link'"
                      :to="isExternal(sub.path) ? undefined : sub.path"
                      :href="isExternal(sub.path) ? sub.path : undefined"
                      :target="isExternal(sub.path) ? '_blank' : undefined"
                      class="inline-block p-2 text-zinc-600 dark:text-zinc-400 hover:text-accent transition-colors"
                      @click="closeMobileMenu"
                    >
                      {{ sub.title }}
                    </component>
                  </li>
                </ul>
              </section>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
/* 自定义 accent 颜色变量 - 可根据需要修改 */
:root {
  --a: 0.6 0.15 250;
}

.text-accent {
  color: oklch(var(--a));
}

.hover\:text-accent\/80:hover {
  color: oklch(var(--a) / 0.8);
}

.hover\:bg-accent\/5:hover {
  background-color: oklch(var(--a) / 0.05);
}

.hover\:text-accent:hover {
  color: oklch(var(--a));
}

.via-accent\/70 {
  --tw-gradient-stops: var(--tw-gradient-from), oklch(var(--a) / 0.7), var(--tw-gradient-to);
}

/* 移动端菜单动画 */
@keyframes fade-in-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fade-in-up 0.4s ease-out both;
}
</style>

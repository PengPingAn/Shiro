<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick, type VNode, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// ============ 类型定义 ============
interface MenuItem {
  title: string
  path: string
  type?: string
  icon: string
  subMenu?: MenuItem[]
  exclude?: string[]
}

interface HeaderMetaInfo {
  title: string
  description: string
  slug?: string
}

// ============ 菜单配置数据（写死） ============
const menuConfig: MenuItem[] = [
  {
    title: '首页',
    path: '/',
    type: 'Home',
    icon: 'i-mingcute-dot-grid-fill',
    subMenu: [],
  },
  {
    title: '文稿',
    path: '/posts',
    type: 'Post',
    icon: 'i-mingcute-signpost-fill',
    subMenu: [],
  },
  {
    title: '手记',
    path: '/notes',
    type: 'Note',
    icon: 'i-mingcute-quill-pen-fill',
    exclude: ['/notes/topics'],
  },
  {
    title: '时光',
    icon: 'i-mingcute-history-fill',
    path: '/timeline',
    subMenu: [
      { title: '手记', icon: 'i-mingcute-quill-pen-fill', path: '/timeline?type=note' },
      { title: '文稿', icon: 'i-mingcute-book-2-fill', path: '/timeline?type=post' },
      { title: '回忆', icon: 'i-mingcute-round-fill', path: '/timeline?memory=1' },
      { title: '专栏', icon: 'i-mingcute-layout-bottom-fill', path: '/notes/topics' },
    ],
  },
  {
    title: '友链',
    icon: 'i-mingcute-group-fill',
    path: '/friends',
  },
  {
    title: '更多',
    icon: 'i-mingcute-loading-fill',
    path: '#',
    subMenu: [
      { title: '思考', icon: 'i-mingcute-bulb-fill', path: '/thinking' },
      { title: '项目', icon: 'i-mingcute-flask-fill', path: '/projects' },
      { title: '一言', icon: 'i-mingcute-comment-fill', path: '/says' },
      { title: '跃迁', icon: 'i-mingcute-planet-fill', path: 'https://travel.moe/go.html' },
    ],
  },
]

// ============ 站点信息（写死） ============
const siteInfo = {
  avatar: 'https://avatars.githubusercontent.com/u/41265413',
  title: 'Shiro',
  seoTitle: "Innei's Blog",
}

// ============ Spring 动画预设 ============
const springPresets = {
  rebound: { stiffness: 140, damping: 8, mass: 1 },
  microRebound: { stiffness: 300, damping: 20, mass: 1 },
  softBounce: { stiffness: 100, damping: 10, mass: 1 },
  softSpring: { stiffness: 120, damping: 20, mass: 1, duration: 350 },
}

// ============ 响应式状态 ============
const route = useRoute()
const router = useRouter()
const scrollY = ref(0)
const isMobileMenuOpen = ref(false)
const activePopover = ref<string | null>(null)
const mousePosition = ref({ x: 0, y: 0 })
const navRadius = ref(0)
const isDesktop = ref(true)
const headerShouldShowBg = ref(true)

// Header Meta 信息（用于显示文章标题等）
const headerMetaInfo = ref<HeaderMetaInfo>({
  title: '',
  description: '',
  slug: '',
})

// Logo 动画状态
const logoVisible = ref(true)
const logoAnimating = ref(false)

// 浮动导航栏状态
const isScrollingUp = ref(false)
const lastScrollY = ref(0)
const showAccessibleMenu = ref(false)

// ============ 计算属性 ============
const headerBgOpacity = computed(() => {
  if (!headerShouldShowBg.value && !isMobile.value) return 0
  const threshold = 50
  if (scrollY.value >= threshold) return 1
  return Math.floor((scrollY.value / threshold) * 100) / 100
})

const menuOpacity = computed(() => {
  return 1 - headerBgOpacity.value
})

const menuVisible = computed(() => menuOpacity.value > 0)

const showShadow = computed(() => {
  return scrollY.value > 100 && headerBgOpacity.value > 0.8
})

const isMobile = computed(() => !isDesktop.value)

const hasMetaInfo = computed(() => {
  return headerMetaInfo.value.title !== '' && headerMetaInfo.value.description !== ''
})

const shouldShowMeta = computed(() => {
  return hasMetaInfo.value && !menuVisible.value
})

// 可访问菜单显示条件
const shouldShowAccessibleMenu = computed(() => {
  return hasMetaInfo.value && isScrollingUp.value && scrollY.value > 600
})

// ============ 工具函数 ============
// 检查菜单项是否激活
const isMenuActive = (item: MenuItem): boolean => {
  const currentPath = route.path
  if (currentPath === item.path) return true
  if (item.path !== '/' && item.path !== '#' && currentPath.startsWith(`${item.path}/`)) {
    // 检查排除路径
    if (item.exclude?.includes(currentPath)) return false
    return true
  }
  // 检查子菜单
  const subItemActive = item.subMenu?.findIndex((sub) => {
    return sub.path === currentPath || currentPath.slice(1) === sub.path
  })
  if (subItemActive !== undefined && subItemActive > -1) return true
  return false
}

// 获取当前激活的子菜单项
const getActiveSubItem = (item: MenuItem): MenuItem | undefined => {
  const currentPath = route.path
  return item.subMenu?.find((sub) => {
    return sub.path === currentPath || currentPath.slice(1) === sub.path
  })
}

// 检查是否是外部链接
const isExternal = (path: string): boolean => {
  return path.startsWith('http')
}

// ============ 事件处理 ============
// 鼠标移动处理（用于 spotlight 效果）
const handleMouseMove = (e: MouseEvent) => {
  const target = e.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  mousePosition.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top,
  }
  navRadius.value = Math.sqrt(rect.width ** 2 + rect.height ** 2) / 2.5
}

// 滚动处理
const handleScroll = () => {
  const currentScrollY = window.scrollY
  isScrollingUp.value = currentScrollY < lastScrollY.value
  lastScrollY.value = currentScrollY
  scrollY.value = currentScrollY
}

// 窗口大小变化处理
const handleResize = () => {
  isDesktop.value = window.innerWidth >= 1024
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

// Logo 点击处理（单击/双击）
let clickTimer: ReturnType<typeof setTimeout> | null = null
const handleLogoClick = () => {
  if (clickTimer) {
    // 双击 - 跳转到登录页
    clearTimeout(clickTimer)
    clickTimer = null
    router.push(`/login?redirect=${encodeURIComponent(route.path)}`)
  } else {
    // 单击 - 延迟后跳转首页
    clickTimer = setTimeout(() => {
      clickTimer = null
      router.push('/')
    }, 250)
  }
}

// ============ Expose 方法供外部调用 ============
const setHeaderMetaInfo = (info: HeaderMetaInfo) => {
  headerMetaInfo.value = info
}

const setHeaderShouldShowBg = (value: boolean) => {
  headerShouldShowBg.value = value
}

defineExpose({
  setHeaderMetaInfo,
  setHeaderShouldShowBg,
})

// ============ 生命周期钩子 ============
onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('resize', handleResize)
  handleScroll()
  handleResize()
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('resize', handleResize)
  if (clickTimer) clearTimeout(clickTimer)
})

// 监听路由变化，重置 meta 信息
watch(
  () => route.path,
  () => {
    headerMetaInfo.value = { title: '', description: '', slug: '' }
  }
)

// 监听 shouldShowAccessibleMenu
watch(shouldShowAccessibleMenu, (show) => {
  showAccessibleMenu.value = show
}, { immediate: true })
</script>

<template>
  <header
    data-hide-print
    class="fixed inset-x-0 top-0 z-[9] h-[4.5rem] overflow-hidden transition-shadow duration-200"
    :class="[
      showShadow && 'lg:shadow-sm shadow-neutral-100 dark:shadow-neutral-800/50',
    ]"
  >
    <!-- 模糊背景 -->
    <div
      class="absolute inset-0 transform-gpu [-webkit-backdrop-filter:saturate(180%)_blur(20px)] [backdrop-filter:saturate(180%)_blur(20px)] [backface-visibility:hidden] bg-themed-bg_opacity [border-bottom:1px_solid_rgb(187_187_187_/_20%)]"
      :style="{ opacity: headerBgOpacity }"
    />

    <!-- 主内容区域 -->
    <div
      class="relative mx-auto grid h-full min-h-0 max-w-7xl grid-cols-[4.5rem_auto_4.5rem] lg:px-8 header-grid"
    >
      <!-- 移动端菜单按钮区域 -->
      <div class="relative flex size-full items-center justify-center lg:hidden">
        <button
          type="button"
          class="group size-10 rounded-full bg-base-100 px-3 text-sm ring-1 ring-zinc-900/5 transition dark:ring-white/10 dark:hover:ring-white/20 flex items-center justify-center"
          @click="toggleMobileMenu"
          aria-label="Toggle Menu"
        >
          <i class="i-mingcute-menu-line text-lg" />
        </button>
      </div>

      <!-- Logo 区域 -->
      <div class="relative header-grid-logo">
        <div class="relative flex size-full items-center justify-center">
          <!-- 桌面端 Logo -->
          <template v-if="isDesktop">
            <button @click="handleLogoClick" class="cursor-pointer">
              <img
                :src="siteInfo.avatar"
                :alt="siteInfo.title"
                class="size-10 mask mask-squircle ring-2 ring-slate-200 dark:ring-neutral-800"
              />
              <span class="sr-only">Owner Avatar</span>
            </button>
            <!-- Activity 占位符 -->
          </template>

          <!-- 移动端 Logo（带动画） -->
          <template v-else>
            <Transition
              enter-active-class="transition-opacity duration-200"
              enter-from-class="opacity-0"
              enter-to-class="opacity-100"
              leave-active-class="transition-opacity duration-200"
              leave-from-class="opacity-100"
              leave-to-class="opacity-0"
            >
              <div v-if="!shouldShowMeta" class="flex items-center">
                <button @click="handleLogoClick" class="cursor-pointer">
                  <img
                    :src="siteInfo.avatar"
                    :alt="siteInfo.title"
                    class="size-10 mask mask-squircle ring-2 ring-slate-200 dark:ring-neutral-800"
                  />
                </button>
              </div>
            </Transition>

            <!-- 移动端 Header Meta -->
            <Transition
              enter-active-class="transition-all duration-300 ease-out"
              enter-from-class="opacity-0 translate-y-5"
              enter-to-class="opacity-100 translate-y-0"
              leave-active-class="transition-all duration-200 ease-in"
              leave-from-class="opacity-100 translate-y-0"
              leave-to-class="opacity-0 translate-y-5"
            >
              <div
                v-if="shouldShowMeta"
                class="absolute inset-0 flex min-w-0 items-center justify-between gap-3 px-0"
              >
                <div class="flex min-w-0 shrink grow flex-col">
                  <small class="min-w-0 truncate">
                    <span class="text-gray-600/60 dark:text-gray-300/60">
                      {{ headerMetaInfo.description }}
                    </span>
                  </small>
                  <h2 class="min-w-0 truncate text-[1.2rem] font-medium leading-normal">
                    {{ headerMetaInfo.title }}
                  </h2>
                </div>
              </div>
            </Transition>
          </template>
        </div>
      </div>

      <!-- 中间导航区域（仅桌面端） -->
      <div v-if="isDesktop" class="flex min-w-0 grow">
        <div class="relative flex grow items-center justify-center">
          <!-- 导航菜单（带动画） -->
          <div
            class="duration-100"
            :style="{
              opacity: hasMetaInfo ? menuOpacity : 1,
              visibility: menuOpacity === 0 && hasMetaInfo ? 'hidden' : 'visible',
            }"
          >
            <NavMenu
              :menu-config="menuConfig"
              :mouse-position="mousePosition"
              :nav-radius="navRadius"
              :should-hide-nav-bg="!hasMetaInfo && menuOpacity === 0"
              :animated-icon="true"
              @mousemove="handleMouseMove"
              @show-popover="showPopover"
              @hide-popover="hidePopover"
              :active-popover="activePopover"
            />
          </div>

          <!-- Header Meta（桌面端） -->
          <Transition
            enter-active-class="transition-all duration-300 ease-out"
            enter-from-class="opacity-0 translate-y-5"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition-all duration-200 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-5"
          >
            <div
              v-if="shouldShowMeta"
              class="absolute inset-0 flex min-w-0 items-center justify-between gap-3 px-16"
            >
              <div class="flex min-w-0 shrink grow flex-col">
                <small class="min-w-0 truncate">
                  <span class="text-gray-600/60 dark:text-gray-300/60">
                    {{ headerMetaInfo.description }}
                  </span>
                </small>
                <h2 class="min-w-0 truncate text-[1.2rem] font-medium leading-normal">
                  {{ headerMetaInfo.title }}
                </h2>
              </div>

              <div class="hidden min-w-0 shrink-[5] flex-col text-right leading-5 lg:flex">
                <small class="min-w-0 truncate whitespace-pre text-gray-600/60 dark:text-gray-300/60">
                  {{ headerMetaInfo.slug }}
                </small>
                <span class="font-medium text-gray-600 dark:text-gray-300">
                  {{ siteInfo.seoTitle }}
                </span>
              </div>
            </div>
          </Transition>
        </div>
      </div>

      <!-- 右侧用户区域 -->
      <div class="flex size-full items-center">
        <div class="pointer-events-auto flex h-10 w-full items-center justify-center">
          <button
            type="button"
            class="group size-10 rounded-full bg-base-100 px-3 text-sm ring-1 ring-zinc-900/5 transition dark:ring-white/10 dark:hover:ring-white/20 flex items-center justify-center"
            aria-label="User Login"
          >
            <i class="i-mingcute-user-3-line text-lg" />
          </button>
        </div>
      </div>
    </div>
  </header>

  <!-- 浮动可访问导航栏（滚动时显示） -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-all duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-5"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-5"
    >
      <div
        v-if="showAccessibleMenu && isDesktop"
        class="pointer-events-none fixed inset-x-0 top-12 z-10 flex justify-center"
      >
        <NavMenu
          :menu-config="menuConfig"
          :mouse-position="mousePosition"
          :nav-radius="navRadius"
          :should-hide-nav-bg="false"
          :animated-icon="false"
          @mousemove="handleMouseMove"
          @show-popover="showPopover"
          @hide-popover="hidePopover"
          :active-popover="activePopover"
          class="pointer-events-auto"
        />
      </div>
    </Transition>
  </Teleport>

  <!-- 移动端抽屉菜单 -->
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-0 z-[998] bg-neutral-800/40 lg:hidden"
        @click="closeMobileMenu"
      />
    </Transition>

    <Transition
      enter-active-class="transition-transform duration-300 ease-out"
      enter-from-class="-translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition-transform duration-200 ease-in"
      leave-from-class="translate-x-0"
      leave-to-class="-translate-x-full"
    >
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-y-0 left-0 z-[999] w-[90vw] max-w-sm bg-base-100 rounded-r-[10px] p-4 lg:hidden"
      >
        <div class="mx-auto mb-8 h-1.5 w-12 shrink-0 rounded-full bg-zinc-300 dark:bg-neutral-800" />

        <div class="scrollbar-none mt-12 max-h-[80dvh] space-y-4 overflow-auto pb-24">
          <section
            v-for="(item, index) in menuConfig"
            :key="item.path"
            class="drawer-item"
            :style="{
              '--delay': `${index * 0.08}s`,
              animationDelay: `${index * 0.08}s`,
            }"
          >
            <component
              :is="isExternal(item.path) ? 'a' : 'router-link'"
              :to="isExternal(item.path) ? undefined : item.path"
              :href="isExternal(item.path) ? item.path : undefined"
              :target="isExternal(item.path) ? '_blank' : undefined"
              class="block"
              @click="!isExternal(item.path) && closeMobileMenu()"
            >
              <span class="flex items-center space-x-2 py-2 text-lg">
                <i :class="item.icon" />
                <h2>{{ item.title }}</h2>
              </span>
            </component>

            <ul v-if="item.subMenu?.length" class="my-2 grid grid-cols-2 gap-2">
              <li v-for="sub in item.subMenu" :key="sub.path">
                <component
                  :is="isExternal(sub.path) ? 'a' : 'router-link'"
                  :to="isExternal(sub.path) ? undefined : sub.path"
                  :href="isExternal(sub.path) ? sub.path : undefined"
                  :target="isExternal(sub.path) ? '_blank' : undefined"
                  class="inline-block p-2"
                  @click="!isExternal(sub.path) && closeMobileMenu()"
                >
                  {{ sub.title }}
                </component>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<!-- 导航菜单子组件 -->
<script lang="ts">
import { defineComponent, type PropType } from 'vue'

// 导航菜单组件
const NavMenu = defineComponent({
  name: 'NavMenu',
  props: {
    menuConfig: {
      type: Array as PropType<MenuItem[]>,
      required: true,
    },
    mousePosition: {
      type: Object as PropType<{ x: number; y: number }>,
      required: true,
    },
    navRadius: {
      type: Number,
      required: true,
    },
    shouldHideNavBg: {
      type: Boolean,
      default: false,
    },
    animatedIcon: {
      type: Boolean,
      default: true,
    },
    activePopover: {
      type: String as PropType<string | null>,
      default: null,
    },
  },
  emits: ['showPopover', 'hidePopover'],
  setup(props, { emit }) {
    const route = useRoute()

    const isMenuActive = (item: MenuItem): boolean => {
      const currentPath = route.path
      if (currentPath === item.path) return true
      if (item.path !== '/' && item.path !== '#' && currentPath.startsWith(`${item.path}/`)) {
        if (item.exclude?.includes(currentPath)) return false
        return true
      }
      const subItemActive = item.subMenu?.findIndex((sub) => {
        return sub.path === currentPath || currentPath.slice(1) === sub.path
      })
      if (subItemActive !== undefined && subItemActive > -1) return true
      return false
    }

    const getActiveSubItem = (item: MenuItem): MenuItem | undefined => {
      const currentPath = route.path
      return item.subMenu?.find((sub) => {
        return sub.path === currentPath || currentPath.slice(1) === sub.path
      })
    }

    const isExternal = (path: string): boolean => path.startsWith('http')

    return { isMenuActive, getActiveSubItem, isExternal, route }
  },
  template: `
    <nav
      class="relative rounded-full bg-gradient-to-b from-zinc-50/70 to-white/90 shadow-lg shadow-zinc-800/5 ring-1 ring-zinc-900/5 backdrop-blur-md dark:from-zinc-900/70 dark:to-zinc-800/90 dark:ring-zinc-100/10 group [--spotlight-color:oklch(var(--a)_/_0.12)] pointer-events-auto duration-200"
      :class="[shouldHideNavBg && '!bg-none !shadow-none !ring-transparent']"
    >
      <!-- Spotlight 效果 -->
      <div
        class="pointer-events-none absolute -inset-px rounded-full opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        :style="{
          background: 'radial-gradient(' + navRadius + 'px circle at ' + mousePosition.x + 'px ' + mousePosition.y + 'px, var(--spotlight-color) 0%, transparent 65%)',
        }"
        aria-hidden="true"
      />

      <div class="flex px-4 font-medium text-zinc-800 dark:text-zinc-200">
        <div
          v-for="item in menuConfig"
          :key="item.path"
          class="relative"
          @mouseenter="item.subMenu?.length ? $emit('showPopover', item.path) : null"
          @mouseleave="$emit('hidePopover')"
        >
          <component
            :is="isExternal(item.path) ? 'a' : 'router-link'"
            :to="isExternal(item.path) ? undefined : item.path"
            :href="isExternal(item.path) ? item.path : undefined"
            :target="isExternal(item.path) ? '_blank' : undefined"
            class="relative block whitespace-nowrap px-4 py-2 transition transition-[padding]"
            :class="[
              isMenuActive(item) ? 'text-accent active' : 'hover:text-accent/80',
            ]"
          >
            <span class="relative flex items-center">
              <span v-if="isMenuActive(item)" class="mr-2 flex items-center menu-icon">
                <i :class="getActiveSubItem(item)?.icon || item.icon" />
              </span>
              <span>{{ getActiveSubItem(item)?.title || item.title }}</span>
            </span>

            <!-- 激活下划线动画 -->
            <span
              v-if="isMenuActive(item)"
              class="absolute inset-x-1 -bottom-px h-px bg-gradient-to-r from-accent/0 via-accent/70 to-accent/0 active-indicator"
            />
          </component>

          <!-- 子菜单弹出层 -->
          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-2.5"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 translate-y-2.5"
          >
            <div
              v-if="item.subMenu?.length && activePopover === item.path"
              class="absolute top-full left-1/2 -translate-x-1/2 mt-2.5 z-[19]"
            >
              <div
                class="select-none rounded-xl bg-white/60 outline-none dark:bg-neutral-900/60 border border-zinc-900/5 shadow-lg shadow-zinc-800/5 backdrop-blur-md dark:border-zinc-100/10 dark:from-zinc-900/70 dark:to-zinc-800/90 relative flex w-[130px] flex-col focus-visible:!ring-0"
              >
                <component
                  :is="isExternal(sub.path) ? 'a' : 'router-link'"
                  v-for="sub in item.subMenu"
                  :key="sub.path"
                  :to="isExternal(sub.path) ? undefined : sub.path"
                  :href="isExternal(sub.path) ? sub.path : undefined"
                  :target="isExternal(sub.path) ? '_blank' : undefined"
                  class="relative flex w-full items-center justify-around space-x-2 px-4 py-3 duration-200 hover:bg-accent/5 hover:text-accent"
                  role="button"
                >
                  <span v-if="sub.icon"><i :class="sub.icon" /></span>
                  <span>{{ sub.title }}</span>
                </component>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </nav>
  `,
})

// MenuItem 接口导出
interface MenuItem {
  title: string
  path: string
  type?: string
  icon: string
  subMenu?: MenuItem[]
  exclude?: string[]
}
</script>

<style>
/* 基础 CSS 变量 */
:root {
  --a: 0.6 0.15 250;
  --removed-body-scroll-bar-size: 0px;
}

/* 主题背景透明度 */
.bg-themed-bg_opacity {
  background-color: rgb(255 255 255 / 0.7);
}

.dark .bg-themed-bg_opacity {
  background-color: rgb(24 24 27 / 0.7);
}

/* 基础背景色 */
.bg-base-100 {
  background-color: #fff;
}

.dark .bg-base-100 {
  background-color: #18181b;
}

/* Squircle 遮罩 */
.mask-squircle {
  mask-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cpath d='M100 0C20 0 0 20 0 100s20 100 100 100 100-20 100-100S180 0 100 0Z'/%3E%3C/svg%3E");
  mask-size: contain;
  mask-repeat: no-repeat;
  mask-position: center;
}

/* Accent 颜色 */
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

.from-accent\/0 {
  --tw-gradient-from: oklch(var(--a) / 0);
}

.via-accent\/70 {
  --tw-gradient-stops: var(--tw-gradient-from), oklch(var(--a) / 0.7), var(--tw-gradient-to);
}

.to-accent\/0 {
  --tw-gradient-to: oklch(var(--a) / 0);
}

/* Header Grid 布局 */
.header-grid {
  grid-template-areas: 'left center right';
}

.header-grid-logo {
  grid-area: center;
}

@media (min-width: 1024px) {
  .header-grid-logo {
    grid-area: left;
  }
}

/* 抽屉菜单动画 */
@keyframes drawer-slide-in {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.drawer-item {
  animation: drawer-slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
  animation-delay: var(--delay, 0s);
}

/* 图标动画 */
.menu-icon {
  animation: icon-pop-in 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes icon-pop-in {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

/* 激活指示器动画 */
.active-indicator {
  animation: indicator-slide-in 0.3s ease-out;
}

@keyframes indicator-slide-in {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

/* 滚动条隐藏 */
.scrollbar-none {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.scrollbar-none::-webkit-scrollbar {
  display: none;
}

/* 打印时隐藏 */
@media print {
  [data-hide-print] {
    display: none !important;
  }
}
</style>

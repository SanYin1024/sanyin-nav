<template>
  <el-container class="ws-layout">
    <!-- 桌面端侧边栏 -->
    <el-aside
      v-if="!isMobile"
      :width="isCollapse ? '64px' : '240px'"
      class="ws-aside"
      :class="{ 'is-light-sidebar': sidebarStyle === 'light' }"
      :style="asideInlineStyle"
    >
      <div class="ws-logo-bar" :class="{ 'is-collapsed': isCollapse }" @click="scrollToTop">
        <img :src="'./assets/images/logo-sanyin.jpg'" alt="三隐导航" />
        <span v-if="!isCollapse" class="ws-logo-text">{{ t.brand }}</span>
      </div>
      <el-menu
        ref="sidebarMenuRef"
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        background-color="transparent"
        :text-color="menuTextColor"
        :active-text-color="menuActiveColor"
        class="ws-menu"
        @select="handleMenuSelect"
      >
        <el-menu-item index="__all__">
          <el-icon><Grid /></el-icon>
          <template #title>
            <div style="display: flex; align-items: center; justify-content: space-between; width: 100%">
              <span>{{ t.allBookmarks }}</span>
              <span style="display: inline-flex; align-items: center; gap: 6px; opacity: 0.9">
                <span
                  :title="t.expandAll"
                  style="display: inline-flex; padding: 2px; cursor: pointer"
                  @click.stop="setAllSidebarMenus(true)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 9l5-5 5 5" />
                    <path d="M7 15l5 5 5-5" />
                  </svg>
                </span>
                <span
                  :title="t.collapseAll"
                  style="display: inline-flex; padding: 2px; cursor: pointer"
                  @click.stop="setAllSidebarMenus(false)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 5l5 5 5-5" />
                    <path d="M7 19l5-5 5 5" />
                  </svg>
                </span>
              </span>
            </div>
          </template>
        </el-menu-item>

        <el-menu-item index="__recent__">
          <el-icon><Clock /></el-icon>
          <template #title>{{ t.recentTitle }}</template>
        </el-menu-item>

        <template v-for="l1 in menuGroups" :key="l1.id || l1.title">
          <el-sub-menu
            v-if="l1.children && l1.children.length"
            :index="l1.id || l1.title"
          >
            <template #title>
              <el-icon><component :is="mapIcon(l1.icon)" /></el-icon>
              <span>{{ l1.title }}</span>
            </template>

            <template v-for="l2 in l1.children" :key="l2.id">
              <el-sub-menu
                v-if="l2.children && l2.children.length"
                :index="l2.id"
              >
                <template #title>
                  <span>{{ l2.title }}</span>
                </template>
                <el-menu-item
                  v-for="l3 in l2.children"
                  :key="l3.id"
                  :index="l3.id"
                >
                  <span>{{ l3.title }}</span>
                  <el-tag
                    v-if="l3.badge"
                    size="small"
                    type="danger"
                    effect="dark"
                    style="margin-left: auto"
                  >
                    {{ l3.badge }}
                  </el-tag>
                </el-menu-item>
              </el-sub-menu>

              <el-menu-item v-else :index="l2.id">
                <span>{{ l2.title }}</span>
                <el-tag
                  v-if="l2.badge"
                  size="small"
                  type="danger"
                  effect="dark"
                  style="margin-left: auto"
                >
                  {{ l2.badge }}
                </el-tag>
              </el-menu-item>
            </template>
          </el-sub-menu>

          <el-menu-item v-else :index="l1.id">
            <el-icon><component :is="mapIcon(l1.icon)" /></el-icon>
            <template #title>{{ l1.title }}</template>
          </el-menu-item>
        </template>

        <el-menu-item index="__admin__">
          <el-icon><Setting /></el-icon>
          <template #title>{{ t.adminTitle }}</template>
        </el-menu-item>

        <el-menu-item index="__about__">
          <el-icon><InfoFilled /></el-icon>
          <template #title>{{ t.about }}</template>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <!-- 移动端抽屉菜单 -->
    <el-drawer
      v-model="mobileDrawer"
      direction="ltr"
      size="250px"
      :with-header="false"
      body-style="padding: 0; background-color: var(--ws-sidebar-bg);"
    >
      <div class="ws-logo-bar" @click="scrollToTop">
        <img :src="'./assets/images/logo-sanyin.jpg'" alt="三隐导航" />
        <span class="ws-logo-text">{{ t.brand }}</span>
      </div>
      <el-menu
        ref="mobileMenuRef"
        :default-active="activeMenu"
        background-color="transparent"
        :text-color="menuTextColor"
        :active-text-color="menuActiveColor"
        class="ws-menu"
        @select="handleMenuSelect"
      >
        <el-menu-item index="__all__">
          <el-icon><Grid /></el-icon>
          <template #title>
            <div style="display: flex; align-items: center; justify-content: space-between; width: 100%">
              <span>{{ t.allBookmarks }}</span>
              <span style="display: inline-flex; align-items: center; gap: 6px; opacity: 0.9">
                <span
                  :title="t.expandAll"
                  style="display: inline-flex; padding: 2px; cursor: pointer"
                  @click.stop="setAllSidebarMenus(true)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 9l5-5 5 5" />
                    <path d="M7 15l5 5 5-5" />
                  </svg>
                </span>
                <span
                  :title="t.collapseAll"
                  style="display: inline-flex; padding: 2px; cursor: pointer"
                  @click.stop="setAllSidebarMenus(false)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 5l5 5 5-5" />
                    <path d="M7 19l5-5 5 5" />
                  </svg>
                </span>
              </span>
            </div>
          </template>
        </el-menu-item>

        <el-menu-item index="__recent__">
          <el-icon><Clock /></el-icon>
          <template #title>{{ t.recentTitle }}</template>
        </el-menu-item>

        <template v-for="l1 in menuGroups" :key="'m-' + (l1.id || l1.title)">
          <el-sub-menu
            v-if="l1.children && l1.children.length"
            :index="l1.id || l1.title"
          >
            <template #title>
              <el-icon><component :is="mapIcon(l1.icon)" /></el-icon>
              <span>{{ l1.title }}</span>
            </template>

            <template v-for="l2 in l1.children" :key="'m-' + l2.id">
              <el-sub-menu
                v-if="l2.children && l2.children.length"
                :index="l2.id"
              >
                <template #title>
                  <span>{{ l2.title }}</span>
                </template>
                <el-menu-item
                  v-for="l3 in l2.children"
                  :key="'m-' + l3.id"
                  :index="l3.id"
                >
                  <span>{{ l3.title }}</span>
                </el-menu-item>
              </el-sub-menu>

              <el-menu-item v-else :index="l2.id">
                <span>{{ l2.title }}</span>
              </el-menu-item>
            </template>
          </el-sub-menu>

          <el-menu-item v-else :index="l1.id">
            <el-icon><component :is="mapIcon(l1.icon)" /></el-icon>
            <template #title>{{ l1.title }}</template>
          </el-menu-item>
        </template>

        <el-menu-item index="__admin__">
          <el-icon><Setting /></el-icon>
          <template #title>{{ t.adminTitle }}</template>
        </el-menu-item>

        <el-menu-item index="__about__">
          <el-icon><InfoFilled /></el-icon>
          <template #title>{{ t.about }}</template>
        </el-menu-item>
      </el-menu>
    </el-drawer>

    <!-- 主体内容区 -->
    <el-container direction="vertical" style="min-width: 0; height: 100vh; overflow: hidden">
      <el-header height="60px" class="ws-header">
        <div class="ws-header-left">
          <el-button
            circle
            text
            @click="isMobile ? (mobileDrawer = true) : (isCollapse = !isCollapse)"
            :title="t.toggleMenu"
          >
            <el-icon :size="18">
              <Expand v-if="!isMobile && isCollapse" />
              <Fold v-else />
            </el-icon>
          </el-button>

          <el-input
            ref="searchInputRef"
            v-model="searchQuery"
            :placeholder="t.searchPlaceholder"
            clearable
            class="ws-search-input"
            @keydown.esc="searchQuery = ''"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </div>

        <div class="ws-header-right">
          <el-dropdown @command="switchLang">
            <el-button text>
              <img
                :src="lang === 'cn' ? './assets/images/flags/flag-cn.png' : './assets/images/flags/flag-us.png'"
                alt=""
                style="width: 18px; margin-right: 6px; border-radius: 2px"
              />
              <span v-if="!isMobile">{{ lang === 'cn' ? '简体中文' : 'English' }}</span>
              <el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="cn" :disabled="lang === 'cn'">
                  简体中文
                </el-dropdown-item>
                <el-dropdown-item command="en" :disabled="lang === 'en'">
                  English
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button
            circle
            text
            @click="toggleDark"
            :title="t.toggleTheme"
          >
            <el-icon :size="18">
              <Sunny v-if="isDark" />
              <Moon v-else />
            </el-icon>
          </el-button>

          <el-button
            v-if="!isMobile"
            circle
            text
            tag="a"
            href="https://github.com/SanYin1024/sanyin-nav"
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
              <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>
            </svg>
          </el-button>
        </div>
      </el-header>

      <el-main class="ws-main">
        <!-- 系统管理中心 -->
        <SystemAdmin
          v-if="adminMode"
          :menu-groups="menuGroups"
          :sections="sections"
          :deleted-list="deletedList"
          :theme-color="themeColor"
          :sidebar-style="sidebarStyle"
          :is-dark="isDark"
          :theme-presets="THEME_PRESETS"
          :lang="lang"
          @close="adminMode = false"
          @update:data="handleDataUpdate"
          @export="exportJson"
          @reset="handleResetData"
          @restore-one="restoreSite"
          @restore-all="restoreAll"
          @change-theme-color="selectThemeColor"
          @change-sidebar-style="changeSidebarStyle"
          @change-dark="applyDarkSwitch"
          @reset-theme="resetThemeSettings"
        />

        <!-- 导航主页视图 -->
        <template v-else>
          <!-- 搜索状态栏 -->
        <div v-if="trimmedQuery" class="ws-search-banner">
          <span>
            <template v-if="matchedCount > 0">
              {{ t.matchPrefix }}<strong>{{ matchedCount }}</strong>{{ t.matchSuffix }}
            </template>
            <template v-else>
              {{ t.noResult }}
            </template>
          </span>
          <div class="ws-ext-links">
            <span>{{ t.extSearch }}</span>
            <el-button
              v-for="eng in extEngines"
              :key="eng.name"
              size="small"
              tag="a"
              :href="eng.url + encodeURIComponent(trimmedQuery)"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ eng.name }}
            </el-button>
          </div>
        </div>

        <!-- 最近访问独立视图 -->
        <section
          v-if="!trimmedQuery && selectedCategoryId === '__recent__'"
          class="ws-section"
        >
          <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px">
            <h4 class="ws-section-title" style="margin-bottom: 0">
              <el-icon><Clock /></el-icon>
              <span>{{ t.recentTitle }}</span>
              <el-tag size="small" type="info" round>{{ recentList.length }}</el-tag>
            </h4>
            <el-button
              v-if="recentList.length > 0"
              type="danger"
              link
              size="small"
              @click="clearRecent"
            >
              {{ t.clearRecent }}
            </el-button>
          </div>

          <el-empty
            v-if="recentList.length === 0"
            :description="t.recentEmpty"
            :image-size="72"
          />

          <el-row v-else :gutter="16">
            <el-col
              v-for="item in recentList"
              :key="'recent-' + item.url"
              :xs="24"
              :sm="12"
              :md="8"
              :lg="6"
            >
              <a
                class="ws-card-link"
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                :title="item.url"
                @click="recordRecent(item)"
              >
                <el-card shadow="hover" class="ws-site-card">
                  <img
                    v-if="!failedIcons[item.url] && getFaviconUrl(item)"
                    class="ws-site-logo"
                    :src="getFaviconUrl(item)"
                    :alt="item.name"
                    loading="lazy"
                    width="40"
                    height="40"
                    @error="onImgError(item.url)"
                  />
                  <div
                    v-else
                    class="ws-site-avatar"
                    :style="{ backgroundColor: avatarColor(item.name) }"
                  >
                    {{ avatarText(item.name) }}
                  </div>
                  <div class="ws-site-info">
                    <div class="ws-site-name">{{ item.name }}</div>
                    <div class="ws-site-desc">{{ item.desc }}</div>
                  </div>
                </el-card>
              </a>
            </el-col>
          </el-row>
        </section>

        <!-- 加载骨架屏 -->
        <el-skeleton v-else-if="loading" :rows="8" animated />

        <!-- 分类导航卡片 -->
        <template v-else>
          <section
            v-for="sec in filteredSections"
            :key="sec.id"
            :id="'sec-' + sec.id"
            class="ws-section"
          >
            <div class="ws-section-title">
              <el-breadcrumb separator="/">
                <el-breadcrumb-item
                  v-for="(seg, idx) in (sec.path && sec.path.length ? sec.path : [sec.title])"
                  :key="idx"
                >
                  {{ seg }}
                </el-breadcrumb-item>
              </el-breadcrumb>
              <el-tag size="small" type="info" round>{{ sec.items.length }}</el-tag>
            </div>

            <el-empty
              v-if="sec.items.length === 0"
              :description="t.emptyCategory"
              :image-size="64"
            />

            <el-row v-else :gutter="16">
              <el-col
                v-for="item in sec.items"
                :key="sec.id + '-' + item.name + '-' + item.url"
                :xs="24"
                :sm="12"
                :md="8"
                :lg="6"
              >
                <a
                  class="ws-card-link"
                  :href="item.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  :title="item.url"
                  @click="recordRecent(item)"
                >
                  <el-button
                    class="ws-card-delete"
                    type="danger"
                    circle
                    size="small"
                    plain
                    :title="t.deleteBtn"
                    @click.prevent.stop="confirmDelete(item)"
                  >
                    <el-icon><Delete /></el-icon>
                  </el-button>
                  <el-card shadow="hover" class="ws-site-card">
                    <img
                      v-if="!failedIcons[item.url] && getFaviconUrl(item)"
                      class="ws-site-logo"
                      :src="getFaviconUrl(item)"
                      :alt="item.name"
                      loading="lazy"
                      width="40"
                      height="40"
                      @error="onImgError(item.url)"
                    />
                    <div
                      v-else
                      class="ws-site-avatar"
                      :style="{ backgroundColor: avatarColor(item.name) }"
                    >
                      {{ avatarText(item.name) }}
                    </div>
                    <div class="ws-site-info">
                      <div class="ws-site-name">{{ item.name }}</div>
                      <div class="ws-site-desc">{{ item.desc }}</div>
                    </div>
                  </el-card>
                </a>
              </el-col>
            </el-row>
          </section>

          <el-empty
            v-if="trimmedQuery && filteredSections.length === 0"
            :description="t.noResult"
          />
        </template>
        </template>
      </el-main>

    </el-container>

    <!-- 关于本站弹窗 -->
    <el-dialog v-model="aboutVisible" :title="t.aboutTitle" width="520px">
      <p style="line-height: 1.7; margin-top: 0">
        {{ t.aboutDesc1 }}
      </p>
      <p style="line-height: 1.7">
        {{ t.aboutDesc2 }}
      </p>
      <template #footer>
        <el-button type="primary" @click="aboutVisible = false">{{ t.confirm }}</el-button>
      </template>
    </el-dialog>

    <el-backtop target=".ws-main" :right="28" :bottom="32" />
  </el-container>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import SystemAdmin from './components/SystemAdmin.vue'

const LANG_KEY = 'webstack_lang'
const THEME_KEY = 'webstack_theme'
const THEME_COLOR_KEY = 'webstack_theme_color'
const SIDEBAR_STYLE_KEY = 'webstack_sidebar_style'
const DELETED_KEY = 'webstack_deleted_urls'
const CUSTOM_DATA_PREFIX = 'webstack_custom_data_v3_'

const THEME_PRESETS = [
  { cn: 'Element 蓝', en: 'Element Blue', color: '#409EFF' },
  { cn: '成功绿', en: 'Success Green', color: '#67C23A' },
  { cn: '警戒橙', en: 'Warning Orange', color: '#E6A23C' },
  { cn: '危险红', en: 'Danger Red', color: '#F56C6C' },
  { cn: '极客紫', en: 'Geek Purple', color: '#7C4DFF' },
  { cn: '青碧色', en: 'Teal', color: '#00BFA5' },
  { cn: '靛青蓝', en: 'Indigo', color: '#3F51B5' },
  { cn: '经典灰', en: 'Classic Dark', color: '#545C64' }
]

const detectInitialLang = () => {
  try {
    const saved = localStorage.getItem(LANG_KEY)
    if (saved === 'cn' || saved === 'en') return saved
  } catch (e) {}
  const navLang = (navigator.language || 'zh').toLowerCase()
  return navLang.includes('zh') ? 'cn' : 'en'
}

const lang = ref(detectInitialLang())
const isCollapse = ref(false)
const isMobile = ref(window.innerWidth < 768)
const mobileDrawer = ref(false)
const activeMenu = ref('__all__')
const selectedCategoryId = ref('')
const sidebarMenuRef = ref(null)
const mobileMenuRef = ref(null)

const getAllSubMenuIndexes = () => {
  const ids = []
  for (const l1 of menuGroups.value) {
    if (l1.children && l1.children.length) {
      ids.push(l1.id || l1.title)
      for (const l2 of l1.children) {
        if (l2.children && l2.children.length) {
          ids.push(l2.id)
        }
      }
    }
  }
  return ids
}

const setAllSidebarMenus = (expand) => {
  const ids = getAllSubMenuIndexes()
  const menus = [sidebarMenuRef.value, mobileMenuRef.value].filter(Boolean)
  for (const menu of menus) {
    for (const id of (expand ? ids : [...ids].reverse())) {
      if (expand) menu.open(id)
      else menu.close(id)
    }
  }
}
const searchQuery = ref('')
const searchInputRef = ref(null)
const loading = ref(true)
const menuGroups = ref([])
const sections = ref([])
const recentList = ref([])
const aboutVisible = ref(false)
const adminMode = ref(false)

const loadSavedThemeColor = () => {
  try {
    return localStorage.getItem(THEME_COLOR_KEY) || '#409EFF'
  } catch (e) {
    return '#409EFF'
  }
}

const loadSavedSidebarStyle = () => {
  try {
    return localStorage.getItem(SIDEBAR_STYLE_KEY) || 'theme'
  } catch (e) {
    return 'theme'
  }
}

const themeColor = ref(loadSavedThemeColor())
const sidebarStyle = ref(loadSavedSidebarStyle())

const mixHex = (c1, c2, weight) => {
  const p = (hex) => {
    const h = hex.replace('#', '')
    return [
      parseInt(h.substring(0, 2), 16),
      parseInt(h.substring(2, 4), 16),
      parseInt(h.substring(4, 6), 16)
    ]
  }
  const [r1, g1, b1] = p(c1)
  const [r2, g2, b2] = p(c2)
  const r = Math.round(r1 * (1 - weight) + r2 * weight)
  const g = Math.round(g1 * (1 - weight) + g2 * weight)
  const b = Math.round(b1 * (1 - weight) + b2 * weight)
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')
}

const applyPrimaryColor = (color) => {
  if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return
  const root = document.documentElement.style
  root.setProperty('--el-color-primary', color)
  root.setProperty('--el-color-primary-dark-2', mixHex(color, '#000000', 0.2))
  for (const lvl of [3, 5, 7, 8, 9]) {
    root.setProperty(`--el-color-primary-light-${lvl}`, mixHex(color, '#ffffff', lvl / 10))
  }
}

const selectThemeColor = (color) => {
  if (!color) return
  themeColor.value = color
  applyPrimaryColor(color)
  try {
    localStorage.setItem(THEME_COLOR_KEY, color)
  } catch (e) {}
}

const saveSidebarStyle = (val) => {
  try {
    localStorage.setItem(SIDEBAR_STYLE_KEY, val)
  } catch (e) {}
}

const changeSidebarStyle = (val) => {
  sidebarStyle.value = val
  saveSidebarStyle(val)
}

const applyDarkSwitch = (val) => {
  isDark.value = val
  applyDarkClass(val)
  try {
    localStorage.setItem(THEME_KEY, val ? 'dark' : 'light')
  } catch (e) {}
}

const resetThemeSettings = () => {
  selectThemeColor('#409EFF')
  sidebarStyle.value = 'theme'
  saveSidebarStyle('theme')
}

const asideInlineStyle = computed(() => {
  if (sidebarStyle.value === 'light') return {}
  if (sidebarStyle.value === 'dark') {
    return { backgroundColor: isDark.value ? '#181c24' : '#2c2e2f' }
  }
  return {
    backgroundColor: isDark.value ? mixHex(themeColor.value, '#000000', 0.45) : themeColor.value
  }
})

const menuTextColor = computed(() => {
  if (sidebarStyle.value === 'light') {
    return isDark.value ? '#cbd5e1' : '#303133'
  }
  return '#f0f7ff'
})

const menuActiveColor = computed(() => {
  if (sidebarStyle.value === 'light') {
    return themeColor.value
  }
  return '#ffffff'
})

const loadDeletedUrls = () => {
  try {
    const raw = localStorage.getItem(DELETED_KEY)
    return raw ? JSON.parse(raw) : []
  } catch (e) {
    return []
  }
}

const deletedUrls = ref(loadDeletedUrls())

const initDark = () => {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark') return true
    if (saved === 'light') return false
  } catch (e) {}
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
}

const isDark = ref(initDark())

const applyDarkClass = (val) => {
  document.documentElement.classList.toggle('dark', val)
}

const toggleDark = () => {
  isDark.value = !isDark.value
  applyDarkClass(isDark.value)
  try {
    localStorage.setItem(THEME_KEY, isDark.value ? 'dark' : 'light')
  } catch (e) {}
}

const i18n = {
  cn: {
    brand: '三隐导航',
    allBookmarks: '全部书签',
    expandAll: '展开全部分类',
    collapseAll: '折叠全部分类',
    showAllBtn: '查看全部',
    emptyCategory: '该分类下暂无书签',
    about: '关于本站',
    aboutTitle: '关于三隐导航',
    aboutDesc1: '三隐导航是一个面向开发、AI 与效率工具的个人精选网址导航。',
    aboutDesc2: '基于 Vue 3 + Element Plus 构建，支持三级分类管理、实时搜索、Favicon 自动获取、暗黑模式与本地持久化。',
    confirm: '知道了',
    toggleMenu: '折叠/展开菜单',
    toggleTheme: '切换深色/浅色模式',
    searchPlaceholder: '搜索站内站点名称、描述或网址...',
    recentTitle: '最近访问',
    recentEmpty: '暂无最近访问记录，点击任意书签后会自动记录',
    clearRecent: '清空记录',
    matchPrefix: '找到 ',
    matchSuffix: ' 个匹配站点',
    noResult: '未找到匹配的站内站点，可尝试外部搜索：',
    extSearch: '外部搜索：',
    baidu: '百度',
    deleteBtn: '删除此书签',
    deleteConfirm: '确定要删除「{name}」吗？可在右上角回收站中恢复。',
    deleteTitle: '删除书签',
    confirmText: '删除',
    cancelText: '取消',
    deletedMsg: '已删除，可在右上角回收站恢复',
    trashTitle: '回收站 / 导出数据',
    trashHint: '删除记录保存在本地浏览器，可随时恢复或导出最新 JSON。',
    trashEmpty: '暂无已删除的书签',
    restoreBtn: '恢复',
    restoreAll: '全部恢复',
    restoredMsg: '已恢复该书签',
    exportJson: '导出 JSON',
    adminTitle: '系统管理',
    themePresets: 'Element Plus 常用配色',
    customColor: '自定义主题色',
    sidebarStyleTitle: '侧边栏风格',
    sidebarTheme: '跟随主题',
    sidebarDark: '经典深色',
    sidebarLight: '极简浅色',
    darkModeLabel: '暗黑模式',
    resetThemeBtn: '恢复默认配色'
  },
  en: {
    brand: 'Sanyin Nav',
    allBookmarks: 'All Bookmarks',
    expandAll: 'Expand All',
    collapseAll: 'Collapse All',
    showAllBtn: 'Show All',
    emptyCategory: 'No bookmarks in this category',
    about: 'About',
    aboutTitle: 'About Sanyin Nav',
    aboutDesc1: 'Sanyin Nav is a curated personal navigation hub for AI, development, and productivity tools.',
    aboutDesc2: 'Built with Vue 3 & Element Plus, featuring 3-level categories, instant search, favicons, and dark mode.',
    confirm: 'OK',
    toggleMenu: 'Toggle Menu',
    toggleTheme: 'Toggle Dark/Light Mode',
    searchPlaceholder: 'Search site name, description or URL...',
    recentTitle: 'Recently Visited',
    recentEmpty: 'No recently visited bookmarks yet',
    clearRecent: 'Clear',
    matchPrefix: 'Found ',
    matchSuffix: ' matching sites',
    noResult: 'No matching sites found. Try external search:',
    extSearch: 'External:',
    baidu: 'Baidu',
    deleteBtn: 'Delete bookmark',
    deleteConfirm: 'Delete "{name}"? You can restore it later from Trash.',
    deleteTitle: 'Delete Bookmark',
    confirmText: 'Delete',
    cancelText: 'Cancel',
    deletedMsg: 'Deleted. Restore anytime from Trash.',
    trashTitle: 'Trash & Export',
    trashHint: 'Deletions are saved locally. Restore items or export updated JSON.',
    trashEmpty: 'Trash is empty',
    restoreBtn: 'Restore',
    restoreAll: 'Restore All',
    restoredMsg: 'Bookmark restored',
    exportJson: 'Export JSON',
    adminTitle: 'System Admin',
    themePresets: 'Element Plus Themes',
    customColor: 'Custom Color',
    sidebarStyleTitle: 'Sidebar Style',
    sidebarTheme: 'Theme Color',
    sidebarDark: 'Classic Dark',
    sidebarLight: 'Minimal Light',
    darkModeLabel: 'Dark Mode',
    resetThemeBtn: 'Reset Default Theme'
  }
}

const t = computed(() => i18n[lang.value])

const extEngines = computed(() => [
  { name: 'Google', url: 'https://www.google.com/search?q=' },
  { name: t.value.baidu, url: 'https://www.baidu.com/s?wd=' },
  { name: 'GitHub', url: 'https://github.com/search?q=' }
])

const mapIcon = (iconStr = '') => {
  if (iconStr.includes('star')) return 'Star'
  if (iconStr.includes('doc')) return 'Document'
  if (iconStr.includes('lightbulb')) return 'Opportunity'
  if (iconStr.includes('thumbs-up')) return 'Collection'
  if (iconStr.includes('diamond')) return 'Suitcase'
  if (iconStr.includes('pencil')) return 'EditPen'
  if (iconStr.includes('user')) return 'User'
  return 'Compass'
}

const recentStorageKey = computed(() => `webstack_recent_${lang.value}`)

const loadRecent = () => {
  try {
    const raw = localStorage.getItem(recentStorageKey.value)
    recentList.value = raw ? JSON.parse(raw) : []
  } catch (e) {
    recentList.value = []
  }
}

const recordRecent = (item) => {
  const next = recentList.value.filter((x) => x.url !== item.url)
  next.unshift({
    name: item.name,
    url: item.url,
    logo: item.logo,
    desc: item.desc
  })
  recentList.value = next.slice(0, 8)
  try {
    localStorage.setItem(recentStorageKey.value, JSON.stringify(recentList.value))
  } catch (e) {}
}

const clearRecent = () => {
  recentList.value = []
  try {
    localStorage.removeItem(recentStorageKey.value)
  } catch (e) {}
}

const loadSiteData = async (forceRemote = false) => {
  loading.value = true
  try {
    const cacheKey = CUSTOM_DATA_PREFIX + lang.value
    if (!forceRemote) {
      try {
        const cached = localStorage.getItem(cacheKey)
        if (cached) {
          const parsed = JSON.parse(cached)
          if (parsed && Array.isArray(parsed.menu) && Array.isArray(parsed.sections)) {
            menuGroups.value = parsed.menu
            sections.value = parsed.sections
            if (menuGroups.value.length > 0 && !activeMenu.value) {
              activeMenu.value = menuGroups.value[0].id || ''
            }
            loadRecent()
            loading.value = false
            return
          }
        }
      } catch (e) {}
    }

    const res = await fetch(`./data/sites-${lang.value}.json`)
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    menuGroups.value = data.menu || []
    sections.value = data.sections || []
    if (menuGroups.value.length > 0 && !activeMenu.value) {
      activeMenu.value = menuGroups.value[0].id || ''
    }
    loadRecent()
  } catch (err) {
    ElMessage.error(`Failed to load data: ${err.message}`)
  } finally {
    loading.value = false
  }
}

const handleDataUpdate = ({ menu, sections: nextSections }) => {
  menuGroups.value = menu
  sections.value = nextSections
  try {
    localStorage.setItem(
      CUSTOM_DATA_PREFIX + lang.value,
      JSON.stringify({ menu, sections: nextSections })
    )
  } catch (e) {}
}

const handleResetData = () => {
  try {
    localStorage.removeItem(CUSTOM_DATA_PREFIX + lang.value)
    localStorage.removeItem(DELETED_KEY)
  } catch (e) {}
  deletedUrls.value = []
  loadSiteData(true)
}

const switchLang = (nextLang) => {
  if (nextLang === lang.value) return
  lang.value = nextLang
  try {
    localStorage.setItem(LANG_KEY, nextLang)
  } catch (e) {}
  document.title = nextLang === 'cn' ? '三隐导航' : 'Sanyin Nav'
  loadSiteData()
}

const trimmedQuery = computed(() => searchQuery.value.trim().toLowerCase())

const deletedSet = computed(() => new Set(deletedUrls.value))

const deletedList = computed(() => {
  const map = new Map()
  for (const sec of sections.value) {
    for (const item of sec.items) {
      if (deletedSet.value.has(item.url) && !map.has(item.url)) {
        map.set(item.url, item)
      }
    }
  }
  return Array.from(map.values())
})

const saveDeletedUrls = () => {
  try {
    localStorage.setItem(DELETED_KEY, JSON.stringify(deletedUrls.value))
  } catch (e) {}
}

const confirmDelete = (item) => {
  ElMessageBox.confirm(
    t.value.deleteConfirm.replace('{name}', item.name),
    t.value.deleteTitle,
    {
      confirmButtonText: t.value.confirmText,
      cancelButtonText: t.value.cancelText,
      type: 'warning'
    }
  )
    .then(() => {
      if (!deletedSet.value.has(item.url)) {
        deletedUrls.value = [...deletedUrls.value, item.url]
        saveDeletedUrls()
      }
      recentList.value = recentList.value.filter((x) => x.url !== item.url)
      try {
        localStorage.setItem(recentStorageKey.value, JSON.stringify(recentList.value))
      } catch (e) {}
      ElMessage.success(t.value.deletedMsg)
    })
    .catch(() => {})
}

const restoreSite = (url) => {
  deletedUrls.value = deletedUrls.value.filter((u) => u !== url)
  saveDeletedUrls()
  ElMessage.success(t.value.restoredMsg)
}

const restoreAll = () => {
  deletedUrls.value = []
  saveDeletedUrls()
}

const exportJson = () => {
  const cleanedSections = sections.value
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => !deletedSet.value.has(item.url))
    }))
    .filter((sec) => sec.items.length > 0)

  const payload = {
    menu: menuGroups.value,
    sections: cleanedSections
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `sites-${lang.value}.json`
  a.click()
  URL.revokeObjectURL(url)
}

const filteredSections = computed(() => {
  const q = trimmedQuery.value
  const selectedId = selectedCategoryId.value
  if (!q && selectedId === '__recent__') return []
  return sections.value
    .filter((sec) => q || !selectedId || sec.id === selectedId)
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => {
        if (deletedSet.value.has(item.url)) return false
        if (!q) return true
        return (
          (item.name || '').toLowerCase().includes(q) ||
          (item.desc || '').toLowerCase().includes(q) ||
          (item.url || '').toLowerCase().includes(q)
        )
      })
    }))
    .filter((sec) => (!q && selectedId ? true : sec.items.length > 0))
})

const matchedCount = computed(() =>
  filteredSections.value.reduce((sum, sec) => sum + sec.items.length, 0)
)

const handleMenuSelect = async (index) => {
  mobileDrawer.value = false
  if (index === '__about__') {
    aboutVisible.value = true
    return
  }
  if (index === '__admin__') {
    adminMode.value = true
    return
  }
  adminMode.value = false
  activeMenu.value = index
  selectedCategoryId.value = index === '__all__' ? '' : index
  if (searchQuery.value) {
    searchQuery.value = ''
  }
  await nextTick()
  const mainEl = document.querySelector('.ws-main')
  if (mainEl) {
    mainEl.scrollTop = 0
  }
}

const scrollToTop = () => {
  adminMode.value = false
  selectedCategoryId.value = ''
  activeMenu.value = '__all__'
  const mainEl = document.querySelector('.ws-main')
  if (mainEl) {
    mainEl.scrollTop = 0
  }
}

const failedIcons = ref({})

const getFaviconUrl = (item) => {
  if (item.logo) return './' + item.logo
  try {
    const u = new URL(item.url)
    return `${u.origin}/favicon.ico`
  } catch (e) {
    return ''
  }
}

const onImgError = (url) => {
  failedIcons.value[url] = true
}

const AVATAR_COLORS = [
  '#409EFF', '#67C23A', '#E6A23C', '#F56C6C',
  '#7C4DFF', '#00BFA5', '#FF7043', '#26A69A',
  '#5C6BC0', '#EC407A'
]

const avatarColor = (name = '') => {
  let hash = 0
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash)
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

const avatarText = (name = '') => {
  const s = name.trim()
  return s ? s.charAt(0).toUpperCase() : '#'
}

const handleResize = () => {
  isMobile.value = window.innerWidth < 768
}

const handleKeydown = (e) => {
  const tag = document.activeElement?.tagName
  if (
    (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') ||
    ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')
  ) {
    e.preventDefault()
    searchInputRef.value?.focus()
  }
}

onMounted(() => {
  applyDarkClass(isDark.value)
  applyPrimaryColor(themeColor.value)
  loadSiteData()
  window.addEventListener('resize', handleResize)
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  document.removeEventListener('keydown', handleKeydown)
})
</script>

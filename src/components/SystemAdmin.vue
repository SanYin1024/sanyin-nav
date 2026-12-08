<template>
  <div class="ws-manager">
    <el-tabs v-model="activeTab">
      <!-- Tab 1: 三级分类管理 -->
      <el-tab-pane :label="t.tabCategories" name="categories">
        <div style="display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 12px">
          <el-button type="primary" @click="openAddCategory(1, null)">
            <el-icon style="margin-right: 4px"><FolderAdd /></el-icon>
            {{ t.addL1 }}
          </el-button>
          <el-button type="success" @click="openAddSite">
            <el-icon style="margin-right: 4px"><Plus /></el-icon>
            {{ t.addSite }}
          </el-button>
          <el-upload
            :auto-upload="false"
            :show-file-list="false"
            accept=".json"
            :on-change="handleJsonImport"
          >
            <el-button>
              <el-icon style="margin-right: 4px"><Upload /></el-icon>
              {{ t.importJson }}
            </el-button>
          </el-upload>
          <el-button @click="$emit('export')">
            <el-icon style="margin-right: 4px"><Download /></el-icon>
            {{ t.exportShort }}
          </el-button>
          <el-button type="danger" plain @click="handleClearAll">
            <el-icon style="margin-right: 4px"><Delete /></el-icon>
            {{ t.clearAll }}
          </el-button>
        </div>
        <el-table
          ref="catTableRef"
          :data="categoryTree"
          row-key="id"
          default-expand-all
          border
          style="width: 100%"
        >
          <el-table-column prop="title" min-width="260">
            <template #header>
              <div style="display: inline-flex; align-items: center; gap: 8px">
                <span>{{ t.colCatName }}</span>
                <span
                  :title="lang === 'cn' ? '展开全部' : 'Expand All'"
                  style="display: inline-flex; cursor: pointer; color: var(--el-text-color-regular)"
                  @click="toggleTreeExpand(true)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 9l5-5 5 5" />
                    <path d="M7 15l5 5 5-5" />
                  </svg>
                </span>
                <span
                  :title="lang === 'cn' ? '折叠全部' : 'Collapse All'"
                  style="display: inline-flex; cursor: pointer; color: var(--el-text-color-regular)"
                  @click="toggleTreeExpand(false)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M7 5l5 5 5-5" />
                    <path d="M7 19l5-5 5 5" />
                  </svg>
                </span>
              </div>
            </template>
            <template #default="{ row }">
              <el-tag
                :type="row.level === 1 ? 'primary' : row.level === 2 ? 'success' : 'info'"
                size="small"
                style="margin-right: 8px"
              >
                {{ row.level === 1 ? t.l1Tag : row.level === 2 ? t.l2Tag : t.l3Tag }}
              </el-tag>
              <strong>{{ row.title }}</strong>
              <el-tag
                v-if="row.badge"
                size="small"
                type="danger"
                style="margin-left: 6px"
              >
                {{ row.badge }}
              </el-tag>
            </template>
          </el-table-column>

          <el-table-column prop="count" :label="t.colCount" width="100" align="center" />

          <el-table-column :label="t.colActions" width="260" align="center">
            <template #default="{ row }">
              <el-button
                v-if="row.level < 3"
                size="small"
                type="success"
                link
                @click="openAddCategory(row.level + 1, row)"
              >
                + {{ row.level === 1 ? t.addL2 : t.addL3 }}
              </el-button>
              <el-button size="small" type="primary" link @click="openEditCategory(row)">
                {{ t.edit }}
              </el-button>
              <el-button size="small" type="danger" link @click="deleteCategory(row)">
                {{ t.del }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Tab 2: 书签列表 -->
      <el-tab-pane :label="t.tabSites" name="sites">
        <div style="display: flex; gap: 12px; margin-bottom: 14px; flex-wrap: wrap">
          <el-cascader
            v-model="filterCatPath"
            :options="cascaderOptions"
            :props="{ checkStrictly: false, emitPath: false }"
            clearable
            :placeholder="t.filterByCat"
            style="width: 280px"
          />
          <el-input
            v-model="siteKeyword"
            clearable
            :placeholder="t.searchSite"
            style="width: 280px"
          />
        </div>

        <el-table :data="pagedSites" border stripe style="width: 100%">
          <el-table-column prop="name" :label="t.colSiteName" min-width="180" show-overflow-tooltip />
          <el-table-column prop="sectionPath" :label="t.colCatName" min-width="220" show-overflow-tooltip />
          <el-table-column prop="url" label="URL" min-width="220" show-overflow-tooltip>
            <template #default="{ row }">
              <a :href="row.url" target="_blank" rel="noopener noreferrer" style="color: var(--el-color-primary)">
                {{ row.url }}
              </a>
            </template>
          </el-table-column>
          <el-table-column :label="t.colActions" width="140" align="center">
            <template #default="{ row }">
              <el-button size="small" type="primary" link @click="openEditSite(row)">
                {{ t.edit }}
              </el-button>
              <el-button size="small" type="danger" link @click="deleteSiteItem(row)">
                {{ t.del }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div style="display: flex; justify-content: flex-end; margin-top: 14px">
          <el-pagination
            v-model:current-page="currentPage"
            :page-size="20"
            :total="filteredSites.length"
            layout="total, prev, pager, next"
            background
          />
        </div>
      </el-tab-pane>

      <!-- Tab 3: 回收站 -->
      <el-tab-pane name="trash">
        <template #label>
          <span>{{ t.tabTrash }}</span>
          <el-badge
            v-if="deletedList.length > 0"
            :value="deletedList.length"
            style="margin-left: 6px"
          />
        </template>

        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; flex-wrap: wrap; gap: 10px">
          <span style="font-size: 13px; color: var(--el-text-color-secondary)">
            {{ t.trashHint }}
          </span>
          <el-button
            v-if="deletedList.length > 0"
            size="small"
            type="warning"
            plain
            @click="$emit('restore-all')"
          >
            {{ t.restoreAll }}
          </el-button>
        </div>

        <el-empty v-if="deletedList.length === 0" :description="t.trashEmpty" :image-size="80" />

        <el-table v-else :data="deletedList" border stripe style="width: 100%">
          <el-table-column prop="name" :label="t.colSiteName" min-width="200" show-overflow-tooltip />
          <el-table-column prop="url" label="URL" min-width="280" show-overflow-tooltip>
            <template #default="{ row }">
              <a :href="row.url" target="_blank" rel="noopener noreferrer" style="color: var(--el-color-primary)">
                {{ row.url }}
              </a>
            </template>
          </el-table-column>
          <el-table-column :label="t.colActions" width="120" align="center">
            <template #default="{ row }">
              <el-button size="small" type="primary" link @click="$emit('restore-one', row.url)">
                {{ t.restoreBtn }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Tab 4: 外观与配色 -->
      <el-tab-pane :label="t.tabAppearance" name="appearance">
        <div style="max-width: 560px; padding: 8px 0">
          <div style="font-size: 14px; font-weight: 600; margin-bottom: 10px">
            {{ t.themePresets }}
          </div>
          <div class="ws-color-grid">
            <div
              v-for="preset in themePresets"
              :key="preset.color"
              class="ws-color-item"
              :class="{ active: themeColor.toLowerCase() === preset.color.toLowerCase() }"
              @click="$emit('change-theme-color', preset.color)"
            >
              <div class="ws-color-dot" :style="{ backgroundColor: preset.color }">
                <el-icon v-if="themeColor.toLowerCase() === preset.color.toLowerCase()">
                  <Check />
                </el-icon>
              </div>
              <span class="ws-color-name">{{ lang === 'cn' ? preset.cn : preset.en }}</span>
            </div>
          </div>

          <div style="display: flex; align-items: center; gap: 16px; margin-top: 20px">
            <span style="font-size: 14px; font-weight: 600">{{ t.customColor }}</span>
            <el-color-picker
              :model-value="themeColor"
              @change="(val) => val && $emit('change-theme-color', val)"
            />
          </div>

          <el-divider />

          <div style="font-size: 14px; font-weight: 600; margin-bottom: 12px">
            {{ t.sidebarStyleTitle }}
          </div>
          <el-radio-group
            :model-value="sidebarStyle"
            @change="(val) => $emit('change-sidebar-style', val)"
          >
            <el-radio-button value="theme">{{ t.sidebarTheme }}</el-radio-button>
            <el-radio-button value="dark">{{ t.sidebarDark }}</el-radio-button>
            <el-radio-button value="light">{{ t.sidebarLight }}</el-radio-button>
          </el-radio-group>

          <el-divider />

          <div style="display: flex; align-items: center; gap: 16px">
            <span style="font-size: 14px; font-weight: 600">{{ t.darkModeLabel }}</span>
            <el-switch
              :model-value="isDark"
              @change="(val) => $emit('change-dark', val)"
            />
          </div>

          <el-divider />

          <el-button @click="$emit('reset-theme')">
            {{ t.resetThemeBtn }}
          </el-button>
        </div>
      </el-tab-pane>

      <!-- Tab 5: AI 智能整理 (Agent) -->
      <el-tab-pane :label="t.tabAgent" name="agent">
        <el-collapse v-model="agentCfgOpen" style="margin-bottom: 18px">
          <el-collapse-item :title="t.agentApiTitle" name="cfg">
            <el-form :model="agentCfg" label-width="110px" style="max-width: 620px">
              <el-form-item label="API Base URL">
                <el-input
                  v-model="agentCfg.baseUrl"
                  placeholder="https://api.openai.com/v1"
                />
              </el-form-item>
              <el-form-item label="API Key">
                <el-input
                  v-model="agentCfg.apiKey"
                  type="password"
                  show-password
                  :placeholder="t.apiKeyPlaceholder"
                />
              </el-form-item>
              <el-form-item label="Model">
                <el-input
                  v-model="agentCfg.model"
                  placeholder="gpt-4o-mini / deepseek-chat"
                />
              </el-form-item>
              <el-form-item>
                <el-button type="primary" @click="saveAgentCfg">{{ t.saveCfg }}</el-button>
                <el-button :loading="testingApi" @click="handleTestApi">{{ t.testApi }}</el-button>
              </el-form-item>
            </el-form>
          </el-collapse-item>
        </el-collapse>

        <el-row :gutter="20">
          <!-- 左侧：粘贴链接智能归类 -->
          <el-col :xs="24" :lg="12" style="margin-bottom: 20px">
            <el-card shadow="never">
              <template #header>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <strong>{{ t.pasteLinksTitle }}</strong>
                  <el-tag size="small" :type="agentCfg.apiKey ? 'success' : 'info'">
                    {{ agentCfg.apiKey ? t.modeAi : t.modeLocal }}
                  </el-tag>
                </div>
              </template>
              <el-input
                v-model="pastedText"
                type="textarea"
                :rows="5"
                :placeholder="t.pastePlaceholder"
              />
              <div style="display: flex; gap: 10px; margin-top: 12px; flex-wrap: wrap; align-items: center">
                <el-button
                  type="primary"
                  :loading="classifyingNew"
                  @click="runClassifyNew"
                >
                  {{ t.runClassify }}
                </el-button>
                <el-upload
                  :auto-upload="false"
                  :show-file-list="false"
                  accept=".html,.htm"
                  :on-change="handleHtmlUpload"
                >
                  <el-button :loading="classifyingNew">
                    <el-icon style="margin-right: 4px"><Upload /></el-icon>
                    {{ t.uploadHtml }}
                  </el-button>
                </el-upload>
                <el-button
                  v-if="newLinkResults.length > 0"
                  type="success"
                  @click="commitNewLinks"
                >
                  {{ t.commitNew }} ({{ newLinkResults.length }})
                </el-button>
              </div>

              <div
                v-if="classifyProgress"
                style="margin-top: 10px; font-size: 12px; color: var(--el-color-primary)"
              >
                {{ classifyProgress }}
              </div>

              <el-table
                v-if="newLinkResults.length > 0"
                :data="newLinkResults"
                border
                size="small"
                max-height="360"
                style="margin-top: 14px"
              >
                <el-table-column :label="t.colSiteName" min-width="130">
                  <template #default="{ row }">
                    <el-input v-model="row.name" size="small" />
                  </template>
                </el-table-column>
                <el-table-column :label="t.colCatName" min-width="170">
                  <template #default="{ row }">
                    <el-cascader
                      v-model="row.sectionId"
                      :options="cascaderOptions"
                      :props="{ emitPath: false }"
                      size="small"
                      style="width: 100%"
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="reason" :label="t.reasonCol" width="100" show-overflow-tooltip />
                <el-table-column width="54" align="center">
                  <template #default="{ $index }">
                    <el-button
                      type="danger"
                      link
                      size="small"
                      @click="newLinkResults.splice($index, 1)"
                    >
                      {{ t.del }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-card>
          </el-col>

          <!-- 右侧：存量书签自动整理 -->
          <el-col :xs="24" :lg="12">
            <el-card shadow="never">
              <template #header>
                <strong>{{ t.organizeTitle }}</strong>
              </template>
              <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center">
                <el-cascader
                  v-model="organizeSourceId"
                  :options="cascaderOptions"
                  :props="{ emitPath: false }"
                  :placeholder="t.selectSourceCat"
                  style="width: 240px"
                />
                <el-button
                  type="primary"
                  :loading="organizing"
                  @click="runOrganize"
                >
                  {{ t.scanOrganize }}
                </el-button>
                <el-button
                  v-if="organizeSuggestions.length > 0"
                  type="success"
                  @click="commitOrganize"
                >
                  {{ t.applyMoves }}
                </el-button>
              </div>

              <el-table
                v-if="organizeSuggestions.length > 0"
                :data="organizeSuggestions"
                border
                size="small"
                max-height="320"
                style="margin-top: 14px"
              >
                <el-table-column width="42" align="center">
                  <template #default="{ row }">
                    <el-checkbox v-model="row.selected" />
                  </template>
                </el-table-column>
                <el-table-column prop="name" :label="t.colSiteName" min-width="120" show-overflow-tooltip />
                <el-table-column :label="t.targetCatCol" min-width="170">
                  <template #default="{ row }">
                    <el-cascader
                      v-model="row.suggestedSectionId"
                      :options="cascaderOptions"
                      :props="{ emitPath: false }"
                      size="small"
                      style="width: 100%"
                    />
                  </template>
                </el-table-column>
                <el-table-column prop="reason" :label="t.reasonCol" width="110" show-overflow-tooltip />
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>

      <!-- Tab 6: 去重与失效扫描 -->
      <el-tab-pane :label="t.tabHealth" name="health">
        <el-row :gutter="20">
          <!-- 全站去重 -->
          <el-col :xs="24" :lg="12" style="margin-bottom: 20px">
            <el-card shadow="never">
              <template #header>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <strong>{{ t.dupTitle }}</strong>
                  <el-tag size="small" type="info">{{ t.dupRuleTag }}</el-tag>
                </div>
              </template>

              <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center">
                <el-button type="primary" @click="runFindDuplicates">
                  {{ t.scanDupBtn }}
                </el-button>
                <el-button
                  v-if="duplicateList.length > 0"
                  type="danger"
                  @click="removeSelectedDuplicates"
                >
                  {{ t.cleanDupBtn }} ({{ duplicateList.filter((d) => d.selected).length }})
                </el-button>
              </div>

              <el-alert
                v-if="dupScanned && duplicateList.length === 0"
                :title="t.noDupMsg"
                type="success"
                show-icon
                :closable="false"
                style="margin-top: 14px"
              />

              <el-table
                v-if="duplicateList.length > 0"
                :data="duplicateList"
                border
                size="small"
                max-height="360"
                style="margin-top: 14px"
              >
                <el-table-column width="42" align="center">
                  <template #default="{ row }">
                    <el-checkbox v-model="row.selected" />
                  </template>
                </el-table-column>
                <el-table-column prop="name" :label="t.colSiteName" min-width="120" show-overflow-tooltip />
                <el-table-column prop="sectionPath" :label="t.dupLoc" min-width="140" show-overflow-tooltip />
                <el-table-column prop="keepSectionPath" :label="t.keepLoc" min-width="140" show-overflow-tooltip />
              </el-table>
            </el-card>
          </el-col>

          <!-- 全站失效扫描 -->
          <el-col :xs="24" :lg="12">
            <el-card shadow="never">
              <template #header>
                <div style="display: flex; align-items: center; justify-content: space-between">
                  <strong>{{ t.brokenTitle }}</strong>
                  <el-tag size="small" type="warning">{{ t.brokenHintTag }}</el-tag>
                </div>
              </template>

              <div style="display: flex; gap: 10px; flex-wrap: wrap; align-items: center">
                <el-button
                  type="primary"
                  :loading="scanningBroken"
                  @click="runBrokenScan"
                >
                  {{ t.startBrokenScan }}
                </el-button>
                <el-button
                  v-if="scanningBroken"
                  type="warning"
                  plain
                  @click="stopBrokenScan"
                >
                  {{ t.stopScan }}
                </el-button>
                <el-button
                  v-if="brokenList.length > 0"
                  type="danger"
                  @click="removeSelectedBroken"
                >
                  {{ t.cleanBrokenBtn }} ({{ brokenList.filter((b) => b.selected).length }})
                </el-button>
              </div>

              <div v-if="scanProgress.total > 0" style="margin-top: 14px">
                <el-progress
                  :percentage="Math.round((scanProgress.done / scanProgress.total) * 100)"
                  :status="scanningBroken ? '' : 'success'"
                />
                <div style="font-size: 12px; color: var(--el-text-color-secondary); margin-top: 4px">
                  {{ t.scannedText }} {{ scanProgress.done }} / {{ scanProgress.total }}，{{ t.foundBrokenText }} {{ brokenList.length }}
                </div>
              </div>

              <el-table
                v-if="brokenList.length > 0"
                :data="brokenList"
                border
                size="small"
                max-height="320"
                style="margin-top: 14px"
              >
                <el-table-column width="42" align="center">
                  <template #default="{ row }">
                    <el-checkbox v-model="row.selected" />
                  </template>
                </el-table-column>
                <el-table-column prop="name" :label="t.colSiteName" min-width="110" show-overflow-tooltip />
                <el-table-column label="URL" min-width="140" show-overflow-tooltip>
                  <template #default="{ row }">
                    <a :href="row.url" target="_blank" rel="noopener noreferrer" style="color: var(--el-color-primary)">
                      {{ row.url }}
                    </a>
                  </template>
                </el-table-column>
                <el-table-column prop="reason" :label="t.reasonCol" width="110" show-overflow-tooltip />
              </el-table>
            </el-card>
          </el-col>
        </el-row>
      </el-tab-pane>
    </el-tabs>

    <!-- 新增/编辑分类弹窗 -->
    <el-dialog
      v-model="catDialogVisible"
      :title="catForm.isEdit ? t.editCategory : t.addCategory"
      width="460px"
    >
      <el-form :model="catForm" label-width="100px">
        <el-form-item v-if="!catForm.isEdit && catForm.parentTitle" :label="t.parentLabel">
          <el-input :model-value="catForm.parentTitle" disabled />
        </el-form-item>
        <el-form-item :label="t.colCatName" required>
          <el-input v-model="catForm.title" :placeholder="t.catNamePlaceholder" />
        </el-form-item>
        <el-form-item v-if="catForm.level === 1" :label="t.iconLabel">
          <el-select v-model="catForm.icon" style="width: 100%">
            <el-option label="Star" value="linecons-star" />
            <el-option label="Lightbulb" value="linecons-lightbulb" />
            <el-option label="Diamond" value="linecons-diamond" />
            <el-option label="Thumbs Up" value="linecons-thumbs-up" />
            <el-option label="Pencil" value="linecons-pencil" />
            <el-option label="Globe" value="linecons-globe" />
            <el-option label="Document" value="linecons-doc" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="catForm.level === 3" :label="t.badgeLabel">
          <el-input v-model="catForm.badge" :placeholder="t.badgePlaceholder" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="catDialogVisible = false">{{ t.cancel }}</el-button>
        <el-button type="primary" @click="saveCategory">{{ t.save }}</el-button>
      </template>
    </el-dialog>

    <!-- 新增/编辑书签弹窗 -->
    <el-dialog
      v-model="siteDialogVisible"
      :title="siteForm.isEdit ? t.editSite : t.addSite"
      width="500px"
    >
      <el-form :model="siteForm" label-width="90px">
        <el-form-item :label="t.colSiteName" required>
          <el-input v-model="siteForm.name" />
        </el-form-item>
        <el-form-item label="URL" required>
          <el-input v-model="siteForm.url" placeholder="https://..." />
        </el-form-item>
        <el-form-item :label="t.colCatName" required>
          <el-cascader
            v-model="siteForm.sectionId"
            :options="cascaderOptions"
            :props="{ emitPath: false }"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item :label="t.descLabel">
          <el-input v-model="siteForm.desc" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="siteDialogVisible = false">{{ t.cancel }}</el-button>
        <el-button type="primary" @click="saveSite">{{ t.save }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  loadAgentConfig,
  saveAgentConfig,
  parsePastedLinks,
  parseBookmarkHtml,
  testAgentConnection,
  classifyNewLinks,
  organizeExistingBookmarks
} from '../utils/bookmarkAgent'
import { findDuplicateBookmarks, scanBrokenLinks } from '../utils/siteHealth'

const props = defineProps({
  menuGroups: { type: Array, required: true },
  sections: { type: Array, required: true },
  deletedList: { type: Array, default: () => [] },
  themeColor: { type: String, default: '#409EFF' },
  sidebarStyle: { type: String, default: 'theme' },
  isDark: { type: Boolean, default: false },
  themePresets: { type: Array, default: () => [] },
  lang: { type: String, default: 'cn' }
})

const emit = defineEmits([
  'close',
  'update:data',
  'export',
  'reset',
  'restore-one',
  'restore-all',
  'change-theme-color',
  'change-sidebar-style',
  'change-dark',
  'reset-theme'
])

const activeTab = ref('categories')
const catTableRef = ref(null)

const toggleTreeExpand = (expand) => {
  const table = catTableRef.value
  if (!table) return
  const walk = (rows) => {
    for (const r of rows) {
      if (r.children && r.children.length > 0) {
        table.toggleRowExpansion(r, expand)
        walk(r.children)
      }
    }
  }
  walk(categoryTree.value)
}
const filterCatPath = ref('')
const siteKeyword = ref('')
const currentPage = ref(1)

watch([filterCatPath, siteKeyword], () => {
  currentPage.value = 1
})

const i18n = {
  cn: {
    backToNav: '返回导航',
    pageTitle: '系统管理',
    addL1: '新增一级分类',
    addL2: '二级',
    addL3: '三级',
    addCategory: '新增分类',
    editCategory: '编辑分类',
    addSite: '新增书签',
    editSite: '编辑书签',
    exportJson: '导出 JSON',
    importJson: '导入',
    exportShort: '导出',
    clearAll: '清空',
    clearConfirm: '确定清空当前所有分类和书签吗？建议先导出备份。',
    resetDefault: '恢复默认数据',
    tabCategories: '分类管理',
    tabSites: '书签管理',
    tabTrash: '回收站',
    tabAppearance: '外观与配色',
    colCatName: '分类名称',
    colCount: '书签数',
    colActions: '操作',
    colSiteName: '站点名称',
    l1Tag: '一级',
    l2Tag: '二级',
    l3Tag: '三级',
    edit: '编辑',
    del: '删除',
    filterByCat: '按三级分类筛选',
    searchSite: '搜索名称或网址...',
    parentLabel: '所属父级',
    iconLabel: '菜单图标',
    badgeLabel: '角标文本',
    badgePlaceholder: '可选，如 Hot / New',
    catNamePlaceholder: '输入分类名称',
    descLabel: '简介描述',
    cancel: '取消',
    save: '保存',
    nameRequired: '请填写分类名称',
    siteRequired: '请填写站点名称、URL 和所属三级分类',
    delCatConfirm: '确定删除「{name}」及其包含的子分类和 {count} 个书签吗？',
    resetConfirm: '确定清除所有本地增删改记录，恢复为初始三级分类数据吗？',
    trashHint: '在导航页删除的书签会暂存于此，可随时恢复。',
    trashEmpty: '回收站为空',
    restoreBtn: '恢复',
    restoreAll: '全部恢复',
    themePresets: 'Element Plus 常用配色',
    customColor: '自定义主题色',
    sidebarStyleTitle: '侧边栏风格',
    sidebarTheme: '跟随主题',
    sidebarDark: '经典深色',
    sidebarLight: '极简浅色',
    darkModeLabel: '暗黑模式',
    resetThemeBtn: '恢复默认配色',
    tabAgent: 'AI 整理 (Agent)',
    agentApiTitle: 'API 配置（支持 OpenAI / DeepSeek / 硅基流动等兼容接口，留空则使用本地规则）',
    apiKeyPlaceholder: 'sk-...（仅保存在本地浏览器）',
    saveCfg: '保存配置',
    testApi: '测试连通性',
    pasteLinksTitle: '粘贴链接 / 上传书签 HTML',
    modeAi: 'AI 模型驱动',
    modeLocal: '本地规则模式',
    pastePlaceholder: '粘贴一个或多个网址（每行一条），或直接点击下方“上传书签 HTML”：',
    runClassify: '智能识别并归类',
    uploadHtml: '上传书签 HTML',
    commitNew: '确认加入导航',
    reasonCol: '理由',
    organizeTitle: '存量书签自动整理',
    selectSourceCat: '选择要整理的分类',
    scanOrganize: '扫描并生成迁移建议',
    applyMoves: '应用选中迁移',
    targetCatCol: '建议目标分类',
    tabHealth: '去重与失效扫描',
    dupTitle: '全站书签去重',
    dupRuleTag: '按规范化 URL 匹配',
    scanDupBtn: '扫描重复书签',
    cleanDupBtn: '删除选中重复项',
    noDupMsg: '全站暂未发现重复 URL 书签',
    dupLoc: '重复项位置',
    keepLoc: '保留项位置',
    brokenTitle: '全站失效链接扫描',
    brokenHintTag: '浏览器并发探测',
    startBrokenScan: '开始全站扫描',
    stopScan: '停止扫描',
    cleanBrokenBtn: '删除选中异常项',
    scannedText: '已扫描',
    foundBrokenText: '检出异常'
  },
  en: {
    backToNav: 'Back',
    pageTitle: 'System Management',
    addL1: 'Add Level-1',
    addL2: 'L2',
    addL3: 'L3',
    addCategory: 'Add Category',
    editCategory: 'Edit Category',
    addSite: 'Add Bookmark',
    editSite: 'Edit Bookmark',
    exportJson: 'Export JSON',
    importJson: 'Import',
    exportShort: 'Export',
    clearAll: 'Clear',
    clearConfirm: 'Clear all categories and bookmarks? Export a backup first if needed.',
    resetDefault: 'Reset Default',
    tabCategories: 'Categories',
    tabSites: 'Bookmarks',
    tabTrash: 'Trash',
    tabAppearance: 'Appearance & Theme',
    colCatName: 'Category',
    colCount: 'Count',
    colActions: 'Actions',
    colSiteName: 'Site Name',
    l1Tag: 'L1',
    l2Tag: 'L2',
    l3Tag: 'L3',
    edit: 'Edit',
    del: 'Delete',
    filterByCat: 'Filter by category',
    searchSite: 'Search name or URL...',
    parentLabel: 'Parent',
    iconLabel: 'Menu Icon',
    badgeLabel: 'Badge',
    badgePlaceholder: 'Optional, e.g. Hot',
    catNamePlaceholder: 'Enter category name',
    descLabel: 'Description',
    cancel: 'Cancel',
    save: 'Save',
    nameRequired: 'Category name is required',
    siteRequired: 'Name, URL and category are required',
    delCatConfirm: 'Delete "{name}" and its {count} bookmarks?',
    resetConfirm: 'Reset all local changes back to default data?',
    trashHint: 'Deleted bookmarks are stored here and can be restored anytime.',
    trashEmpty: 'Trash is empty',
    restoreBtn: 'Restore',
    restoreAll: 'Restore All',
    themePresets: 'Element Plus Themes',
    customColor: 'Custom Color',
    sidebarStyleTitle: 'Sidebar Style',
    sidebarTheme: 'Theme Color',
    sidebarDark: 'Classic Dark',
    sidebarLight: 'Minimal Light',
    darkModeLabel: 'Dark Mode',
    resetThemeBtn: 'Reset Default Theme',
    tabAgent: 'AI Agent',
    agentApiTitle: 'API Settings (OpenAI-compatible; uses local rules when empty)',
    apiKeyPlaceholder: 'sk-... (stored locally in browser)',
    saveCfg: 'Save Config',
    testApi: 'Test Connection',
    pasteLinksTitle: 'Paste URLs / Upload Bookmark HTML',
    modeAi: 'AI Model',
    modeLocal: 'Local Rules',
    pastePlaceholder: 'Paste one or more URLs (one per line), or click Upload Bookmark HTML below:',
    runClassify: 'Auto-Classify',
    uploadHtml: 'Upload HTML',
    commitNew: 'Add All to Nav',
    reasonCol: 'Reason',
    organizeTitle: 'Re-organize Existing Bookmarks',
    selectSourceCat: 'Select source category',
    scanOrganize: 'Scan & Suggest',
    applyMoves: 'Apply Selected',
    targetCatCol: 'Suggested Category',
    tabHealth: 'Dedupe & Health',
    dupTitle: 'Bookmark Deduplication',
    dupRuleTag: 'Normalized URL',
    scanDupBtn: 'Scan Duplicates',
    cleanDupBtn: 'Remove Selected',
    noDupMsg: 'No duplicate URLs found',
    dupLoc: 'Duplicate In',
    keepLoc: 'Kept In',
    brokenTitle: 'Broken Link Scanner',
    brokenHintTag: 'Concurrent Probe',
    startBrokenScan: 'Start Full Scan',
    stopScan: 'Stop',
    cleanBrokenBtn: 'Remove Selected',
    scannedText: 'Scanned',
    foundBrokenText: 'Issues'
  }
}

const t = computed(() => i18n[props.lang] || i18n.cn)

const sectionMap = computed(() => {
  const m = new Map()
  for (const s of props.sections) {
    m.set(s.id, s)
  }
  return m
})

const categoryTree = computed(() => {
  const buildNode = (node, level, parentId = null) => {
    const children = (node.children || []).map((ch) => buildNode(ch, level + 1, node.id))
    let count = 0
    if (children.length > 0) {
      count = children.reduce((sum, c) => sum + c.count, 0)
    } else {
      const sec = sectionMap.value.get(node.id)
      count = sec ? sec.items.length : 0
    }
    return {
      id: node.id,
      title: node.title,
      badge: node.badge || '',
      icon: node.icon || '',
      level,
      parentId,
      count,
      children
    }
  }
  return props.menuGroups.map((g) => buildNode(g, 1, null))
})

const cascaderOptions = computed(() => {
  const mapOpt = (node) => {
    const opt = { value: node.id, label: node.title }
    if (node.children && node.children.length > 0) {
      opt.children = node.children.map(mapOpt)
    }
    return opt
  }
  return props.menuGroups.map(mapOpt)
})

const leafCategoryIds = computed(() => {
  const ids = []
  const walk = (nodes) => {
    for (const n of nodes) {
      if (n.children && n.children.length > 0) walk(n.children)
      else ids.push(n.id)
    }
  }
  walk(props.menuGroups)
  return ids
})

const allSites = computed(() => {
  const list = []
  for (const sec of props.sections) {
    const pathStr = sec.path && sec.path.length ? sec.path.join(' / ') : sec.title
    for (const item of sec.items) {
      list.push({
        ...item,
        sectionId: sec.id,
        sectionPath: pathStr
      })
    }
  }
  return list
})

const filteredSites = computed(() => {
  const kw = siteKeyword.value.trim().toLowerCase()
  return allSites.value.filter((s) => {
    if (filterCatPath.value && s.sectionId !== filterCatPath.value) return false
    if (!kw) return true
    return (
      (s.name || '').toLowerCase().includes(kw) ||
      (s.url || '').toLowerCase().includes(kw) ||
      (s.desc || '').toLowerCase().includes(kw)
    )
  })
})

const pagedSites = computed(() => {
  const start = (currentPage.value - 1) * 20
  return filteredSites.value.slice(start, start + 20)
})

const cloneData = () => ({
  menu: JSON.parse(JSON.stringify(props.menuGroups)),
  sections: JSON.parse(JSON.stringify(props.sections))
})

const syncSectionPaths = (menu, sections) => {
  const pathMap = new Map()
  const walk = (nodes, trail) => {
    for (const n of nodes) {
      const nextTrail = [...trail, n.title]
      if (n.children && n.children.length > 0) {
        walk(n.children, nextTrail)
      } else {
        pathMap.set(n.id, nextTrail)
      }
    }
  }
  walk(menu, [])
  for (const sec of sections) {
    if (pathMap.has(sec.id)) {
      const p = pathMap.get(sec.id)
      sec.path = p
      sec.title = p[p.length - 1]
    }
  }
}

const catDialogVisible = ref(false)
const catForm = ref({
  isEdit: false,
  level: 1,
  id: '',
  parentId: null,
  parentTitle: '',
  title: '',
  icon: 'linecons-star',
  badge: ''
})

const openAddCategory = (level, parentRow) => {
  catForm.value = {
    isEdit: false,
    level,
    id: '',
    parentId: parentRow ? parentRow.id : null,
    parentTitle: parentRow ? parentRow.title : '',
    title: '',
    icon: 'linecons-star',
    badge: ''
  }
  catDialogVisible.value = true
}

const openEditCategory = (row) => {
  catForm.value = {
    isEdit: true,
    level: row.level,
    id: row.id,
    parentId: row.parentId,
    parentTitle: '',
    title: row.title,
    icon: row.icon || 'linecons-star',
    badge: row.badge || ''
  }
  catDialogVisible.value = true
}

const findNode = (nodes, id) => {
  for (const n of nodes) {
    if (n.id === id) return n
    if (n.children && n.children.length > 0) {
      const found = findNode(n.children, id)
      if (found) return found
    }
  }
  return null
}

const saveCategory = () => {
  const title = catForm.value.title.trim()
  if (!title) {
    ElMessage.warning(t.value.nameRequired)
    return
  }

  const { menu, sections } = cloneData()

  if (catForm.value.isEdit) {
    const node = findNode(menu, catForm.value.id)
    if (node) {
      node.title = title
      if (catForm.value.level === 1) node.icon = catForm.value.icon
      if (catForm.value.level === 3) node.badge = catForm.value.badge.trim()
    }
  } else {
    const newId = `cat-${catForm.value.level}-${Date.now()}`
    if (catForm.value.level === 1) {
      menu.push({ id: newId, title, icon: catForm.value.icon, children: [] })
      sections.push({ id: newId, title, path: [title], items: [] })
    } else {
      const parent = findNode(menu, catForm.value.parentId)
      if (parent) {
        if (!parent.children) parent.children = []
        if (catForm.value.level === 2) {
          parent.children.push({ id: newId, title, children: [] })
          sections.push({ id: newId, title, path: [parent.title, title], items: [] })
        } else {
          parent.children.push({ id: newId, title, badge: catForm.value.badge.trim() })
          sections.push({ id: newId, title, path: [title], items: [] })
        }
      }
    }
  }

  syncSectionPaths(menu, sections)
  emit('update:data', { menu, sections })
  catDialogVisible.value = false
  ElMessage.success(t.value.save)
}

const collectLeafIds = (row) => {
  if (!row.children || row.children.length === 0) return [row.id]
  return row.children.flatMap(collectLeafIds)
}

const removeNodeById = (nodes, id) => {
  return nodes
    .filter((n) => n.id !== id)
    .map((n) => (n.children ? { ...n, children: removeNodeById(n.children, id) } : n))
}

const deleteCategory = (row) => {
  ElMessageBox.confirm(
    t.value.delCatConfirm.replace('{name}', row.title).replace('{count}', row.count),
    t.value.del,
    { type: 'warning' }
  )
    .then(() => {
      let { menu, sections } = cloneData()
      const leafSet = new Set(collectLeafIds(row))
      menu = removeNodeById(menu, row.id)
      sections = sections.filter((s) => !leafSet.has(s.id))
      emit('update:data', { menu, sections })
    })
    .catch(() => {})
}

const siteDialogVisible = ref(false)
const siteForm = ref({
  isEdit: false,
  origUrl: '',
  origSectionId: '',
  name: '',
  url: '',
  sectionId: '',
  desc: ''
})

const openAddSite = () => {
  siteForm.value = {
    isEdit: false,
    origUrl: '',
    origSectionId: '',
    name: '',
    url: '',
    sectionId: leafCategoryIds.value[0] || '',
    desc: ''
  }
  siteDialogVisible.value = true
}

const openEditSite = (row) => {
  siteForm.value = {
    isEdit: true,
    origUrl: row.url,
    origSectionId: row.sectionId,
    name: row.name,
    url: row.url,
    sectionId: row.sectionId,
    desc: row.desc || ''
  }
  siteDialogVisible.value = true
}

const saveSite = () => {
  const name = siteForm.value.name.trim()
  const url = siteForm.value.url.trim()
  const sectionId = siteForm.value.sectionId
  if (!name || !url || !sectionId) {
    ElMessage.warning(t.value.siteRequired)
    return
  }

  const { menu, sections } = cloneData()
  let desc = siteForm.value.desc.trim()
  if (!desc) {
    try {
      desc = new URL(url).hostname
    } catch (e) {
      desc = ''
    }
  }

  if (siteForm.value.isEdit) {
    const oldSec = sections.find((s) => s.id === siteForm.value.origSectionId)
    let existingLogo = ''
    if (oldSec) {
      const oldItem = oldSec.items.find((i) => i.url === siteForm.value.origUrl)
      if (oldItem) existingLogo = oldItem.logo || ''
      oldSec.items = oldSec.items.filter((i) => i.url !== siteForm.value.origUrl)
    }
    const targetSec = sections.find((s) => s.id === sectionId)
    if (targetSec) {
      targetSec.items.unshift({ name, url, logo: existingLogo, desc })
    }
  } else {
    const targetSec = sections.find((s) => s.id === sectionId)
    if (targetSec) {
      targetSec.items.unshift({ name, url, logo: '', desc })
    }
  }

  emit('update:data', { menu, sections })
  siteDialogVisible.value = false
  ElMessage.success(t.value.save)
}

const deleteSiteItem = (row) => {
  const { menu, sections } = cloneData()
  const sec = sections.find((s) => s.id === row.sectionId)
  if (sec) {
    sec.items = sec.items.filter((i) => i.url !== row.url)
  }
  emit('update:data', { menu, sections })
}

const handleReset = () => {
  ElMessageBox.confirm(t.value.resetConfirm, t.value.resetDefault, { type: 'warning' })
    .then(() => {
      emit('reset')
    })
    .catch(() => {})
}

const handleClearAll = () => {
  ElMessageBox.confirm(t.value.clearConfirm, t.value.clearAll, { type: 'warning' })
    .then(() => {
      emit('update:data', { menu: [], sections: [] })
      ElMessage.success(props.lang === 'cn' ? '已清空' : 'Cleared')
    })
    .catch(() => {})
}

const handleJsonImport = async (uploadFile) => {
  const rawFile = uploadFile?.raw
  if (!rawFile) return
  try {
    const parsed = JSON.parse(await rawFile.text())
    if (!parsed || !Array.isArray(parsed.menu) || !Array.isArray(parsed.sections)) {
      throw new Error('JSON 须包含 menu 和 sections 数组')
    }
    emit('update:data', { menu: parsed.menu, sections: parsed.sections })
    ElMessage.success(props.lang === 'cn' ? '导入成功' : 'Imported')
  } catch (err) {
    ElMessage.error((props.lang === 'cn' ? '导入失败: ' : 'Import failed: ') + err.message)
  }
}

// --- 轻量 Agent 逻辑 ---
const agentCfg = ref(loadAgentConfig())
const agentCfgOpen = ref(agentCfg.value.apiKey ? [] : ['cfg'])
const testingApi = ref(false)
const pastedText = ref('')
const classifyingNew = ref(false)
const classifyProgress = ref('')
const newLinkResults = ref([])
const organizeSourceId = ref('other-misc')
const organizing = ref(false)
const organizeSuggestions = ref([])

const leafCategoriesForAgent = computed(() => {
  return props.sections.map((s) => ({
    id: s.id,
    path: s.path && s.path.length ? s.path.join(' / ') : s.title
  }))
})

const saveAgentCfg = () => {
  saveAgentConfig(agentCfg.value)
  ElMessage.success(t.value.save)
}

const handleTestApi = async () => {
  testingApi.value = true
  try {
    saveAgentConfig(agentCfg.value)
    const reply = await testAgentConnection(agentCfg.value)
    ElMessage.success(`连接成功：${reply}`)
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    testingApi.value = false
  }
}

const classifyBatchItems = async (items) => {
  classifyingNew.value = true
  classifyProgress.value = ''
  try {
    newLinkResults.value = await classifyNewLinks(
      items,
      leafCategoriesForAgent.value,
      agentCfg.value,
      (done, total) => {
        classifyProgress.value = `正在智能整理：${done} / ${total} 条...`
      }
    )
    classifyProgress.value = ''
  } catch (err) {
    classifyProgress.value = ''
    ElMessage.error(err.message)
  } finally {
    classifyingNew.value = false
  }
}

const runClassifyNew = async () => {
  const parsed = parsePastedLinks(pastedText.value)
  if (parsed.length === 0) {
    ElMessage.warning('未识别到有效 http/https 链接')
    return
  }
  await classifyBatchItems(parsed)
}

const handleHtmlUpload = async (uploadFile) => {
  const rawFile = uploadFile?.raw
  if (!rawFile) return
  try {
    const text = await rawFile.text()
    const existingSet = new Set(allSites.value.map((s) => s.url))
    const { items, skippedDuplicate } = parseBookmarkHtml(text, existingSet)
    if (items.length === 0) {
      ElMessage.info(
        skippedDuplicate > 0
          ? `共解析出 ${skippedDuplicate} 条书签，均已存在于当前导航中`
          : '未在该 HTML 文件中解析到有效 http/https 书签'
      )
      return
    }
    ElMessage.success(
      `提取到 ${items.length} 条新书签` +
        (skippedDuplicate > 0 ? `（已自动跳过 ${skippedDuplicate} 条重复项）` : '')
    )
    await classifyBatchItems(items)
  } catch (err) {
    ElMessage.error(`解析 HTML 失败: ${err.message}`)
  }
}

const commitNewLinks = () => {
  const { menu, sections } = cloneData()
  let added = 0
  for (const item of newLinkResults.value) {
    const sec = sections.find((s) => s.id === item.sectionId)
    if (sec) {
      sec.items.unshift({
        name: item.name,
        url: item.url,
        logo: '',
        desc: item.desc
      })
      added++
    }
  }
  emit('update:data', { menu, sections })
  newLinkResults.value = []
  pastedText.value = ''
  ElMessage.success(`成功导入 ${added} 条书签到对应分类`)
}

const runOrganize = async () => {
  const sec = props.sections.find((s) => s.id === organizeSourceId.value)
  if (!sec || sec.items.length === 0) {
    ElMessage.warning('该分类下暂无书签')
    return
  }
  organizing.value = true
  try {
    const srcItems = sec.items.map((i) => ({ ...i, sectionId: sec.id }))
    organizeSuggestions.value = await organizeExistingBookmarks(
      srcItems,
      leafCategoriesForAgent.value,
      agentCfg.value
    )
    if (organizeSuggestions.value.length === 0) {
      ElMessage.info('当前分类下的书签已很合适，暂无需要迁移的项')
    }
  } catch (err) {
    ElMessage.error(err.message)
  } finally {
    organizing.value = false
  }
}

const commitOrganize = () => {
  const selected = organizeSuggestions.value.filter((x) => x.selected)
  if (selected.length === 0) return

  const { menu, sections } = cloneData()
  let moved = 0
  for (const item of selected) {
    const oldSec = sections.find((s) => s.id === item.sectionId)
    const newSec = sections.find((s) => s.id === item.suggestedSectionId)
    if (!oldSec || !newSec || oldSec.id === newSec.id) continue

    const orig = oldSec.items.find((i) => i.url === item.url)
    if (orig) {
      oldSec.items = oldSec.items.filter((i) => i.url !== item.url)
      newSec.items.unshift(orig)
      moved++
    }
  }
  emit('update:data', { menu, sections })
  organizeSuggestions.value = []
  ElMessage.success(`已自动迁移 ${moved} 条书签`)
}

// --- 去重与全站失效扫描 ---
const duplicateList = ref([])
const dupScanned = ref(false)
const scanningBroken = ref(false)
const brokenList = ref([])
const scanProgress = ref({ done: 0, total: 0 })
let scanAbortCtrl = null

const runFindDuplicates = () => {
  duplicateList.value = findDuplicateBookmarks(props.sections)
  dupScanned.value = true
  if (duplicateList.value.length > 0) {
    ElMessage.warning(`发现 ${duplicateList.value.length} 条重复书签`)
  } else {
    ElMessage.success(t.value.noDupMsg)
  }
}

const removeSelectedDuplicates = () => {
  const targets = duplicateList.value.filter((d) => d.selected)
  if (targets.length === 0) return

  const { menu, sections } = cloneData()
  let removed = 0
  for (const dup of targets) {
    const sec = sections.find((s) => s.id === dup.sectionId)
    if (sec) {
      const idx = sec.items.findIndex((i) => i.url === dup.url)
      if (idx !== -1) {
        sec.items.splice(idx, 1)
        removed++
      }
    }
  }
  emit('update:data', { menu, sections })
  duplicateList.value = findDuplicateBookmarks(sections)
  ElMessage.success(`已清理 ${removed} 条重复书签`)
}

const runBrokenScan = async () => {
  if (scanningBroken.value) return
  scanningBroken.value = true
  brokenList.value = []
  scanProgress.value = { done: 0, total: allSites.value.length }
  scanAbortCtrl = new AbortController()

  try {
    const res = await scanBrokenLinks(props.sections, {
      concurrency: 12,
      timeoutMs: 6000,
      signal: scanAbortCtrl.signal,
      onProgress: (done, total) => {
        scanProgress.value = { done, total }
      }
    })
    brokenList.value = res
    if (!scanAbortCtrl.signal.aborted) {
      ElMessage.info(`全站扫描完成，共检出 ${res.length} 条异常链接`)
    }
  } finally {
    scanningBroken.value = false
  }
}

const stopBrokenScan = () => {
  if (scanAbortCtrl) {
    scanAbortCtrl.abort('user_stop')
  }
  scanningBroken.value = false
}

const removeSelectedBroken = () => {
  const targets = brokenList.value.filter((b) => b.selected)
  if (targets.length === 0) return

  const { menu, sections } = cloneData()
  const removeSet = new Set(targets.map((b) => `${b.sectionId}::${b.url}`))
  let removed = 0
  for (const sec of sections) {
    const before = sec.items.length
    sec.items = sec.items.filter((i) => !removeSet.has(`${sec.id}::${i.url}`))
    removed += before - sec.items.length
  }
  emit('update:data', { menu, sections })
  brokenList.value = brokenList.value.filter((b) => !b.selected)
  ElMessage.success(`已移除 ${removed} 条异常书签`)
}
</script>

<style scoped>
.ws-manager {
  background: var(--el-bg-color);
  border-radius: 8px;
  padding: 20px 24px;
  border: 1px solid var(--el-border-color-light);
}

.ws-manager-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}
</style>

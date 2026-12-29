<script setup lang="ts">
/**
 * 表盘市场：沉浸式全屏模态，参考华为表盘市场设计语言。
 *
 * 特性：
 *   - 深色背景 + 大卡片网格（MarketCard）+ 实时预览（FacePreview）
 *   - 顶部 Tab：全部 / 系统内置 / 第三方；顶部「安装插件」入口
 *   - 点击卡片进入详情页（MarketDetail）：大预览 + 作者 / 版本 / 简介 / 详情 / 使用指南
 *   - 双互斥阅览模式：列表 / 画册（MagazineViewer 全屏杂志版式，可直接选用）
 *   - 第三方已安装项可启用 / 停用 / 卸载；运行时注册表变更经 facesVersion 响应式刷新
 */
import { computed, ref } from 'vue';
import { facesVersion, listFaceOptions, type FaceOption } from '@/ui/faces/registry';
import FacePreview from '@/ui/components/FacePreview.vue';
import MarketCard from './market/MarketCard.vue';
import MarketDetail from './market/MarketDetail.vue';
import MagazineViewer from './market/MagazineViewer.vue';
import MagazineFaceStage from './market/MagazineFaceStage.vue';
import PluginInstallDialog from './PluginInstallDialog.vue';
import { usePluginInstall } from './market/usePluginInstall';
import type { MarketEntry } from './market/types';
import type { HassLike } from '@/core/hass';
import Dialog from 'primevue/dialog';
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import Tab from 'primevue/tab';
import TabPanels from 'primevue/tabpanels';
import TabPanel from 'primevue/tabpanel';
import Button from 'primevue/button';

const props = defineProps<{
  /** 当前选中表盘 id */
  modelValue: string;
  /** 主题（预览配色） */
  theme: 'midnight' | 'paper';
  /** 是否显示秒（预览动效） */
  seconds?: boolean;
  /** 是否 24 小时制 */
  hour24?: boolean;
  /** hass（第三方插件安装 / 卸载用） */
  hass: HassLike | null;
}>();

const emit = defineEmits<{
  (e: 'update:modelValue', faceId: string): void;
  (e: 'close'): void;
}>();

const visible = ref(true);
const activeTab = ref<'all' | 'builtin' | 'thirdparty'>('all');
/** 当前详情页表盘 key（空为列表视图） */
const detailKey = ref('');
/** 阅览模式：列表 / 画册（互斥平级） */
const mode = ref<'list' | 'magazine'>('list');

const install = usePluginInstall(() => props.hass);
void install.refresh();

/** 表盘选项 → 统一市场条目 */
function toEntry(f: FaceOption): MarketEntry {
  const inst = install.installed.value.find((p) => p.id === f.id);
  return {
    key: f.id,
    value: f.id,
    label: f.label,
    source: f.source,
    kindLabel: f.kind === 'analog' ? '模拟' : '数字',
    inUse: f.id === props.modelValue,
    summary: f.summary,
    author: f.author,
    version: f.version,
    description: f.description,
    usage: f.usage,
    homepage: f.homepage,
    license: f.license,
    installed: f.source === 'thirdparty' ? f.installed ?? Boolean(inst) : false,
    enabled: inst?.enabled,
    promo: f.promo,
  };
}

/** 全部表盘条目（依赖 facesVersion 以响应运行时增删） */
const allFaces = computed<MarketEntry[]>(() => {
  void facesVersion.value;
  return listFaceOptions().map(toEntry);
});

const builtinFaces = computed(() => allFaces.value.filter((f) => f.source === 'builtin'));
const thirdpartyFaces = computed(() => allFaces.value.filter((f) => f.source === 'thirdparty'));
const detailEntry = computed(() => allFaces.value.find((f) => f.key === detailKey.value) ?? null);

/** 画册模式：起始页定位到当前使用中表盘 */
const magazineStartIndex = computed(() =>
  Math.max(0, allFaces.value.findIndex((f) => f.value === props.modelValue)),
);

function openDetail(entry: MarketEntry): void {
  detailKey.value = entry.key;
}
function backToList(): void {
  detailKey.value = '';
}

/** 列表详情页选用：应用后关闭市场 */
function useFace(entry: MarketEntry): void {
  emit('update:modelValue', entry.value);
  setTimeout(() => {
    visible.value = false;
    emit('close');
  }, 180);
}

/** 画册模式选用：应用后停留画册继续翻（当前款由 inUse 响应式标注） */
function useFaceInMagazine(entry: MarketEntry): void {
  emit('update:modelValue', entry.value);
}

async function onUninstall(entry: MarketEntry): Promise<void> {
  await install.uninstallEntry(entry);
  detailKey.value = '';
}
async function onSetEnabled(entry: MarketEntry, enabled: boolean): Promise<void> {
  await install.setEntryEnabled(entry, enabled);
}

function onHide(): void {
  emit('close');
}
</script>

<template>
  <Dialog
    v-model:visible="visible"
    modal
    :header="detailEntry ? '表盘详情' : '选择表盘'"
    :style="{ width: '92vw', maxWidth: '860px' }"
    :content-style="{ padding: '0' }"
    class="face-marketplace"
    @hide="onHide"
  >
    <!-- 详情视图 -->
    <MarketDetail
      v-if="detailEntry"
      :entry="detailEntry"
      use-label="使用此表盘"
      @back="backToList"
      @use="useFace(detailEntry)"
      @uninstall="onUninstall(detailEntry)"
      @set-enabled="onSetEnabled(detailEntry, $event)"
    >
      <template #preview>
        <div class="preview-wrap">
          <FacePreview
            :face-id="detailEntry.key"
            :theme="theme"
            :seconds="seconds ?? true"
            :hour24="hour24 ?? true"
            :zoom="2"
          />
        </div>
      </template>
    </MarketDetail>

    <!-- 列表视图 -->
    <template v-else>
      <div class="market-toolbar">
        <div class="mode-switch" role="tablist" aria-label="阅览模式">
          <button
            class="mode-btn"
            :class="{ active: mode === 'list' }"
            role="tab"
            :aria-selected="mode === 'list'"
            @click="mode = 'list'"
          >列表</button>
          <button
            class="mode-btn"
            :class="{ active: mode === 'magazine' }"
            role="tab"
            :aria-selected="mode === 'magazine'"
            @click="mode = 'magazine'"
          >画册</button>
        </div>
        <Button label="安装插件" icon="pi pi-plus" size="small" text @click="install.openInstall()" />
      </div>
      <Tabs v-model:value="activeTab" class="market-tabs">
        <TabList>
          <Tab value="all">全部（{{ allFaces.length }}）</Tab>
          <Tab value="builtin">系统内置（{{ builtinFaces.length }}）</Tab>
          <Tab value="thirdparty">第三方（{{ thirdpartyFaces.length }}）</Tab>
        </TabList>
        <TabPanels>
          <TabPanel value="all">
            <div class="face-grid">
              <MarketCard v-for="face in allFaces" :key="face.key" :entry="face" @open="openDetail(face)">
                <template #preview>
                  <FacePreview
                    :face-id="face.key"
                    :theme="theme"
                    :seconds="seconds ?? true"
                    :hour24="hour24 ?? true"
                    :zoom="1.4"
                  />
                </template>
              </MarketCard>
            </div>
          </TabPanel>
          <TabPanel value="builtin">
            <div class="face-grid">
              <MarketCard v-for="face in builtinFaces" :key="face.key" :entry="face" @open="openDetail(face)">
                <template #preview>
                  <FacePreview
                    :face-id="face.key"
                    :theme="theme"
                    :seconds="seconds ?? true"
                    :hour24="hour24 ?? true"
                    :zoom="1.4"
                  />
                </template>
              </MarketCard>
            </div>
          </TabPanel>
          <TabPanel value="thirdparty">
            <div v-if="thirdpartyFaces.length === 0" class="empty-tip">
              <p>暂无第三方表盘</p>
              <p class="sub">点击上方「安装插件」，从 HA 本地目录或上传插件包安装</p>
            </div>
            <div v-else class="face-grid">
              <MarketCard v-for="face in thirdpartyFaces" :key="face.key" :entry="face" @open="openDetail(face)">
                <template #preview>
                  <FacePreview
                    :face-id="face.key"
                    :theme="theme"
                    :seconds="seconds ?? true"
                    :hour24="hour24 ?? true"
                    :zoom="1.4"
                  />
                </template>
              </MarketCard>
            </div>
          </TabPanel>
        </TabPanels>
      </Tabs>
    </template>

    <!-- 安装弹窗 -->
    <PluginInstallDialog
      v-if="install.installVisible.value"
      :hass="hass"
      @close="install.closeInstall()"
      @installed="install.refresh()"
    />

    <!-- 画册模式（整屏杂志版式 + 翻页 + 直接选用；Teleport 到 body 避免 Dialog transform 限制 fixed 定位） -->
    <Teleport to="body">
      <MagazineViewer
        v-if="mode === 'magazine' && allFaces.length > 0"
        :entries="allFaces"
        :start-index="magazineStartIndex"
        title="表盘画册"
        use-label="使用此表盘"
        layout="fullbleed"
        @close="mode = 'list'"
        @use="useFaceInMagazine"
      >
        <template #preview="{ entry }">
          <MagazineFaceStage
            :key="entry.key"
            :face-id="entry.key"
            :theme="theme"
            :seconds="seconds ?? true"
            :hour24="hour24 ?? true"
            :hero-zoom="entry.promo?.heroZoom ?? 1"
          />
        </template>
      </MagazineViewer>
    </Teleport>
  </Dialog>
</template>

<style scoped>
.market-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 16px 0;
}
.mode-switch {
  display: flex;
  gap: 2px;
  padding: 2px;
  border-radius: 999px;
  border: 1px solid var(--sp-chrome-border, #494e52);
  background: var(--sp-chrome-bg-2, #3f4448);
}
.mode-btn {
  padding: 5px 18px;
  border: none;
  border-radius: 999px;
  background: transparent;
  color: var(--sp-chrome-text-dim, #98a0a6);
  font-size: 13px;
  cursor: pointer;
  transition: background 0.18s ease, color 0.18s ease;
}
.mode-btn.active {
  background: var(--primary-color, #5ea0ff);
  color: #fff;
}
.preview-wrap {
  position: relative;
  width: 100%;
  height: 100%;
}
.face-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
  padding: 20px;
  max-height: 60vh;
  overflow-y: auto;
}
.empty-tip {
  padding: 48px 24px;
  text-align: center;
  color: var(--secondary-text-color, #8b95a8);
}
.empty-tip p {
  margin: 0 0 8px;
  font-size: 15px;
}
.empty-tip .sub {
  font-size: 13px;
  opacity: 0.75;
}
</style>

<!-- 表盘市场全局样式（Dialog Teleport 到 body，scoped 不生效） -->
<style>
.face-marketplace .p-dialog-content {
  background: var(--card-background-color, #10141d);
}
.face-marketplace .p-tablist {
  background: var(--card-background-color, #10141d);
  border-bottom: 1px solid var(--divider-color, #2a3346);
}
/* 确保 Dialog 在视口内固定定位，不随页面滚动 */
.p-dialog-mask {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  z-index: 99998 !important;
}
.p-dialog-mask .p-dialog {
  position: relative !important;
  margin: 0 !important;
  max-height: 90vh !important;
  z-index: 99999 !important;
}
</style>

<template>
  <div class="all-set">
    <n-tabs class="set" size="large" justify-content="space-evenly" animated>
      <n-tab-pane name="main" tab="基础设置">
        <n-scrollbar class="scrollbar">
          <n-h6 prefix="bar"> 主题与壁纸 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">主题类别</span>
              <span class="tip">切换全站主题类别</span>
            </div>
            <n-select class="set" v-model:value="themeType" :options="themeTypeOptions" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">樱花飘落 🌸</span>
              <span class="tip">页面上飘落的樱花花瓣装饰</span>
            </div>
            <n-switch v-model:value="showSakura" :round="false" />
          </n-card>
          <n-card v-if="showSakura" class="set-item">
            <div class="name">
              <span class="title">樱花密度</span>
              <span class="tip">调整飘落花瓣的数量</span>
            </div>
            <n-select class="set" v-model:value="sakuraDensity" :options="sakuraDensityOptions" />
          </n-card>
          <n-card
            class="set-item cover"
            :content-style="{
              flexDirection: 'column',
              alignItems: 'flex-start',
            }"
          >
            <div class="desc">
              <div class="name">
                <span class="title">壁纸偏好</span>
                <span class="tip"> 除默认以外的其他选项可能会导致页面载入缓慢 </span>
              </div>
              <n-space>
                <n-button
                  v-if="isRandomWallpaper"
                  strong
                  secondary
                  @click="status.triggerBgRefresh()"
                >
                  换一张
                </n-button>
                <n-button
                  v-if="isRandomWallpaper && (status.currentBgUrl || pinnedWallpaper)"
                  strong
                  secondary
                  @click="togglePinWallpaper"
                >
                  {{ pinnedWallpaper ? "取消固定" : "固定当前壁纸" }}
                </n-button>
                <Transition name="fade" mode="out-in">
                  <n-button
                    v-if="backgroundType !== 0"
                    strong
                    secondary
                    @click="changeBackground(0, true)"
                  >
                    恢复默认
                  </n-button>
                </Transition>
                <n-button strong secondary @click="customCoverModal = true">
                  <template v-if="backgroundType === 4" #icon>
                    <SvgIcon iconName="icon-confirm" />
                  </template>
                  {{ backgroundType === 4 ? "已开启自定义" : "自定义" }}
                </n-button>
              </n-space>
            </div>
            <n-grid
              class="cover-selete"
              responsive="screen"
              cols="2 s:3 m:4 l:4"
              :x-gap="16"
              :y-gap="16"
            >
              <n-grid-item
                :class="[
                  'item',
                  'sakura-pick',
                  backgroundType === sakuraRandomBgIndex ? 'check' : null,
                ]"
                @click="changeBackground(sakuraRandomBgIndex)"
              >
                <span class="name">🌸 随机樱花</span>
              </n-grid-item>
              <n-grid-item
                v-for="(item, index) in backgroundTypeArr"
                :key="index"
                :class="index === backgroundType ? 'item check' : 'item'"
                @click="changeBackground(index)"
              >
                <span class="name">{{ item.name }}</span>
              </n-grid-item>
              <n-grid-item
                :class="backgroundType === sakuraBgIndex ? 'item check' : 'item'"
                @click="changeBackground(sakuraBgIndex)"
              >
                <span class="name">樱花渐变</span>
              </n-grid-item>
            </n-grid>
          </n-card>
          <n-h6 prefix="bar"> 搜索 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">搜索引擎</span>
              <span class="tip">切换或自定义搜索引擎</span>
            </div>
            <n-button
              strong
              secondary
              @click="
                () => {
                  status.setSiteStatus('focus');
                  status.setEngineChangeStatus(true);
                }
              "
            >
              前往调整
            </n-button>
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">搜索建议</span>
              <span class="tip">是否显示搜索建议</span>
            </div>
            <n-switch v-model:value="showSuggestions" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">跳转方式</span>
              <span class="tip">全站链接跳转方式</span>
            </div>
            <n-select class="set" v-model:value="urlJumpType" :options="urlJumpTypeOptions" />
          </n-card>
        </n-scrollbar>
      </n-tab-pane>
      <n-tab-pane name="personalization" tab="个性调整">
        <n-scrollbar class="scrollbar">
          <n-h6 prefix="bar"> 壁纸 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">壁纸遮罩</span>
              <span class="tip">壁纸周围是否显示暗色遮罩</span>
            </div>
            <n-switch v-model:value="showBackgroundGray" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">壁纸模糊</span>
              <span class="tip">调整壁纸高斯模糊的程度</span>
            </div>
            <n-slider
              class="set"
              v-model:value="backgroundBlur"
              :step="0.01"
              :min="0"
              :max="10"
              :tooltip="false"
            />
          </n-card>
          <n-h6 prefix="bar"> 天气与时间 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">天气显示</span>
              <span class="tip">是否在首页时间下展示天气</span>
            </div>
            <n-switch v-model:value="showWeather" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">时钟样式</span>
              <span class="tip">选择一种时钟样式</span>
            </div>
            <n-select class="set" v-model:value="timeStyle" :options="timeStyleOptions" />
          </n-card>
          <n-card v-if="timeStyle === 'one'" class="set-item">
            <div class="name">
              <span class="title">时间显秒</span>
              <span class="tip">是否在分钟后面显示秒数</span>
            </div>
            <n-switch v-model:value="showSeconds" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">时钟显零</span>
              <span class="tip">是否在时钟小于 10 时补 0</span>
            </div>
            <n-switch v-model:value="showZeroTime" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">显示农历</span>
            </div>
            <n-switch v-model:value="showLunar" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">12 小时制</span>
            </div>
            <n-switch v-model:value="use12HourFormat" :round="false" />
          </n-card>
          <n-h6 prefix="bar"> 主页与搜索框 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">首页快捷栏</span>
              <span class="tip">在搜索框下方直接展示常用捷径</span>
            </div>
            <n-switch v-model:value="showHomeShortcuts" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">自动收缩</span>
              <span class="tip">是否在非搜索状态时收起搜索框</span>
            </div>
            <n-switch v-model:value="smallInput" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">自动聚焦</span>
              <span class="tip">打开网站时自动聚焦搜索框</span>
            </div>
            <n-switch v-model:value="autoFocus" :round="false" />
          </n-card>
          <n-card class="set-item">
            <div class="name">
              <span class="title">自动失焦</span>
              <span class="tip">跳转搜索后搜索框自动失焦</span>
            </div>
            <n-switch v-model:value="autoInputBlur" :round="false" />
          </n-card>
        </n-scrollbar>
      </n-tab-pane>
      <n-tab-pane name="other" tab="其他设置">
        <n-scrollbar class="scrollbar">
          <n-h6 prefix="bar"> 键盘快捷键 </n-h6>
          <n-card class="set-item shortcut-card">
            <div class="shortcuts-grid">
              <div class="kbd-row">
                <span class="kbd"> / </span>
                <span class="kbd-desc">聚焦搜索框</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">Esc</span>
                <span class="kbd-desc">返回首页</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">空格</span>
                <span class="kbd-desc">打开主菜单</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">Enter</span>
                <span class="kbd-desc">确认搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">Ctrl + B</span>
                <span class="kbd-desc">切换主菜单</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">Ctrl + ,</span>
                <span class="kbd-desc">打开设置</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">Ctrl + ↑</span>
                <span class="kbd-desc">面板展开</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">Ctrl + ↓</span>
                <span class="kbd-desc">面板收起</span>
              </div>
            </div>
          </n-card>
          <n-h6 prefix="bar"> 搜索前缀速查 </n-h6>
          <n-card class="set-item shortcut-card">
            <div class="shortcuts-grid">
              <div class="kbd-row">
                <span class="kbd">g 关键词</span>
                <span class="kbd-desc">使用 Google 搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">bd 关键词</span>
                <span class="kbd-desc">使用百度搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">bing 关键词</span>
                <span class="kbd-desc">使用必应搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">gh 关键词</span>
                <span class="kbd-desc">在 GitHub 搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">bi 关键词</span>
                <span class="kbd-desc">在 BiliBili 搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">zh 关键词</span>
                <span class="kbd-desc">在知乎搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">ddg 关键词</span>
                <span class="kbd-desc">使用 DuckDuckGo 搜索</span>
              </div>
              <div class="kbd-row">
                <span class="kbd">wb 关键词</span>
                <span class="kbd-desc">在微博搜索</span>
              </div>
            </div>
          </n-card>
          <n-h6 prefix="bar"> 重置 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">站点重置</span>
              <span class="tip">若站点显示异常或出现问题时可尝试此操作</span>
            </div>
            <n-button strong secondary @click="resetSite"> 重置 </n-button>
          </n-card>
          <n-h6 prefix="bar"> 备份 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">站点备份</span>
              <span class="tip">将站点配置及个性化内容进行备份</span>
            </div>
            <n-button strong secondary @click="backupSite"> 备份 </n-button>
          </n-card>
          <n-h6 prefix="bar"> 恢复 </n-h6>
          <n-card class="set-item">
            <div class="name">
              <span class="title">数据恢复</span>
              <span class="tip">将备份的站点内容进行恢复</span>
            </div>
            <input
              ref="recoverRef"
              type="file"
              style="display: none"
              accept=".json"
              @change="recoverSite"
            />
            <n-button strong secondary @click="recoverRef?.click()"> 恢复 </n-button>
          </n-card>
        </n-scrollbar>
      </n-tab-pane>
    </n-tabs>
    <!-- 自定义壁纸 -->
    <n-modal preset="card" title="自定义壁纸" v-model:show="customCoverModal" :bordered="false">
      <n-form>
        <n-form-item label="自定义壁纸链接">
          <n-input
            clearable
            type="text"
            v-model:value="customCoverUrl"
            placeholder="请输入自定义壁纸链接"
          />
        </n-form-item>
      </n-form>
      <template #footer>
        <n-space justify="end">
          <n-button strong secondary @click="customCoverModal = false"> 取消 </n-button>
          <n-button strong secondary @click="setCustomCover"> 确认 </n-button>
        </n-space>
      </template>
    </n-modal>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from "vue";
import {
  NH6,
  NTabs,
  NTabPane,
  NSpace,
  NCard,
  NSwitch,
  NSelect,
  NScrollbar,
  NButton,
  NGrid,
  NGridItem,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NSlider,
} from "naive-ui";
import { storeToRefs } from "pinia";
import { setStore, siteStore, statusStore } from "@/stores";
import identifyInput from "@/utils/identifyInput";

const set = setStore();
const site = siteStore();
const status = statusStore();
const {
  themeType,
  backgroundType,
  backgroundCustom,
  pinnedWallpaper,
  showBackgroundGray,
  backgroundBlur,
  showHomeShortcuts,
  smallInput,
  autoFocus,
  autoInputBlur,
  showLunar,
  showWeather,
  showSeconds,
  showZeroTime,
  use12HourFormat,
  showSuggestions,
  showSakura,
  sakuraDensity,
  urlJumpType,
  timeStyle,
} = storeToRefs(set);
const recoverRef = ref(null);
const customCoverModal = ref(false);
const customCoverUrl = ref("");

// 壁纸类别
const backgroundTypeArr = [
  { name: "本地默认", tip: "默认壁纸，随机更换" },
  { name: "每日必应", tip: "必应每日一图，每天更新" },
  { name: "随机风景", tip: "随机风景图，随机更换" },
  { name: "随机动漫", tip: "随机二次元图，随机更换" },
  // 索引 4 为自定义壁纸（保留位）
  // 索引 5 为樱花渐变
  // 索引 6 为随机樱花壁纸
];

// 樱花渐变作为额外按钮，单独处理（索引 5）
const sakuraBgIndex = 5;
// 随机樱花壁纸（索引 6）
const sakuraRandomBgIndex = 6;

const isRandomWallpaper = computed(() => [0, 2, 3, 6].includes(backgroundType.value));

// 固定 / 取消固定当前壁纸
const togglePinWallpaper = () => {
  if (pinnedWallpaper.value) {
    pinnedWallpaper.value = "";
    $message.info("已取消固定，刷新后恢复随机壁纸");
  } else if (status.currentBgUrl) {
    pinnedWallpaper.value = status.currentBgUrl;
    $message.success("已固定当前壁纸");
  }
};

// 主题类别
const themeTypeOptions = [
  {
    label: "跟随系统",
    value: "auto",
  },
  {
    label: "浅色模式",
    value: "light",
  },
  {
    label: "深色模式",
    value: "dark",
  },
];

// 樱花密度
const sakuraDensityOptions = [
  {
    label: "轻盈",
    value: "light",
  },
  {
    label: "适中",
    value: "normal",
  },
  {
    label: "纷飞",
    value: "heavy",
  },
];

// 切换壁纸
const changeBackground = (type, reset = false) => {
  if (reset) {
    $dialog.warning({
      title: "壁纸恢复",
      content: "确认恢复默认壁纸？若当前为自定义壁纸，你的自定义壁纸将丢失！",
      positiveText: "恢复",
      negativeText: "取消",
      onPositiveClick: () => {
        backgroundType.value = 0;
        $message.success("已恢复为默认壁纸");
      },
    });
    return true;
  }
  backgroundType.value = type;
  let name;
  if (type === sakuraBgIndex) name = "樱花渐变";
  else if (type === sakuraRandomBgIndex) name = "随机樱花壁纸";
  else name = backgroundTypeArr[type]?.name;
  $message.success(`已切换为${name}`);
};

// 链接跳转方式
const urlJumpTypeOptions = [
  {
    label: "新页面打开",
    value: "open",
  },
  {
    label: "当前页打开",
    value: "href",
  },
];

// 时钟样式
const timeStyleOptions = [
  {
    label: "横向排布",
    value: "one",
  },
  {
    label: "竖向排布",
    value: "two",
  },
];

// 自定义壁纸
const setCustomCover = () => {
  const url = customCoverUrl.value?.trim();
  if (identifyInput(url) === "url") {
    backgroundType.value = 4;
    backgroundCustom.value = url;
    customCoverModal.value = false;
    $message.success("已切换为自定义壁纸");
  } else {
    $message.error("请输入正确的网址");
  }
};

// 站点重置
const resetSite = () => {
  $dialog.warning({
    title: "站点重置",
    content: "确认重置站点为默认状态？你的全部数据以及自定义设置都将丢失！",
    positiveText: "重置",
    negativeText: "取消",
    onPositiveClick: () => {
      localStorage.clear();
      $message.info("站点重置成功，即将刷新");
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
  });
};

// 站点备份（包含设置与捷径数据）
const backupSite = () => {
  try {
    const date = new Date();
    const dateString = date.toISOString().replace(/[:.]/g, "-");
    const fileName = `AzusaNav_Backup_${dateString}.json`;
    const backupPayload = {
      version: 2,
      exportedAt: date.toISOString(),
      setData: set.$state,
      siteData: site.$state,
    };
    const jsonData = JSON.stringify(backupPayload, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    $message.success("站点备份成功（含设置与捷径）");
  } catch (error) {
    console.error("站点备份失败：", error);
    $message.error("站点备份失败");
  }
};

// 站点恢复（兼容 v2 完整备份与 v1 仅设置备份）
const recoverSite = async () => {
  const fileInput = recoverRef.value;
  try {
    if (!fileInput?.files.length) {
      $message.error("请选择要恢复的备份文件");
      return false;
    }
    const file = fileInput.files[0];
    const jsonData = await file.text();
    const data = JSON.parse(jsonData);
    // 重置 input，允许再次选择同一文件
    fileInput.value = "";

    const isV2 = data && typeof data === "object" && (data.setData || data.siteData);
    const nextSetData = isV2 ? data.setData : data;
    const nextShortcutData = isV2 ? data.siteData?.shortcutData : null;

    // 恢复数据
    $dialog.warning({
      title: "站点恢复",
      content: "确认使用该恢复文件？你现有的数据以及自定义设置都将被覆盖！",
      positiveText: "恢复",
      negativeText: "取消",
      onPositiveClick: () => {
        const setOk = nextSetData ? set.recoverSiteData(nextSetData) : false;
        const siteOk = Array.isArray(nextShortcutData)
          ? site.recoverShortcutData(nextShortcutData)
          : false;
        if (setOk || siteOk) {
          $message.info("站点恢复成功，即将刷新");
          setTimeout(() => {
            window.location.reload();
          }, 1000);
        } else {
          $message.error("备份文件格式无效，请检查后重试");
        }
      },
    });
  } catch (error) {
    if (fileInput) fileInput.value = "";
    console.error("站点数据恢复失败：", error);
    $message.error("站点数据恢复失败，请检查文件是否为有效的 JSON");
  }
};

onMounted(() => {
  // 检测是否存在自定义壁纸
  if (backgroundCustom.value) customCoverUrl.value = backgroundCustom.value;
});
</script>

<style lang="scss">
.cover-selete {
  margin-top: 12px;
  .item {
    cursor: pointer;
    position: relative;
    width: 100%;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background-color: var(--main-background-light-color);
    transition:
      background-color 0.3s,
      box-shadow 0.3s;
    &.sakura-pick {
      background: linear-gradient(135deg, #ffd5e4 0%, #ffb7c5 100%);
      color: #5a2d3f;
      font-weight: 600;
      box-shadow: 0 0 0 1px rgba(255, 143, 173, 0.5);
      &:hover {
        box-shadow: 0 0 0 2px var(--sakura-400), var(--sakura-glow);
      }
    }
    &.check {
      background-color: var(--main-background-hover-color);
      &::before {
        content: "";
        position: absolute;
        border-radius: 12px;
        top: -4px;
        left: -4px;
        right: -4px;
        bottom: -4px;
        border: 2px solid var(--main-background-hover-color);
        transition: opacity 0.3s;
      }
    }
    &:hover {
      background-color: var(--main-background-hover-color);
      box-shadow: 0 0 0px 2px var(--main-background-hover-color);
      &::before {
        opacity: 0;
      }
    }
    &:active {
      box-shadow: none;
    }
  }
}

/* 快捷键说明卡片 */
.shortcut-card {
  .n-card__content,
  .n-card-content {
    display: block !important;
  }
  .shortcuts-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px 24px;
    width: 100%;
    @media (max-width: 600px) {
      grid-template-columns: 1fr;
    }
    .kbd-row {
      display: flex;
      align-items: center;
      gap: 12px;
      .kbd {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 70px;
        padding: 4px 10px;
        font-family: ui-monospace, "JetBrains Mono", monospace;
        font-size: 12px;
        background-color: var(--main-background-light-color);
        border: 1px solid var(--main-border-color);
        border-radius: 6px;
        box-shadow: inset 0 -2px 0 rgba(255, 183, 197, 0.4);
        color: var(--main-text-color);
      }
      .kbd-desc {
        font-size: 14px;
        opacity: 0.85;
      }
    }
  }
}
</style>

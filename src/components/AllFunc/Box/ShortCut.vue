<template>
  <!-- 捷径 -->
  <div class="shortcut__layout">
    <Transition name="fade" mode="out-in">
      <div v-if="shortcutData.length" class="shortcut">
        <n-scrollbar class="scrollbar">
          <n-grid
            class="all-shortcut"
            responsive="screen"
            cols="2 s:3 m:4 l:5"
            :x-gap="10"
            :y-gap="10"
          >
            <n-grid-item
              v-for="item in shortcutData"
              :key="item.id"
              class="shortcut-item"
              role="link"
              tabindex="0"
              @contextmenu="shortCutContextmenu($event, item)"
              @click="shortCutJump(item.url)"
              @keydown.enter.prevent="shortCutJump(item.url)"
            >
              <img
                class="favicon"
                :src="getFavicon(item.url)"
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error="onFaviconError"
              />
              <span class="name">{{ item.name }}</span>
            </n-grid-item>
            <n-grid-item
              class="shortcut-item"
              role="button"
              tabindex="0"
              @contextmenu.prevent
              @click="addShortcutModalOpen"
              @keydown.enter.prevent="addShortcutModalOpen"
            >
              <SvgIcon iconName="icon-add" />
              <span class="name">添加捷径</span>
            </n-grid-item>
          </n-grid>
        </n-scrollbar>
      </div>
      <div v-else class="not-shortcut">
        <span class="tip">暂无捷径，去添加吧</span>
        <n-button strong secondary @click="addShortcutModalOpen">
          <template #icon>
            <SvgIcon iconName="icon-add" />
          </template>
          添加捷径
        </n-button>
      </div>
    </Transition>
    <div class="footer__btn-group">
      <button type="button" class="footer__btn" @click="downloadHtmlFile">
        <svg class="i-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
        <span class="btnName">导出书签</span>
      </button>
      <button type="button" class="footer__btn" @click="clickFileDom">
        <input
          ref="uploadInputRef"
          type="file"
          accept=".html,.htm"
          class="hidden-file-input"
          @change="uploadHtmlFile"
        />
        <svg class="i-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="17 8 12 3 7 8" />
          <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
        <span class="btnName">导入书签</span>
      </button>
    </div>
  </div>
  <!-- 添加捷径 -->
  <n-modal
    preset="card"
    v-model:show="addShortcutModalShow"
    :title="`${addShortcutModalType ? '编辑' : '添加'}捷径`"
    :bordered="false"
    @mask-click="addShortcutClose"
  >
    <n-form
      ref="addShortcutRef"
      :rules="addShortcutRules"
      :model="addShortcutValue"
      :label-width="80"
    >
      <n-form-item label="ID" path="id">
        <n-input-number
          disabled
          placeholder="请输入ID"
          v-model:value="addShortcutValue.id"
          style="width: 100%"
          :show-button="false"
        />
      </n-form-item>
      <n-form-item label="捷径名称" path="name">
        <n-input
          clearable
          show-count
          maxlength="14"
          v-model:value="addShortcutValue.name"
          placeholder="请输入捷径名称"
        />
      </n-form-item>
      <n-form-item label="站点链接" path="url">
        <n-input clearable v-model:value="addShortcutValue.url" placeholder="请输入站点链接" />
      </n-form-item>
    </n-form>
    <template #footer>
      <n-space justify="end">
        <n-button strong secondary @click="addShortcutClose"> 取消 </n-button>
        <n-button strong secondary @click="addOrEditShortcuts">
          {{ addShortcutModalType ? "编辑" : "添加" }}
        </n-button>
      </n-space>
    </template>
  </n-modal>
  <!-- 捷径右键菜单 -->
  <n-dropdown
    placement="bottom-start"
    trigger="manual"
    size="large"
    :x="shortCutDropdownX"
    :y="shortCutDropdownY"
    :options="shortCutDropdownOptions"
    :show="shortCutDropdownShow"
    :on-clickoutside="
      () => {
        shortCutDropdownShow = false;
      }
    "
    @select="shortCutDropdownSelect"
  />
</template>

<script setup>
import { ref, nextTick, h } from "vue";
import {
  NButton,
  NScrollbar,
  NGrid,
  NGridItem,
  NSpace,
  NModal,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NDropdown,
} from "naive-ui";
import { storeToRefs } from "pinia";
import { siteStore, setStore } from "@/stores";
import SvgIcon from "@/components/SvgIcon.vue";
import identifyInput from "@/utils/identifyInput";

const set = setStore();
const site = siteStore();
const { shortcutData } = storeToRefs(site);

const uploadInputRef = ref(null);

// 兜底樱花 SVG Data URL
const FALLBACK_FAVICON =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#ffb7c5"><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(72 16 16)"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(144 16 16)"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(216 16 16)"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(288 16 16)"/><circle cx="16" cy="16" r="2" fill="#ff8fad"/></g></svg>',
  );

// HTML 特殊字符转义（用于导出书签）
const escapeHtml = (str) =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

// 图标渲染
const renderIcon = (icon) => {
  return () => {
    return h(SvgIcon, { iconName: `icon-${icon}` }, null);
  };
};

// 获取下一个可用 ID
const getNextShortcutId = () => {
  const maxId = shortcutData.value.reduce((max, item) => {
    return typeof item.id === "number" && item.id > max ? item.id : max;
  }, -1);
  return maxId + 1;
};

// 添加捷径数据
const addShortcutRef = ref(null);
const addShortcutModalShow = ref(false);
const addShortcutModalType = ref(false); // false 添加 / true 编辑
const addShortcutValue = ref({
  id: null,
  name: "",
  url: "",
});
const addShortcutRules = {
  id: {
    required: true,
    type: "number",
    message: "请输入合法 ID",
    trigger: ["input", "blur"],
  },
  name: {
    required: true,
    message: "请输入名称",
    trigger: ["input", "blur"],
  },
  url: {
    required: true,
    validator(rule, value) {
      if (!value) {
        return new Error("请输入站点链接");
      } else if (identifyInput(value) !== "url") {
        return new Error("请检查是否为正确的网址");
      }
      return true;
    },
    trigger: ["input", "blur"],
  },
};

// 右键菜单数据
const shortCutDropdownX = ref(0);
const shortCutDropdownY = ref(0);
const shortCutDropdownShow = ref(false);
const shortCutDropdownOptions = [
  {
    label: "编辑",
    key: "edit",
    icon: renderIcon("edit"),
  },
  {
    label: "删除",
    key: "delete",
    icon: renderIcon("delete-1"),
  },
];

// 关闭弹窗
const addShortcutClose = () => {
  addShortcutModalShow.value = false;
  addShortcutValue.value = {
    id: null,
    name: "",
    url: "",
  };
};

// 开启添加捷径
const addShortcutModalOpen = () => {
  addShortcutValue.value = {
    id: getNextShortcutId(),
    name: "",
    url: "",
  };
  addShortcutModalType.value = false;
  addShortcutModalShow.value = true;
};

// 添加或编辑捷径
const addOrEditShortcuts = () => {
  addShortcutRef.value?.validate((errors) => {
    if (errors) {
      $message.error("请检查您的输入");
      return false;
    }
    const name = addShortcutValue.value.name.trim();
    const url = addShortcutValue.value.url.trim();
    // 新增捷径
    if (!addShortcutModalType.value) {
      const isDuplicate = shortcutData.value?.some(
        (item) => item.name === name || item.url === url,
      );
      if (isDuplicate) {
        $message.error("新增名称或链接与已有捷径重复");
        return false;
      }
      shortcutData.value.push({
        id: addShortcutValue.value.id,
        name,
        url,
      });
      $message.success("捷径添加成功");
      addShortcutClose();
      return true;
    } else {
      // 编辑捷径
      const index = shortcutData.value.findIndex((item) => item.id === addShortcutValue.value.id);
      if (index === -1) {
        $message.error("捷径中不存在该项，请重试");
        return false;
      }
      shortcutData.value[index].name = name;
      shortcutData.value[index].url = url;
      $message.success("捷径编辑成功");
      addShortcutClose();
      return true;
    }
  });
};

// 删除捷径
const delShortcuts = () => {
  const deleteId = addShortcutValue.value.id;
  if (typeof deleteId === "number") {
    const indexToRemove = shortcutData.value.findIndex((item) => item.id === deleteId);
    if (indexToRemove !== -1) {
      shortcutData.value.splice(indexToRemove, 1);
      // 将后续元素的 id 重新顺序整理
      for (let i = indexToRemove; i < shortcutData.value.length; i++) {
        shortcutData.value[i].id = i;
      }
      $message.success("捷径删除成功");
      return true;
    }
  }
  $message.error("捷径删除失败，请重试");
  return false;
};

// 开启右键菜单
const shortCutContextmenu = (e, data) => {
  e.preventDefault();
  shortCutDropdownShow.value = false;
  const { id, name, url } = data;
  addShortcutValue.value = { id, name, url };
  nextTick().then(() => {
    shortCutDropdownShow.value = true;
    shortCutDropdownX.value = e.clientX;
    shortCutDropdownY.value = e.clientY;
  });
};

// 右键菜单点击
const shortCutDropdownSelect = (key) => {
  shortCutDropdownShow.value = false;
  switch (key) {
    case "edit":
      addShortcutModalType.value = true;
      addShortcutModalShow.value = true;
      break;
    case "delete":
      $dialog.warning({
        title: "删除捷径",
        content: `确认删除 ${addShortcutValue.value.name} 捷径？此操作将无法恢复！`,
        positiveText: "删除",
        negativeText: "取消",
        onPositiveClick: () => {
          delShortcuts();
        },
      });
      break;
    default:
      break;
  }
};

// 捷径跳转
const shortCutJump = (url) => {
  const urlRegex = /^(https?:\/\/)/i;
  const urlFormat = urlRegex.test(url) ? url : `https://${url}`;
  if (set.urlJumpType === "href") {
    window.location.href = urlFormat;
  } else if (set.urlJumpType === "open") {
    window.open(urlFormat, "_blank", "noopener,noreferrer");
  }
};

// 获取站点 favicon（使用 DuckDuckGo 图标服务，不向 Google 暴露书签列表）
const getFavicon = (url) => {
  try {
    const u = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const host = new URL(u).hostname;
    if (!host) return FALLBACK_FAVICON;
    return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`;
  } catch (e) {
    return FALLBACK_FAVICON;
  }
};

// favicon 加载失败 —— 用樱花 SVG 兜底
const onFaviconError = (e) => {
  if (e.target.src !== FALLBACK_FAVICON) {
    e.target.src = FALLBACK_FAVICON;
  }
};

// 导出书签 HTML 文件
function downloadHtmlFile() {
  let DTinnerStr = "";
  shortcutData.value.forEach((item) => {
    const safeUrl = escapeHtml(item.url);
    const safeName = escapeHtml(item.name);
    DTinnerStr += `            <DT><A HREF="${safeUrl}">${safeName}</A>\n`;
  });
  const nowSec = Math.floor(Date.now() / 1000);
  const htmlStr = `<!DOCTYPE NETSCAPE-Bookmark-file-1>
<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">
<TITLE>Bookmarks</TITLE>
<H1>AzusaNav 书签</H1>
<DL><p>
    <DT><H3 ADD_DATE="${nowSec}" LAST_MODIFIED="${nowSec}">AzusaNav 书签</H3>
    <DL><p>
${DTinnerStr}    </DL><p>
</DL>
`;

  const blob = new Blob([htmlStr], { type: "text/html;charset=utf-8" });
  const blobUrl = URL.createObjectURL(blob);
  const aLink = document.createElement("a");
  aLink.href = blobUrl;
  aLink.download = "AzusaNav书签.html";
  aLink.click();
  URL.revokeObjectURL(blobUrl);
}

// 导入书签 HTML 文件
function clickFileDom() {
  uploadInputRef.value?.click();
}

function uploadHtmlFile(event) {
  const input = event.target;
  const file = input?.files?.[0];
  if (!file) return;

  const fileReader = new FileReader();
  fileReader.onload = () => {
    if (typeof fileReader.result === "string") {
      parserBookmarksFile(fileReader.result);
    }
    // 重置 input，允许重复导入同一文件
    input.value = "";
  };
  fileReader.onerror = () => {
    $message.error("书签文件读取失败，请重试");
    input.value = "";
  };
  fileReader.readAsText(file);
}

function parserBookmarksFile(result) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(result, "text/html");
  const aElements = doc.querySelectorAll("a[href]");

  let nextId = getNextShortcutId();
  let addedCount = 0;
  let skippedCount = 0;

  aElements.forEach((a) => {
    const name = (a.textContent || "").trim().slice(0, 32);
    const rawHref = (a.getAttribute("href") || "").trim();
    // 仅允许 http(s) 协议，过滤 javascript: / chrome:// / place: 等
    if (!name || !/^https?:\/\//i.test(rawHref)) {
      skippedCount++;
      return;
    }
    const isDuplicate = shortcutData.value.some(
      (item) => item.name === name || item.url === rawHref,
    );
    if (isDuplicate) {
      skippedCount++;
      return;
    }
    shortcutData.value.push({
      id: nextId++,
      name,
      url: rawHref,
    });
    addedCount++;
  });

  if (addedCount > 0) {
    $message.success(
      skippedCount > 0
        ? `成功导入 ${addedCount} 个捷径（跳过 ${skippedCount} 个重复或无效项）`
        : `成功导入 ${addedCount} 个捷径`,
    );
  } else {
    $message.info("未发现可导入的新书签");
  }
}
</script>

<style lang="scss" scoped>
.shortcut__layout {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  .shortcut {
    width: 100%;
    height: 100%;
    overflow-y: auto;
    .all-shortcut {
      padding: 20px;
      box-sizing: border-box;
      .shortcut-item {
        cursor: pointer;
        height: 64px;
        padding: 0 14px;
        display: flex;
        align-items: center;
        justify-content: flex-start;
        background-color: var(--main-background-light-color);
        border: 1px solid transparent;
        border-radius: var(--r-md);
        font-size: 15px;
        gap: 10px;
        transition:
          background-color 0.3s,
          box-shadow 0.3s,
          border-color 0.3s,
          transform 0.2s;
        .favicon {
          width: 22px;
          height: 22px;
          flex-shrink: 0;
          border-radius: 6px;
          background-color: #fff;
          padding: 2px;
          box-sizing: border-box;
          object-fit: contain;
          box-shadow: 0 1px 4px rgba(240, 98, 146, 0.2);
        }
        .i-icon {
          width: 1rem;
          margin-right: 6px;
          font-size: 20px;
          opacity: 1;
          color: var(--sakura-400);
        }
        .name {
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        &:hover,
        &:focus-visible {
          outline: none;
          background-color: var(--main-background-hover-color);
          border-color: var(--sakura-300);
          box-shadow: var(--sakura-glow);
          transform: translateY(-2px);
        }
        &:active {
          transform: scale(0.98);
        }
        /* "添加捷径" 项居中显示 */
        &:last-child {
          justify-content: center;
          .favicon {
            display: none;
          }
        }
      }
    }
  }
  .not-shortcut {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    .tip {
      font-size: 22px;
      margin-bottom: 20px;
      opacity: 0.8;
    }
  }
  .footer__btn-group {
    display: flex;
    padding: 12px 20px;
    gap: 10px;
    .footer__btn {
      cursor: pointer;
      border-radius: var(--r-md);
      padding: 0 18px;
      height: 40px;
      display: flex;
      align-items: center;
      gap: 8px;
      color: var(--main-text-color);
      background-color: var(--main-background-light-color);
      border: 1px solid var(--main-border-color);
      font-size: 14px;
      transition:
        background-color 0.3s,
        box-shadow 0.3s,
        transform 0.2s;
      &:hover {
        background-color: var(--main-background-hover-color);
        box-shadow: var(--sakura-glow);
        transform: translateY(-1px);
      }
      &:active {
        transform: scale(0.97);
      }
    }
    .hidden-file-input {
      display: none;
    }
  }
}
</style>

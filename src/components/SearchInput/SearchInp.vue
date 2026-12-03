<template>
  <!-- 搜索框 -->
  <div
    :class="[
      'search-input',
      set.smallInput ? 'small' : null,
      status.siteStatus === 'focus' ? 'focus' : null,
    ]"
    @click.stop
  >
    <!-- 搜索框遮罩 -->
    <div
      v-if="status.siteStatus === 'focus'"
      class="mask"
      @click="closeSearchInput(false)"
      @contextmenu.stop.prevent
    />
    <!-- 主搜索框 -->
    <div class="all" ref="searchAllRef" @animationend="inputAnimationEnd">
      <button
        type="button"
        class="engine"
        title="切换搜索引擎"
        aria-label="切换搜索引擎"
        @click="changeEngine"
      >
        <Transition name="fade" mode="out-in">
          <SvgIcon :iconName="`icon-${activeEngineIcon}`" :key="activeEngineIcon" />
        </Transition>
      </button>
      <Transition name="fade">
        <span
          v-if="matchedPrefix"
          class="prefix-tag"
          :title="`已通过前缀 '${matchedPrefix.prefix} ' 临时切换至 ${matchedPrefix.name}`"
        >
          {{ matchedPrefix.name }}
        </span>
      </Transition>
      <input
        class="input"
        id="main-input"
        ref="searchInputRef"
        type="text"
        aria-label="搜索内容"
        title="请输入搜索内容"
        autocomplete="off"
        spellcheck="false"
        :placeholder="inputTip"
        v-model="status.searchInputValue"
        @focus="status.setSiteStatus('focus')"
        @click.stop="status.setEngineChangeStatus(false)"
        @keydown.stop="pressKeyboard"
      />
      <Transition name="fade">
        <button
          v-if="status.searchInputValue"
          type="button"
          class="clear-btn"
          title="清空输入"
          aria-label="清空输入"
          @click="clearInput"
        >
          <SvgIcon iconName="icon-close" />
        </button>
      </Transition>
      <button
        type="button"
        class="go"
        title="搜索"
        aria-label="搜索"
        @click="toSearch(status.searchInputValue)"
      >
        <SvgIcon iconName="icon-search" className="search" />
      </button>
    </div>
    <!-- 搜索引擎切换 -->
    <SearchEngine />
    <!-- 搜索建议 -->
    <Suggestions
      ref="suggestionsRef"
      :keyWord="effectiveKeyword"
      :activeEngine="effectiveEngine"
      :prefix="matchedPrefix ? `${matchedPrefix.prefix} ` : ''"
      @toSearch="toSearch"
    />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { statusStore, setStore } from "@/stores";
import SearchEngine from "@/components/SearchInput/SearchEngine.vue";
import Suggestions from "@/components/SearchInput/Suggestions.vue";
import defaultEngine from "@/assets/defaultEngine.json";

const set = setStore();
const status = statusStore();

// 搜索框配置
const inputTip = import.meta.env.VITE_INPUT_TIP ?? "想要搜点什么";

// 构建前缀 -> 引擎 key 映射表
const prefixEngineMap = {};
Object.entries(defaultEngine).forEach(([key, cfg]) => {
  (cfg.prefixes || []).forEach((p) => {
    prefixEngineMap[p.toLowerCase()] = key;
  });
});

// 解析前缀（如 "gh vite" / "bi 樱花"）
const parseEnginePrefix = (raw) => {
  if (!raw) return null;
  const match = raw.match(/^\s*([a-zA-Z0-9]+)\s+(.*)$/);
  if (!match) return null;
  const prefix = match[1].toLowerCase();
  const engineKey = prefixEngineMap[prefix];
  if (!engineKey) return null;
  return {
    prefix,
    engineKey,
    name: defaultEngine[engineKey].name,
    icon: defaultEngine[engineKey].icon,
    query: match[2],
  };
};

const matchedPrefix = computed(() => parseEnginePrefix(status.searchInputValue));
const effectiveEngine = computed(() => matchedPrefix.value?.engineKey || set.searchEngine);
const effectiveKeyword = computed(() =>
  matchedPrefix.value ? matchedPrefix.value.query : status.searchInputValue,
);
const activeEngineIcon = computed(() => {
  if (matchedPrefix.value) return matchedPrefix.value.icon;
  return set.searchEngine !== "custom"
    ? defaultEngine[set.searchEngine]?.icon || "search"
    : "custom";
});

// 搜索框数据
const searchAllRef = ref(null);
const searchInputRef = ref(null);
const suggestionsRef = ref(null);

// 清空输入并保持聚焦
const clearInput = () => {
  status.setSearchInputValue("");
  searchInputRef.value?.focus();
};

// 关闭搜索框
const closeSearchInput = (check = false) => {
  if (check && !set.autoInputBlur) {
    status.setSiteStatus("focus");
  } else {
    status.setSearchInputValue("");
    status.setSiteStatus("normal");
    searchInputRef.value?.blur();
  }
  status.setEngineChangeStatus(false);
};

// 前往搜索
const toSearch = (val, type = 1) => {
  const rawInput = val?.trim();
  const parsed = type === 1 ? parseEnginePrefix(rawInput) : null;
  const targetEngine = parsed ? parsed.engineKey : effectiveEngine.value;
  const searchValue = parsed ? parsed.query.trim() : rawInput;

  const jumpLink = (url) => {
    if (set.urlJumpType === "href") {
      window.location.href = url;
    } else if (set.urlJumpType === "open") {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (searchValue) {
    const searchFormat = encodeURIComponent(searchValue);
    switch (type) {
      // 默认搜索
      case 1:
        if (targetEngine !== "custom") {
          const engine = defaultEngine[targetEngine];
          jumpLink(engine?.url + searchFormat);
        } else {
          const tpl = set.customEngineUrl || "";
          const finalUrl = tpl.includes("{query}")
            ? tpl.replace(/\{query\}/g, searchFormat)
            : tpl + searchFormat;
          jumpLink(finalUrl);
        }
        break;
      // 快捷翻译
      case 2: {
        const hasTranslation = defaultEngine[targetEngine]?.translation;
        jumpLink(
          hasTranslation
            ? hasTranslation + searchFormat
            : `https://fanyi.baidu.com/#en/zh/${searchFormat}`,
        );
        break;
      }
      // 电子邮件
      case 3:
        window.location.href = `mailto:${searchValue}`;
        break;
      // 直接访问
      case 4: {
        const urlRegex = /^(https?:\/\/)/i;
        const url = urlRegex.test(searchValue) ? searchValue : `https://${searchValue}`;
        jumpLink(url);
        break;
      }
      default:
        break;
    }
    closeSearchInput(true);
  } else {
    if (status.siteStatus === "focus") {
      $message.info("请输入搜索内容", { duration: 1500 });
    }
    status.setSiteStatus("focus");
    searchInputRef.value?.focus();
  }
};

// 搜索框动画结束
const inputAnimationEnd = () => {
  if (set.autoFocus) {
    status.setSiteStatus("focus");
    searchInputRef.value?.focus();
  }
};

// 键盘事件
const pressKeyboard = (event) => {
  if (event.isComposing) return;
  if (event.key === "Escape") {
    closeSearchInput(false);
    return;
  }
  suggestionsRef.value?.keyboardEvents(event);
};

// 更换搜索引擎
const changeEngine = () => {
  status.setSiteStatus("focus", false);
  status.setEngineChangeStatus(!status.engineChangeStatus);
};
</script>

<style lang="scss" scoped>
.search-input {
  position: absolute;
  display: flex;
  flex-direction: row;
  align-items: center;
  max-width: 680px;
  width: calc(100% - 60px);
  transition: width 0.35s linear;
  z-index: 2;
  .mask {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
  }
  .all {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    height: 48px;
    width: 100%;
    border-radius: var(--r-pill);
    color: var(--main-text-color);
    background-color: var(--main-background-color);
    backdrop-filter: blur(22px) saturate(1.4);
    border: 1px solid var(--main-border-color);
    box-shadow: var(--main-box-shadow);
    opacity: 1;
    animation: fade-up-in 0.7s cubic-bezier(0.37, 0.99, 0.36, 1);
    transition:
      transform 0.3s,
      background-color 0.3s,
      box-shadow 0.3s,
      opacity 0.5s;
    z-index: 1;
    .prefix-tag {
      flex-shrink: 0;
      margin-right: 8px;
      padding: 2px 10px;
      border-radius: var(--r-pill);
      font-size: 12px;
      font-weight: 600;
      color: #ffffff;
      background: linear-gradient(135deg, var(--sakura-400), var(--sakura-500));
      box-shadow: 0 2px 8px rgba(240, 98, 146, 0.3);
    }
    .input {
      display: flex;
      justify-content: center;
      height: 100%;
      width: 100%;
      min-width: 0;
      padding: 0;
      margin: 0;
      border: none;
      outline: none;
      background: none;
      font-size: 16px;
      color: var(--main-text-color);
      &::placeholder {
        width: 100%;
        text-align: center;
        color: var(--main-text-soft-color);
        letter-spacing: 2px;
        transition: opacity 0.3s;
      }
    }
    .clear-btn {
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      width: 30px;
      height: 30px;
      border: none;
      border-radius: 50%;
      background: transparent;
      color: var(--main-text-soft-color);
      font-size: 14px;
      transition:
        background-color 0.2s,
        color 0.2s;
      &:hover {
        background-color: var(--main-background-hover-color);
        color: var(--main-text-hover-color);
      }
    }
    .engine,
    .go {
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      height: 100%;
      width: 54px;
      font-size: 20px;
      color: inherit;
      background: none;
      border: none;
      border-radius: var(--r-pill);
      transition:
        background-color 0.3s,
        opacity 0.3s,
        transform 0.2s;
      &:hover {
        background-color: var(--main-background-hover-color);
      }
      &:active {
        transform: scale(0.92);
      }
      @media (max-width: 520px) {
        font-size: 18px;
      }
    }
  }
  &.small {
    width: 260px;
    .all {
      .engine,
      .go {
        opacity: 0;
      }
      .input {
        &::placeholder {
          opacity: 0.7;
        }
      }
      &.focus {
        .engine,
        .go {
          opacity: 1;
        }
      }
    }
    &:hover {
      .all {
        .input {
          &::placeholder {
            opacity: 1;
          }
        }
      }
    }
  }
  &.focus {
    width: calc(100% - 60px);
    .all {
      transform: translateY(-60px);
      background-color: var(--main-input-hover-color);
      box-shadow: var(--sakura-glow), var(--main-box-shadow);
      .input {
        color: var(--main-text-hover-color);
        &::placeholder {
          opacity: 0;
        }
      }
      .engine,
      .go,
      .delete {
        opacity: 1;
        color: var(--main-text-hover-color);
      }
    }
  }
}
</style>

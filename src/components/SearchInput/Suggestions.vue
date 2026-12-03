<template>
  <Transition name="fadeDown" mode="out-in">
    <div
      v-if="
        set.showSuggestions &&
        searchKeyword !== null &&
        status.siteStatus === 'focus' &&
        !status.engineChangeStatus
      "
      class="suggestions"
      :style="{ height: `${suggestionsHeights}px` }"
    >
      <n-scrollbar style="max-height: 45vh">
        <!-- 快捷操作 -->
        <Transition
          name="fade"
          mode="out-in"
          @after-enter="changeSuggestionsHeights"
          @after-leave="changeSuggestionsHeights"
        >
          <div v-if="searchKeyword !== null" class="special-result" ref="specialallResultsRef">
            <!-- 快捷翻译 -->
            <div
              v-if="searchKeywordType === 'text'"
              class="s-result"
              @click.stop="toSearch(keyWord, 2)"
            >
              <SvgIcon iconName="icon-translation-two" />
              <span class="text">快捷翻译：{{ keyWord }}</span>
            </div>
            <!-- 直接访问 -->
            <div
              v-if="searchKeywordType !== 'text'"
              class="s-result"
              @click.stop="toSearch(searchKeyword, searchKeywordType === 'email' ? 3 : 4)"
            >
              <SvgIcon :iconName="`icon-${searchKeywordType === 'email' ? 'email' : 'link'}`" />
              <span class="text">
                {{ searchKeywordType === "email" ? "发送邮件至" : "直接访问" }}：{{ searchKeyword }}
              </span>
            </div>
          </div>
        </Transition>
        <!-- 搜索建议 -->
        <Transition
          name="fade"
          mode="out-in"
          @after-enter="changeSuggestionsHeights"
          @after-leave="changeSuggestionsHeights"
        >
          <div
            v-if="searchKeyword !== null && searchSuggestionsData.length"
            class="all-result"
            ref="allResultsRef"
          >
            <div
              v-for="(item, idx) in searchSuggestionsData"
              :key="item"
              :class="['s-result', { focus: idx === activeIndex }]"
              @mouseenter="activeIndex = idx"
              @click.stop="toSearch(prefix + item, 1)"
            >
              <SvgIcon iconName="icon-search" className="search" />
              <span class="text">{{ item }}</span>
            </div>
          </div>
        </Transition>
      </n-scrollbar>
    </div>
  </Transition>
</template>

<script setup>
import { NScrollbar } from "naive-ui";
import { nextTick, ref, watch } from "vue";
import { statusStore, setStore } from "@/stores";
import { getSearchSuggestions } from "@/api";
import debounce from "@/utils/debounce";
import identifyInput from "@/utils/identifyInput";

const set = setStore();
const status = statusStore();
const emit = defineEmits(["toSearch"]);

// 搜索关键字
const searchKeyword = ref(null);
// 搜索关键字类别
const searchKeywordType = ref("text");
// 搜索建议数据
const searchSuggestionsData = ref([]);
// 当前键盘选中的建议索引（-1 表示未选中）
const activeIndex = ref(-1);
// 标记是否是方向键同步导致的输入变化，避免触发重复请求
const isNavigating = ref(false);
// 防止旧请求覆盖新结果
let latestRequestId = 0;

// 搜索建议元素
const specialallResultsRef = ref(null);
const allResultsRef = ref(null);
// 搜索建议高度
const suggestionsHeights = ref(0);

const props = defineProps({
  keyWord: {
    type: String,
    required: true,
  },
  activeEngine: {
    type: String,
    default: "",
  },
  prefix: {
    type: String,
    default: "",
  },
});

// 搜索框联想
const keywordsSearch = debounce((val) => {
  const searchValue = val?.trim();
  if (!searchValue) {
    searchKeyword.value = null;
    searchSuggestionsData.value = [];
    activeIndex.value = -1;
    return;
  }
  status.setEngineChangeStatus(false);
  searchKeyword.value = searchValue;

  const currentRequestId = ++latestRequestId;
  const engine = props.activeEngine || set.searchEngine;
  getSearchSuggestions(searchValue, engine)
    .then((res) => {
      if (currentRequestId !== latestRequestId) return;
      searchSuggestionsData.value = Array.isArray(res) ? res : [];
      activeIndex.value = -1;
      nextTick().then(() => {
        changeSuggestionsHeights();
      });
    })
    .catch((error) => {
      if (currentRequestId !== latestRequestId) return;
      searchSuggestionsData.value = [];
      activeIndex.value = -1;
      console.warn("处理搜索建议发生错误：", error);
    });
}, 250);

// 响应键盘事件（完全由响应式状态驱动，不直接改 DOM）
const keyboardEvents = (event) => {
  try {
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      const list = searchSuggestionsData.value;
      if (!list.length) return;
      event.preventDefault();
      if (event.key === "ArrowDown") {
        activeIndex.value = activeIndex.value < list.length - 1 ? activeIndex.value + 1 : 0;
      } else {
        activeIndex.value = activeIndex.value > 0 ? activeIndex.value - 1 : list.length - 1;
      }
      isNavigating.value = true;
      status.setSearchInputValue(props.prefix + list[activeIndex.value]);
      return;
    }

    if (event.key === "Enter") {
      const targetVal =
        activeIndex.value >= 0 && searchSuggestionsData.value[activeIndex.value]
          ? props.prefix + searchSuggestionsData.value[activeIndex.value]
          : status.searchInputValue;
      toSearch(targetVal, 1);
    }
  } catch (error) {
    $message.error("出现问题，请尝试重置程序");
    console.error("键盘事件出现错误：", error);
  }
};

// 计算元素高度并改变
const changeSuggestionsHeights = () => {
  try {
    const allResultsHeight = allResultsRef.value?.offsetHeight;
    const specialallResultsHeight = specialallResultsRef.value?.offsetHeight;
    suggestionsHeights.value = (specialallResultsHeight || 0) + (allResultsHeight || 0);
  } catch (error) {
    console.error("计算高度时出现错误：", error);
  }
};

// 触发父组件搜索事件
const toSearch = (val, type = 1) => {
  emit("toSearch", val, type);
};

// 监听搜索框变化
watch(
  () => props.keyWord,
  (val) => {
    if (isNavigating.value) {
      isNavigating.value = false;
      return;
    }
    activeIndex.value = -1;
    if (set.showSuggestions) {
      if (!val?.trim()) {
        searchKeyword.value = null;
        searchSuggestionsData.value = [];
        return;
      }
      searchKeywordType.value = identifyInput(val);
      keywordsSearch(val);
    }
  },
);

defineExpose({ keyboardEvents });
</script>

<style lang="scss" scoped>
.suggestions {
  position: absolute;
  top: -2px;
  left: 0;
  width: 100%;
  max-height: 45vh;
  overflow: hidden;
  color: var(--main-text-color);
  background-color: var(--main-background-light-color);
  backdrop-filter: blur(30px) saturate(1.3);
  border-radius: var(--r-lg);
  border: 1px solid var(--main-border-color);
  box-shadow: var(--main-box-shadow);
  transition:
    height 0.2s ease,
    opacity 0.3s ease,
    transform 0.3s ease;
  z-index: 1;
  :deep(.n-scrollbar-container) {
    mask-image: linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%);
    -webkit-mask-image: linear-gradient(to bottom, #000 0%, #000 90%, transparent 100%);
  }

  .all-result,
  .special-result {
    .s-result {
      cursor: pointer;
      box-sizing: border-box;
      display: flex;
      flex-direction: row;
      align-items: center;
      padding: 10px 16px;
      font-size: 14px;
      transition:
        background-color 0.3s,
        padding-left 0.3s;
      .i-icon {
        opacity: 0.85;
        margin-right: 10px;
        color: var(--sakura-400);
      }
      .text {
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      @media (min-width: 520px) {
        &:hover,
        &.focus {
          background-color: var(--main-background-hover-color);
          padding-left: 22px;
        }
      }
      &:active {
        background-color: var(--main-background-hover-color);
        padding-left: 22px;
      }
    }
  }
}
</style>

<template>
  <!-- 全局配置组件 -->
  <n-config-provider
    :locale="zhCN"
    :date-locale="dateZhCN"
    :theme="naiveTheme"
    :theme-overrides="themeOverrides"
    abstract
    inline-theme-disabled
  >
    <n-dialog-provider>
      <n-notification-provider>
        <n-message-provider :max="2">
          <slot />
          <NaiveProviderContent />
        </n-message-provider>
      </n-notification-provider>
    </n-dialog-provider>
  </n-config-provider>
</template>

<script setup>
import { computed, defineComponent, h, onMounted, onBeforeUnmount, ref } from "vue";
import {
  zhCN,
  dateZhCN,
  darkTheme,
  NConfigProvider,
  NDialogProvider,
  NNotificationProvider,
  NMessageProvider,
  useDialog,
  useNotification,
  useMessage,
} from "naive-ui";
import { setStore } from "@/stores";

const set = setStore();
const systemPrefersDark = ref(false);
let mediaQuery = null;

const handleMediaChange = (e) => {
  systemPrefersDark.value = e.matches;
};

onMounted(() => {
  if (typeof window !== "undefined" && window.matchMedia) {
    mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    systemPrefersDark.value = mediaQuery.matches;
    mediaQuery.addEventListener?.("change", handleMediaChange);
  }
});

onBeforeUnmount(() => {
  mediaQuery?.removeEventListener?.("change", handleMediaChange);
});

const isDark = computed(() => {
  if (set.themeType === "dark") return true;
  if (set.themeType === "auto") return systemPrefersDark.value;
  return false;
});

const naiveTheme = computed(() => (isDark.value ? darkTheme : null));

// 全局主题（浅色与深色均匹配樱花主色）
const themeOverrides = computed(() => ({
  common: {
    fontFamily:
      "system-ui, -apple-system, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
    primaryColor: isDark.value ? "#ffb7c5" : "#e85d8a",
    primaryColorHover: isDark.value ? "#ff8fad" : "#d64878",
    primaryColorSuppl: isDark.value ? "#ffd5e4" : "#f06292",
    primaryColorPressed: "#c9386a",
  },
}));

// 挂载 Naive 组件
const setupNaiveTools = () => {
  window.$notification = useNotification();
  window.$message = useMessage();
  window.$dialog = useDialog();
};

const NaiveProviderContent = defineComponent({
  setup() {
    setupNaiveTools();
  },
  render() {
    return h("div", { className: "main-tools" });
  },
});
</script>

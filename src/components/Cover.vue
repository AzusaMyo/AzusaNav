<template>
  <div :class="status.siteStatus !== 'normal' ? 'cover focus' : 'cover'">
    <!-- 樱花渐变兜底层 —— 即使图片未加载完成，也保留樱花氛围 -->
    <div class="sakura-gradient" />
    <img
      v-if="set.backgroundType !== 5 && bgUrl"
      v-show="bgLoaded"
      :key="bgUrl"
      class="background"
      alt="background"
      :src="bgUrl"
      :style="{ '--blur': set.backgroundBlur + 'px' }"
      @load="imgLoadComplete"
      @error="imgLoadError"
    />
    <Transition name="fade">
      <div v-if="set.showBackgroundGray" class="gray" />
    </Transition>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount, nextTick } from "vue";
import { statusStore, setStore } from "@/stores";
import { getRandomSakuraWallpaper } from "@/api";

const LOCAL_BG_COUNT = 3;

const set = setStore();
const status = statusStore();
const bgUrl = ref("");
const bgLoaded = ref(false);
const hasErrored = ref(false);
const loadTimeout = ref(null);
const emit = defineEmits(["loadComplete"]);

const getLocalBgUrl = (excludeUrl = "") => {
  const candidates = Array.from({ length: LOCAL_BG_COUNT }, (_, i) => `/background/bg${i + 1}.jpg`);
  const filtered = candidates.filter((u) => u !== excludeUrl);
  const pool = filtered.length ? filtered : candidates;
  return pool[Math.floor(Math.random() * pool.length)];
};

const clearLoadTimer = () => {
  if (loadTimeout.value) {
    clearTimeout(loadTimeout.value);
    loadTimeout.value = null;
  }
};

// 赋值壁纸
const setBgUrl = async (forceRandom = false) => {
  clearLoadTimer();
  bgLoaded.value = false;
  hasErrored.value = false;

  const { backgroundType } = set;
  const prevUrl = bgUrl.value;
  let nextUrl = "";

  // 若用户固定了当前壁纸且非手动切换随机类型，直接复用固定地址
  if (!forceRandom && set.pinnedWallpaper && [0, 2, 3, 6].includes(backgroundType)) {
    nextUrl = set.pinnedWallpaper;
  } else {
    switch (backgroundType) {
      case 0:
        nextUrl = getLocalBgUrl(prevUrl);
        break;
      case 1: {
        const isMobile = window.innerWidth < 768;
        nextUrl = `https://api.dujin.org/bing/${isMobile ? "m" : "1920"}.php`;
        break;
      }
      case 2:
        nextUrl = `https://picsum.photos/1920/1080?random=${Date.now()}`;
        break;
      case 3:
        nextUrl = `https://www.dmoe.cc/random.php?t=${Date.now()}`;
        break;
      case 4:
        nextUrl = set.backgroundCustom || getLocalBgUrl();
        break;
      case 5:
        // 樱花渐变 —— 不使用图片
        bgUrl.value = "";
        status.setCurrentBgUrl("");
        return;
      case 6: {
        const url = await getRandomSakuraWallpaper(prevUrl);
        nextUrl = url || "";
        break;
      }
      default:
        nextUrl = getLocalBgUrl();
        break;
    }
  }

  bgUrl.value = nextUrl;
  status.setCurrentBgUrl(nextUrl);

  // 外链壁纸超时兜底（6 秒未加载完成则回退本地壁纸）
  if (nextUrl && /^https?:\/\//i.test(nextUrl)) {
    loadTimeout.value = setTimeout(() => {
      if (!bgLoaded.value) {
        console.warn("外部壁纸加载超时，已回退本地壁纸：", nextUrl);
        hasErrored.value = true;
        const fallback = getLocalBgUrl();
        bgUrl.value = fallback;
        status.setCurrentBgUrl(fallback);
      }
    }, 6000);
  }
};

// 图片加载完成
const imgLoadComplete = () => {
  clearLoadTimer();
  bgLoaded.value = true;
};

// 图片显示失败
const imgLoadError = () => {
  clearLoadTimer();
  console.warn("壁纸加载失败：", bgUrl.value);
  if (hasErrored.value) {
    bgUrl.value = "";
    status.setCurrentBgUrl("");
    return;
  }
  hasErrored.value = true;
  if (set.backgroundType === 4) {
    $message.error("自定义壁纸加载失败，已临时切换回默认");
  }
  const fallback = getLocalBgUrl();
  bgUrl.value = fallback;
  status.setCurrentBgUrl(fallback);
};

// 切换壁纸偏好或自定义链接时清空固定并立即生效
watch(
  () => [set.backgroundType, set.backgroundCustom],
  () => {
    if (set.pinnedWallpaper) {
      set.pinnedWallpaper = "";
    }
    setBgUrl(true);
  },
);

// 手动点击"换一张"
watch(
  () => status.bgRefreshTick,
  () => {
    if (set.pinnedWallpaper) {
      set.pinnedWallpaper = "";
    }
    setBgUrl(true);
  },
);

onMounted(() => {
  status.setImgLoadStatus(true);
  nextTick(() => {
    emit("loadComplete");
  });
  setBgUrl(false);
});

onBeforeUnmount(() => {
  clearLoadTimer();
});
</script>

<style lang="scss" scoped>
.cover {
  width: 100%;
  height: 100%;
  position: relative;
  background-color: var(--body-background-color);
  &.focus {
    .background {
      filter: blur(calc(var(--blur) + 10px)) brightness(0.8);
      transform: scale(1.3);
    }
  }
  .sakura-gradient {
    position: absolute;
    inset: 0;
    background:
      radial-gradient(circle at 15% 20%, rgba(255, 183, 197, 0.55), transparent 55%),
      radial-gradient(circle at 85% 25%, rgba(255, 213, 228, 0.45), transparent 55%),
      radial-gradient(circle at 50% 90%, rgba(255, 143, 173, 0.45), transparent 60%),
      linear-gradient(135deg, #ffe4ec 0%, #ffd5e4 40%, #ffb7c5 100%);
  }
  .background {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    backface-visibility: hidden;
    transform: scale(1.2);
    filter: blur(var(--blur));
    transition:
      filter 0.3s,
      transform 0.3s;
    animation: fade-blur-in 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  }
  .gray {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-image:
      linear-gradient(
        to bottom,
        rgba(30, 14, 26, 0.28) 0%,
        rgba(30, 14, 26, 0.1) 36%,
        rgba(30, 14, 26, 0.14) 72%,
        rgba(30, 14, 26, 0.38) 100%
      ),
      radial-gradient(rgba(45, 31, 44, 0) 20%, rgba(30, 14, 26, 0.36) 100%);
  }
}
</style>

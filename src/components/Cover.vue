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

const getLocalBgUrl = () => {
  const index = Math.floor(Math.random() * LOCAL_BG_COUNT) + 1;
  return `/background/bg${index}.jpg`;
};

const clearLoadTimer = () => {
  if (loadTimeout.value) {
    clearTimeout(loadTimeout.value);
    loadTimeout.value = null;
  }
};

// 赋值壁纸
const setBgUrl = async () => {
  clearLoadTimer();
  bgLoaded.value = false;
  hasErrored.value = false;

  const { backgroundType } = set;
  let nextUrl = "";

  switch (backgroundType) {
    case 0:
      nextUrl = getLocalBgUrl();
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
      bgUrl.value = "";
      return;
    case 6: {
      const url = await getRandomSakuraWallpaper();
      nextUrl = url || "";
      break;
    }
    default:
      nextUrl = getLocalBgUrl();
      break;
  }

  bgUrl.value = nextUrl;

  if (nextUrl && /^https?:\/\//i.test(nextUrl)) {
    loadTimeout.value = setTimeout(() => {
      if (!bgLoaded.value) {
        console.warn("外部壁纸加载超时，已回退本地壁纸：", nextUrl);
        hasErrored.value = true;
        bgUrl.value = getLocalBgUrl();
      }
    }, 6000);
  }
};

const imgLoadComplete = () => {
  clearLoadTimer();
  bgLoaded.value = true;
};

const imgLoadError = () => {
  clearLoadTimer();
  console.warn("壁纸加载失败：", bgUrl.value);
  if (hasErrored.value) {
    bgUrl.value = "";
    return;
  }
  hasErrored.value = true;
  if (set.backgroundType === 4) {
    $message.error("自定义壁纸加载失败，已临时切换回默认");
  }
  bgUrl.value = getLocalBgUrl();
};

watch(
  () => [set.backgroundType, set.backgroundCustom],
  () => {
    setBgUrl();
  },
);

onMounted(() => {
  status.setImgLoadStatus(true);
  nextTick(() => {
    emit("loadComplete");
  });
  setBgUrl();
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
      radial-gradient(rgba(45, 31, 44, 0) 0, rgba(45, 31, 44, 0.45) 100%),
      radial-gradient(rgba(45, 31, 44, 0) 33%, rgba(45, 31, 44, 0.25) 166%);
  }
}
</style>

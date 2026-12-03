<template>
  <Transition name="fadeUp">
    <nav
      v-if="set.showHomeShortcuts && visibleShortcuts.length"
      v-show="status.siteStatus === 'normal'"
      class="home-shortcuts"
      aria-label="常用捷径"
      @click.stop
    >
      <a
        v-for="item in visibleShortcuts"
        :key="item.id"
        class="dock-item"
        :href="normalizeUrl(item.url)"
        :target="set.urlJumpType === 'open' ? '_blank' : '_self'"
        :rel="set.urlJumpType === 'open' ? 'noopener noreferrer' : undefined"
        :title="item.name"
      >
        <span class="dock-icon">
          <img
            :src="getFavicon(item.url)"
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error="onFaviconError"
          />
        </span>
        <span class="dock-name">{{ item.name }}</span>
      </a>
      <button
        v-if="hasMore"
        type="button"
        class="dock-item dock-more"
        title="查看全部捷径"
        aria-label="查看全部捷径"
        @click="status.setSiteStatus('box')"
      >
        <span class="dock-icon">
          <SvgIcon iconName="icon-unfold" />
        </span>
        <span class="dock-name">更多</span>
      </button>
    </nav>
  </Transition>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from "vue";
import { setStore, siteStore, statusStore } from "@/stores";

const set = setStore();
const site = siteStore();
const status = statusStore();

const FALLBACK_FAVICON =
  "data:image/svg+xml;charset=utf-8," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><g fill="#ffb7c5"><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(72 16 16)"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(144 16 16)"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(216 16 16)"/><path d="M16 4C13 7 13.5 10 16 13C18.5 10 19 7 16 4Z" transform="rotate(288 16 16)"/><circle cx="16" cy="16" r="2" fill="#ff8fad"/></g></svg>',
  );

const viewportWidth = ref(typeof window !== "undefined" ? window.innerWidth : 1280);
const handleResize = () => {
  viewportWidth.value = window.innerWidth;
};

onMounted(() => {
  window.addEventListener("resize", handleResize);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", handleResize);
});

const maxVisible = computed(() => {
  if (viewportWidth.value < 480) return 4;
  if (viewportWidth.value < 768) return 6;
  return 8;
});

const visibleShortcuts = computed(() => (site.shortcutData || []).slice(0, maxVisible.value));
const hasMore = computed(() => (site.shortcutData || []).length > maxVisible.value);

const normalizeUrl = (url) => (/^https?:\/\//i.test(url) ? url : `https://${url}`);

const getFavicon = (url) => {
  try {
    const host = new URL(normalizeUrl(url)).hostname;
    if (!host) return FALLBACK_FAVICON;
    return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(host)}.ico`;
  } catch (e) {
    return FALLBACK_FAVICON;
  }
};

const onFaviconError = (e) => {
  if (e.target.src !== FALLBACK_FAVICON) {
    e.target.src = FALLBACK_FAVICON;
  }
};
</script>

<style lang="scss" scoped>
.home-shortcuts {
  position: absolute;
  transform: translateY(92px);
  display: flex;
  flex-wrap: nowrap;
  align-items: center;
  justify-content: center;
  gap: 12px;
  max-width: 680px;
  width: calc(100% - 48px);
  z-index: 1;
  .dock-item {
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    width: 68px;
    padding: 8px 4px;
    border-radius: var(--r-md);
    text-decoration: none;
    color: var(--hero-text-color);
    background: transparent;
    border: none;
    transition: transform 0.22s ease;
    .dock-icon {
      width: 42px;
      height: 42px;
      border-radius: 13px;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: var(--main-background-light-color);
      backdrop-filter: blur(20px) saturate(1.4);
      border: 1px solid var(--main-border-color);
      box-shadow: var(--main-box-shadow);
      color: var(--main-text-color);
      transition:
        background-color 0.25s,
        box-shadow 0.25s,
        transform 0.25s;
      img {
        width: 22px;
        height: 22px;
        border-radius: 5px;
        object-fit: contain;
      }
      .i-icon {
        font-size: 18px;
      }
    }
    .dock-name {
      max-width: 100%;
      font-size: 12px;
      line-height: 1.2;
      text-shadow: var(--hero-text-shadow);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      opacity: 0.92;
    }
    &:hover,
    &:focus-visible {
      outline: none;
      transform: translateY(-3px);
      .dock-icon {
        background-color: var(--main-background-hover-color);
        box-shadow: var(--sakura-glow), var(--main-box-shadow);
      }
    }
    &:active {
      transform: scale(0.95);
    }
  }
  @media (max-width: 520px) {
    gap: 8px;
    transform: translateY(86px);
    .dock-item {
      width: 60px;
      .dock-icon {
        width: 40px;
        height: 40px;
      }
    }
  }
}
</style>

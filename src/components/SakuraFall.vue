<template>
  <!-- 樱花飘落装饰层 —— 多种形态 + 景深层次 + 交互时自动淡化 -->
  <div
    v-if="enabled"
    :class="['sakura-fall', { dimmed: status.siteStatus !== 'normal' }]"
    aria-hidden="true"
  >
    <span
      v-for="(p, i) in petals"
      :key="i"
      :class="['petal', { near: p.near }]"
      :style="{
        left: p.left + 'vw',
        top: p.top + 'vh',
        '--drift': p.drift + 'px',
        animationDelay: p.delay + 's',
        animationDuration: p.duration + 's',
        opacity: p.opacity,
      }"
    >
      <!-- 形态 0：缺口樱花单瓣 -->
      <svg v-if="p.shape === 0" viewBox="0 0 24 24" :width="p.size" :height="p.size">
        <path
          d="M12 2C9 5 5 10 7 16C8.5 19.5 11 21 12 22C13 21 15.5 19.5 17 16C19 10 15 5 12 2C12 4.5 11.4 5.5 12 6.2C12.6 5.5 12 4.5 12 2Z"
          :fill="p.color"
        />
      </svg>
      <!-- 形态 1：斜飘细长花瓣 -->
      <svg v-else-if="p.shape === 1" viewBox="0 0 24 24" :width="p.size" :height="p.size">
        <path
          d="M19 4C13 4 7 8 5 15C4.5 17 6 19.5 8.5 19C15 17.5 19.5 11.5 19 4Z"
          :fill="p.color"
        />
      </svg>
      <!-- 形态 2：五瓣樱花小花 -->
      <svg v-else viewBox="0 0 32 32" :width="p.size" :height="p.size">
        <g :fill="p.color">
          <path d="M16 2C12.5 5 13 9 16 12C19 9 19.5 5 16 2Z" transform="rotate(0 16 16)" />
          <path d="M16 2C12.5 5 13 9 16 12C19 9 19.5 5 16 2Z" transform="rotate(72 16 16)" />
          <path d="M16 2C12.5 5 13 9 16 12C19 9 19.5 5 16 2Z" transform="rotate(144 16 16)" />
          <path d="M16 2C12.5 5 13 9 16 12C19 9 19.5 5 16 2Z" transform="rotate(216 16 16)" />
          <path d="M16 2C12.5 5 13 9 16 12C19 9 19.5 5 16 2Z" transform="rotate(288 16 16)" />
          <circle cx="16" cy="16" r="1.6" fill="#ffd5e4" />
        </g>
      </svg>
    </span>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from "vue";
import { setStore, statusStore } from "@/stores";

const set = setStore();
const status = statusStore();

// 尊重系统减少动态效果偏好
const prefersReducedMotion = ref(false);
let motionQuery = null;
const updateMotionPreference = (e) => {
  prefersReducedMotion.value = e.matches;
};

onMounted(() => {
  if (typeof window !== "undefined" && window.matchMedia) {
    motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotion.value = motionQuery.matches;
    motionQuery.addEventListener?.("change", updateMotionPreference);
  }
});

onBeforeUnmount(() => {
  motionQuery?.removeEventListener?.("change", updateMotionPreference);
});

const enabled = computed(() => set.showSakura !== false && !prefersReducedMotion.value);

const DENSITY_MAP = {
  light: 8,
  normal: 16,
  heavy: 26,
};

const count = computed(() => {
  const base = DENSITY_MAP[set.sakuraDensity] ?? 16;
  if (typeof window === "undefined") return base;
  return window.innerWidth < 768 ? Math.max(6, Math.round(base * 0.55)) : base;
});

const colors = ["#ffb7c5", "#ffc8d4", "#ffd5e4", "#ff9cb5", "#ffe4ec"];
const random = (min, max) => Math.random() * (max - min) + min;

const petals = computed(() => {
  return Array.from({ length: count.value }).map((_, idx) => {
    const near = idx % 5 === 0;
    // 70% 单瓣花瓣，30% 完整小花，更自然
    const shape = idx % 3 === 2 ? 2 : idx % 2;
    return {
      left: random(0, 100),
      top: random(-20, 0),
      size: near ? random(20, 26) : random(12, 19),
      near,
      shape,
      drift: random(-150, 150),
      delay: random(0, 12),
      duration: near ? random(10, 16) : random(14, 24),
      opacity: near ? random(0.65, 0.9) : random(0.45, 0.8),
      color: colors[Math.floor(Math.random() * colors.length)],
    };
  });
});
</script>

<style lang="scss" scoped>
.sakura-fall {
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  overflow: hidden;
  z-index: 0;
  transition: opacity 0.4s ease;
  &.dimmed {
    opacity: 0.32;
  }
  .petal {
    position: absolute;
    display: inline-block;
    will-change: transform, opacity;
    animation: sakura-fall linear infinite;
    &.near {
      filter: blur(0.6px);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
}
</style>

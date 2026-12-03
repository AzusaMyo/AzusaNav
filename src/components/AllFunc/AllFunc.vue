<template>
  <!-- 功能区 -->
  <div
    :class="[
      'main-box',
      { big: status.mainBoxBig, 'box-compact': status.siteStatus === 'box' && !status.mainBoxBig },
    ]"
    @click.stop
    @contextmenu.stop="
      (e) => {
        e.preventDefault();
      }
    "
  >
    <Transition name="fade" mode="out-in">
      <AllBox v-if="status.siteStatus === 'box'" />
      <AllSet v-else-if="status.siteStatus === 'set'" />
    </Transition>
  </div>
</template>

<script setup>
import { defineAsyncComponent } from "vue";
import { statusStore } from "@/stores";

const AllBox = defineAsyncComponent(() => import("@/components/AllFunc/AllBox.vue"));
const AllSet = defineAsyncComponent(() => import("@/components/AllFunc/AllSet.vue"));

const status = statusStore();
</script>

<style lang="scss" scoped>
.main-box {
  position: absolute;
  width: 80%;
  height: 64vh;
  max-width: 1200px;
  background-color: var(--main-background-light-color);
  backdrop-filter: blur(30px) saturate(1.4);
  border: 1px solid var(--main-border-color);
  box-shadow: var(--main-box-shadow);
  color: var(--main-text-color);
  border-radius: var(--r-lg);
  transition:
    opacity 0.3s,
    transform 0.3s,
    margin-top 0.3s,
    height 0.3s,
    box-shadow 0.3s;
  z-index: 2;
  :deep(.all-set) {
    overflow: hidden;
    height: 100%;
    .scrollbar {
      max-height: calc(64vh - 84px);
      transition: max-height 0.3s;
    }
    .set-item {
      width: 100%;
      border-radius: 8px;
      margin-bottom: 12px;
      border: none;
      box-shadow: var(--main-box-shadow);
      --n-color: var(--main-background-light-color);
      .n-card__content,
      .n-card-content {
        display: flex;
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        .desc {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: space-between;
          width: 100%;
          @media (max-width: 720px) {
            flex-direction: column;
            align-items: flex-start;
            .name {
              margin-bottom: 8px;
            }
          }
        }
        .name {
          display: flex;
          flex-direction: column;
          .title {
            font-size: 16px;
          }
          .tip {
            font-size: 13px;
            opacity: 0.8;
          }
        }
        .set {
          width: 200px;
          @media (max-width: 768px) {
            width: 140px;
            min-width: 140px;
          }
        }
      }
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
  :deep(.all-box) {
    overflow: hidden;
    height: 100%;
    .n-tab-pane {
      .scrollbar {
        max-height: calc(64vh - 84px);
      }
      .not-shortcut {
        min-height: calc(64vh - 84px);
      }
      &.no-padding {
        .scrollbar {
          max-height: calc(64vh - 44px);
        }
      }
    }
  }
  &.box-compact {
    height: auto;
    max-height: 64vh;
    :deep(.all-box) {
      height: auto;
      .n-tab-pane {
        .scrollbar {
          max-height: calc(64vh - 120px);
        }
        .not-shortcut {
          min-height: 220px;
        }
      }
    }
  }
  &.big {
    height: 80%;
    max-height: 80vh;
    margin-top: 0 !important;
    :deep(.scrollbar) {
      max-height: calc(80vh - 84px);
    }
  }
  @media (max-width: 478px) {
    height: 60vh;
  }
}
</style>

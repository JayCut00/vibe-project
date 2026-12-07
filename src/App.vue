<script setup lang="ts"></script>

<template>
  <div class="app-shell">
    <div class="ambience" aria-hidden="true">
      <span class="ambience__glow ambience__glow--brass"></span>
      <span class="ambience__glow ambience__glow--jade"></span>
    </div>

    <router-view />
  </div>
</template>

<style scoped>
.app-shell {
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
  overflow-x: clip;
}

.ambience {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}

.ambience__glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.55;
  will-change: transform;
}

.ambience__glow--brass {
  top: -18vmax;
  left: -12vmax;
  width: 48vmax;
  height: 48vmax;
  background: radial-gradient(circle, var(--accent-glow), transparent 68%);
}

.ambience__glow--jade {
  top: 12vmax;
  right: -20vmax;
  width: 42vmax;
  height: 42vmax;
  background: radial-gradient(circle, rgb(79 214 164 / 16%), transparent 70%);
}

@media (prefers-reduced-motion: no-preference) {
  .ambience__glow--brass {
    animation: drift-brass 26s var(--ease-out) infinite alternate;
  }

  .ambience__glow--jade {
    animation: drift-jade 32s var(--ease-out) infinite alternate;
  }
}

@keyframes drift-brass {
  from {
    transform: translate3d(0, 0, 0) scale(1);
  }

  to {
    transform: translate3d(4vmax, 3vmax, 0) scale(1.08);
  }
}

@keyframes drift-jade {
  from {
    transform: translate3d(0, 0, 0) scale(1.05);
  }

  to {
    transform: translate3d(-3vmax, 5vmax, 0) scale(1);
  }
}
</style>

<template>
  <div class="visualizer">
    <main class="visualizer__stage">
      <canvas ref="canvasRef" class="spectrum-canvas" :class="{ 'is-active': isActive }"
        @transitionend="handleTransitionEnd" aria-hidden="true"></canvas>
    </main>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = defineProps({
    audioElement: {
        type: HTMLAudioElement,
        default: null
    },
    isPlaying: {
        type: Boolean,
        default: false
    },
    // 波形播放速度，由父组件传入
    speed: {
        type: Number,
        default: 1
    },
    // 波形起伏幅度，由父组件传入
    dynamics: {
        type: Number,
        default: 1
    },
    // 三组波形各自层数 [WAVE 01, WAVE 02, WAVE 03]，由父组件传入
    waves: {
        type: Array,
        default: () => [6, 6, 6]
    }
});

const MAX_WAVES = 10;
const DEFAULT_WAVES = 6;

// 逻辑坐标系，沿用源项目 viewBox="0 0 1000 300"
const STAGE_WIDTH = 1000;
const STAGE_HEIGHT = 300;
const CENTER_Y = 150;
const SAMPLE_STEP = 4;

// 固定 30fps：视觉上依旧顺滑，绘制开销减半
const FRAME_INTERVAL = 1000 / 30;
// 设备像素比上限，避免 3x 屏把画布放大到 3 倍成本
const MAX_DPR = 2;

// 描边内芯：对应原 .wave__line 的 stroke-width / 主色明度
const CORE_WIDTH = 1.25;
const CORE_LIGHTNESS = 72;
// 发光分层：对应原 drop-shadow 的 blur 半径与颜色，改用 shadowBlur 描边实现，
// 层数越少越快，需要更亮可以往下加
const GLOW_LAYERS = [
    { blur: 2, alpha: 1, lightness: 80 },
    { blur: 6, alpha: 0.9, lightness: 65 },
    { blur: 14, alpha: 0.55, lightness: 58 }
];

// 三组波形的振幅 / 频率 / 相位 / 层间距 / 色相，取值与原组件一致
const groups = [
    { id: "one", amplitude: 34, frequency: 1.25, phase: 0, spread: 65, hueStart: 265, hueRange: 65 },
    { id: "two", amplitude: 30, frequency: 1.65, phase: 1.7, spread: 60, hueStart: 315, hueRange: 70 },
    { id: "three", amplitude: 38, frequency: 1.05, phase: 3.4, spread: 70, hueStart: 185, hueRange: 55 }
];

const canvasRef = ref(null);
// 是否处于显示状态，驱动 canvas 的淡入淡出
const isActive = ref(false);

let ctx = null;
let pixelWidth = 0;
let pixelHeight = 0;
let dpr = 1;

const normalizeWaveCount = value => {
    const count = Number(value);
    if (!Number.isFinite(count)) return DEFAULT_WAVES;
    return Math.min(MAX_WAVES, Math.max(0, Math.round(count)));
};

// 原样复刻 CSS 里按兄弟节点算出的色相位置
const hueOf = (config, index, count) => {
    const position = (index - 1) / Math.max(1, count - 5);
    return config.hueStart + position * config.hueRange;
};

// 波形点生成：三层正弦叠加 + 包络 / 层间距调制，公式与原实现一致
const createWavePoints = (config, time, index, count) => {
    const position = count > 1 ? index / (count - 1) : 0.5;
    const layer = position - 0.5;
    const points = [];

    for (let x = 0; x <= STAGE_WIDTH; x += SAMPLE_STEP) {
        const p = x / STAGE_WIDTH;

        const envelope =
            0.30 +
            0.70 * (
                0.5 +
                0.5 * Math.sin(
                    p * Math.PI * 2 * 1.15 +
                    time * 0.18 +
                    config.phase
                )
            );

        const spacing =
            0.18 +
            0.82 * Math.abs(
                Math.sin(
                    p * Math.PI * 2 * 0.9 +
                    time * 0.12 +
                    config.phase
                )
            );

        const linePhase = config.phase + layer * 0.9;
        const frequency = config.frequency * (1 + layer * 0.06);

        const primary = Math.sin(
            p * Math.PI * 2 * frequency +
            time * 0.9 +
            linePhase
        );

        const secondary = Math.sin(
            p * Math.PI * 2 * frequency * 2.35 -
            time * 0.65 +
            linePhase * 1.6
        );

        const tertiary = Math.sin(
            p * Math.PI * 2 * frequency * 4.1 +
            time * 0.35 +
            linePhase * 2.3
        );

        const signal =
            primary * 0.62 +
            secondary * 0.27 +
            tertiary * 0.11;

        const y =
            CENTER_Y +
            signal * config.amplitude * props.dynamics * envelope +
            layer * config.spread * spacing;

        points.push(x, y);
    }

    return points;
};

// 画布像素尺寸只在容器尺寸变化时同步，避免每帧读布局
const syncCanvasSize = () => {
    const canvas = canvasRef.value;
    if (!canvas) return false;

    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return false;

    dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR);
    const nextWidth = Math.round(rect.width * dpr);
    const nextHeight = Math.round(rect.height * dpr);

    if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
    }

    pixelWidth = nextWidth;
    pixelHeight = nextHeight;
    ctx = canvas.getContext("2d");

    return !!ctx;
};

let waveTime = 0;

const render = () => {
    if (!ctx || !pixelWidth || !pixelHeight) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixelWidth, pixelHeight);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    const scaleX = pixelWidth / STAGE_WIDTH;
    const scaleY = pixelHeight / STAGE_HEIGHT;

    groups.forEach((config, groupIndex) => {
        const count = normalizeWaveCount(props.waves?.[groupIndex]);

        for (let i = 0; i < count; i += 1) {
            const hue = hueOf(config, i, count);
            const points = createWavePoints(config, waveTime, i, count);

            ctx.beginPath();
            for (let p = 0; p < points.length; p += 2) {
                const x = points[p] * scaleX;
                const y = points[p + 1] * scaleY;

                if (p === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            }

            // 同一条路径分层描边，用 shadowBlur 代替 SVG 的多重 drop-shadow
            ctx.strokeStyle = `hsl(${hue}, 100%, ${CORE_LIGHTNESS}%)`;
            ctx.lineWidth = CORE_WIDTH * dpr;

            for (let g = 0; g < GLOW_LAYERS.length; g += 1) {
                const layer = GLOW_LAYERS[g];
                ctx.shadowColor = `hsla(${hue}, 100%, ${layer.lightness}%, ${layer.alpha})`;
                ctx.shadowBlur = layer.blur * dpr;
                ctx.stroke();
            }

            ctx.shadowBlur = 0;
            ctx.shadowColor = "transparent";
        }
    });
};

let rafId = 0;
let lastFrameTs = 0;
let running = false;

const frame = ts => {
    rafId = requestAnimationFrame(frame);

    if (lastFrameTs && ts - lastFrameTs < FRAME_INTERVAL - 1) return;

    const delta = lastFrameTs ? Math.min((ts - lastFrameTs) / 1000, 0.1) : 0;
    lastFrameTs = ts;
    waveTime += delta * props.speed;

    render();
};

const start = () => {
    if (running) return;
    running = true;
    lastFrameTs = 0;
    rafId = requestAnimationFrame(frame);
};

const stop = () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
};

// 清空画布：暂停时不保留任何线条残留
const clear = () => {
    if (!ctx || !pixelWidth || !pixelHeight) return;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixelWidth, pixelHeight);
};

// 淡出结束后再擦除位图：过渡期间保留最后一帧，过渡完成才真正清空
const handleTransitionEnd = () => {
    if (isActive.value) return;
    clear();
};

// 只在播放中且页面可见时跑动画；其余情况停帧，靠 opacity 过渡淡出
const syncRunning = () => {
    const visible = typeof document === "undefined" || !document.hidden;
    const active = props.isPlaying && visible;

    isActive.value = active;

    if (active) {
        // 先画一帧，让淡入从有内容的画面开始
        if (!running) render();
        start();
    } else {
        stop();
    }
};

let resizeObserver = null;

onMounted(() => {
    syncCanvasSize();
    syncRunning();

    resizeObserver = new ResizeObserver(() => {
        if (!syncCanvasSize()) return;
        // 尺寸变化会清空位图，播放中补一帧；暂停中保持空白
        if (running) render();
    });

    if (canvasRef.value) resizeObserver.observe(canvasRef.value);

    document.addEventListener("visibilitychange", syncRunning);
});

onBeforeUnmount(() => {
    stop();

    if (resizeObserver) {
        resizeObserver.disconnect();
        resizeObserver = null;
    }

    document.removeEventListener("visibilitychange", syncRunning);
});

watch(() => props.isPlaying, syncRunning);

// 层数 / 速度 / 幅度由播放中的每帧直接读取，暂停时不重绘，避免误显线条
</script>

<style scoped>
.visualizer,
.visualizer * {
    box-sizing: border-box;
}

.visualizer {
    width: 100%;
    /* 绘制范围与页面其余部分隔离，减少整页重绘 */
    contain: paint;
}

.visualizer__stage {
    aspect-ratio: 1000 / 320;
    width: 100%;
    display: block;
    overflow: hidden;
}

.spectrum-canvas {
    width: 100%;
    height: 100%;
    display: block;
    /* 出现 / 隐藏过渡：仅动合成层透明度，不触发重绘 */
    opacity: 0;
    transform: translateZ(0);
    transition: opacity 0.45s ease;
    will-change: opacity;
}

.spectrum-canvas.is-active {
    opacity: 1;
}

@media (prefers-reduced-motion: reduce) {
    .spectrum-canvas {
        transition-duration: 0.01s;
    }
}
</style>

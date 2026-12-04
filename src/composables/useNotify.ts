import { reactive } from "vue";

/**
 * 全局通知服务：模块级状态 + 命令式 API，可在组件、store、router 守卫中直接调用。
 * 渲染由 components/base/NotificationHost.vue 承担，宿主统一挂在 App.vue 根节点。
 */

export type NotifyTone =
  | "success"
  | "error"
  | "warning"
  | "info"
  | "loading"
  | "primary";
export type NotifyPlacement = "topLeft" | "topCenter" | "topRight";

export interface NotifyItem {
  id: number;
  title: string;
  desc?: string;
  icon?: string;
  tone: NotifyTone;
  /** 存活秒数，0 表示不自动关闭 */
  duration: number;
  closable: boolean;
  placement: NotifyPlacement;
  /** 分组键：同键的重复通知复用同一条，不再新增 */
  key: string;
  onClick?: () => void;
}

export interface NotifyOptions {
  desc?: string;
  icon?: string;
  /** 存活秒数，0 表示常驻 */
  duration?: number;
  closable?: boolean;
  placement?: NotifyPlacement;
  /** 自定义分组键；不传时按 tone + title + desc 归并 */
  key?: string;
  onClick?: () => void;
}

const DEFAULT_ICONS: Record<NotifyTone, string> = {
  success: "✓",
  error: "✕",
  warning: "⚠",
  info: "ℹ",
  primary: "✦",
  loading: "⚪",
};

export const notifyState = reactive({
  items: [] as NotifyItem[],
  duration: 2.5,
  maxCount: 3,
});

const timers = new Map<number, ReturnType<typeof setTimeout>>();
let seed = 0;

const clearTimer = (id: number) => {
  const timer = timers.get(id);
  if (timer) {
    clearTimeout(timer);
    timers.delete(id);
  }
};

/** 关闭指定通知；不传 id 时关闭全部 */
export const closeNotify = (id?: number) => {
  if (id === undefined) {
    notifyState.items.forEach((item) => clearTimer(item.id));
    notifyState.items = [];
    return;
  }
  clearTimer(id);
  const index = notifyState.items.findIndex((item) => item.id === id);
  if (index > -1) notifyState.items.splice(index, 1);
};

/** 按定位统计当前仍在显示（未开始退场）的自动关闭条目 */
const liveCountOf = (placement: NotifyPlacement) =>
  notifyState.items.filter(
    (row) => row.placement === placement && row.duration > 0,
  ).length;

const push = (tone: NotifyTone, title: string, options: NotifyOptions = {}) => {
  const placement = options.placement ?? "topCenter";
  const key = options.key ?? `${tone}|${title}|${options.desc ?? ""}`;

  // 重复触发的同一条通知：复用已有条目，只刷新文案与存活时间。
  // 不再新增 DOM 节点，因此连续点击不会堆积，也不会出现入场与退场动画同时播放
  const exist = notifyState.items.find((row) => row.key === key);
  if (exist) {
    const duration = options.duration ?? exist.duration;
    exist.title = title;
    exist.desc = options.desc;
    exist.icon = options.icon ?? DEFAULT_ICONS[tone];
    exist.tone = tone;
    exist.duration = duration;
    exist.closable = options.closable ?? exist.closable;
    if (options.onClick) exist.onClick = options.onClick;
    clearTimer(exist.id);
    if (duration > 0) {
      timers.set(
        exist.id,
        setTimeout(() => closeNotify(exist.id), duration * 1000),
      );
    }
    return () => closeNotify(exist.id);
  }

  const id = ++seed;
  const item: NotifyItem = {
    id,
    title,
    desc: options.desc,
    icon: options.icon ?? DEFAULT_ICONS[tone],
    tone,
    duration: options.duration ?? notifyState.duration,
    closable: options.closable ?? true,
    placement,
    key,
    onClick: options.onClick,
  };

  notifyState.items.push(item);
  // 超出上限时挤掉同一定位层里最早的（常驻项不参与挤出，按定位层分别计数）
  while (liveCountOf(placement) > notifyState.maxCount) {
    const oldest = notifyState.items.find(
      (row) =>
        row.placement === placement && row.duration > 0 && row.id !== id,
    );
    if (!oldest) break;
    closeNotify(oldest.id);
  }

  if (item.duration > 0) {
    timers.set(
      id,
      setTimeout(() => closeNotify(id), item.duration * 1000),
    );
  }

  return () => closeNotify(id);
};

export const notify = {
  /** 全局默认配置：duration 秒，maxCount 同屏条数 */
  config(options: { duration?: number; maxCount?: number } = {}) {
    if (typeof options.duration === "number")
      notifyState.duration = options.duration;
    if (typeof options.maxCount === "number")
      notifyState.maxCount = options.maxCount;
  },
  success: (title: string, options?: NotifyOptions) =>
    push("success", title, options),
  error: (title: string, options?: NotifyOptions) =>
    push("error", title, options),
  warning: (title: string, options?: NotifyOptions) =>
    push("warning", title, options),
  /** 兼容旧写法的别名 */
  warn: (title: string, options?: NotifyOptions) =>
    push("warning", title, options),
  info: (title: string, options?: NotifyOptions) =>
    push("info", title, options),
  loading: (title: string, options?: NotifyOptions | number) => {
    // 兼容旧写法 notify.loading(text, 0) 与新的 options 写法
    const opts: NotifyOptions =
      typeof options === "number" ? { duration: options } : (options ?? {});
    return push("loading", title, { duration: 0, closable: false, ...opts });
  },
  /** 结构化调用：notification.open({ message, description, placement, duration, icon, onClick }) */
  open(options: {
    message: string;
    description?: string;
    placement?: NotifyPlacement;
    duration?: number;
    icon?: string;
    key?: string;
    onClick?: () => void;
    tone?: NotifyTone;
  }) {
    return push(options.tone ?? "primary", options.message, {
      desc: options.description,
      placement: options.placement,
      duration: options.duration,
      icon: options.icon,
      key: options.key,
      onClick: options.onClick,
      closable: true,
    });
  },
  close: closeNotify,
  destroy: () => closeNotify(),
};

export default notify;

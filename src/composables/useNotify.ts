import { reactive } from 'vue';

/**
 * 全局通知服务：模块级状态 + 命令式 API，可在组件、store、router 守卫中直接调用。
 * 渲染由 components/base/NotificationHost.vue 承担，宿主统一挂在 App.vue 根节点。
 */

export type NotifyTone = 'success' | 'error' | 'warning' | 'info' | 'loading' | 'primary';
export type NotifyPlacement = 'topLeft' | 'topCenter' | 'topRight';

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
    onClick?: () => void;
}

export interface NotifyOptions {
    desc?: string;
    icon?: string;
    /** 存活秒数，0 表示常驻 */
    duration?: number;
    closable?: boolean;
    placement?: NotifyPlacement;
    onClick?: () => void;
}

const DEFAULT_ICONS: Record<NotifyTone, string> = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ',
    primary: '✦',
    loading: ''
};

export const notifyState = reactive({
    items: [] as NotifyItem[],
    duration: 2.5,
    maxCount: 3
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

const push = (tone: NotifyTone, title: string, options: NotifyOptions = {}) => {
    const id = ++seed;
    const item: NotifyItem = {
        id,
        title,
        desc: options.desc,
        icon: options.icon ?? DEFAULT_ICONS[tone],
        tone,
        duration: options.duration ?? notifyState.duration,
        closable: options.closable ?? true,
        placement: options.placement ?? 'topCenter',
        onClick: options.onClick
    };

    notifyState.items.push(item);
    // 超出上限时挤掉最早的（常驻项不参与挤出）
    while (notifyState.items.filter((row) => row.duration > 0).length > notifyState.maxCount) {
        const oldest = notifyState.items.find((row) => row.duration > 0);
        if (!oldest || oldest.id === id) break;
        closeNotify(oldest.id);
    }

    if (item.duration > 0) {
        timers.set(
            id,
            setTimeout(() => closeNotify(id), item.duration * 1000)
        );
    }

    return () => closeNotify(id);
};

export const notify = {
    /** 全局默认配置：duration 秒，maxCount 同屏条数 */
    config(options: { duration?: number; maxCount?: number } = {}) {
        if (typeof options.duration === 'number') notifyState.duration = options.duration;
        if (typeof options.maxCount === 'number') notifyState.maxCount = options.maxCount;
    },
    success: (title: string, options?: NotifyOptions) => push('success', title, options),
    error: (title: string, options?: NotifyOptions) => push('error', title, options),
    warning: (title: string, options?: NotifyOptions) => push('warning', title, options),
    /** 兼容旧写法的别名 */
    warn: (title: string, options?: NotifyOptions) => push('warning', title, options),
    info: (title: string, options?: NotifyOptions) => push('info', title, options),
    loading: (title: string, options?: NotifyOptions | number) => {
        // 兼容旧写法 notify.loading(text, 0) 与新的 options 写法
        const opts: NotifyOptions = typeof options === 'number' ? { duration: options } : options ?? {};
        return push('loading', title, { duration: 0, closable: false, ...opts });
    },
    /** 结构化调用：notification.open({ message, description, placement, duration, icon, onClick }) */
    open(options: {
        message: string;
        description?: string;
        placement?: NotifyPlacement;
        duration?: number;
        icon?: string;
        onClick?: () => void;
        tone?: NotifyTone;
    }) {
        return push(options.tone ?? 'primary', options.message, {
            desc: options.description,
            placement: options.placement,
            duration: options.duration,
            icon: options.icon,
            onClick: options.onClick,
            closable: true
        });
    },
    close: closeNotify,
    destroy: () => closeNotify()
};

export default notify;

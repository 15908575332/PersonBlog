/* ----

# Pio Plugin
# By: Dreamer-Paul
# Modify: journey-ad
# Last Update: 2021.5.4

一个支持更换 Live2D 模型的 Typecho 插件。

本代码为奇趣保罗原创，并遵守 GPL 2.0 开源协议。欢迎访问我的博客：https://paugram.com

---- */

// 悬停提示文案模板（content.custom 使用）
const PIO_HOVER_TEXT = {
  read: text => `想阅读 「${text}」 这篇文章吗？`,
  link: text => `想前往 「${text}」 这个链接吗？`,
  chart: text => `想联系我 「${text}」 吗？`,
  music: text => `想听听 「${text}」 这首音乐吗？`,
  look: text => `想查看 「${text}」 吗？`,
  album: text => `想查看 「${text}」 这个相册吗？`,
  custom: text => `${text}`
};

// 元素指令文案模板（data-pio-type / type 使用）
const PIO_DIRECTIVE_TEXT = Object.assign({}, PIO_HOVER_TEXT, {
  contact: text => `想联系我 「${text}」 吗？`,
  default: text => `${text}`
});

// 分时段问候：取第一个满足 hour <= 边界的文案
const PIO_GREETINGS = [
  [5, '你是夜猫子呀？这么晚还不睡觉，明天起的来嘛'],
  [8, '早上好！'],
  [11, '上午好！工作顺利嘛，不要久坐，多起来走动走动哦！'],
  [13, '中午了，工作了一个上午，现在是午餐时间！'],
  [17, '午后很容易犯困呢，今天的运动目标完成了吗？'],
  [19, '傍晚了！窗外夕阳的景色很美丽呢，最美不过夕阳红~'],
  [21, '晚上好，今天过得怎么样？'],
  [23, '已经这么晚了呀，早点休息吧，晚安~']
];

const PIO_STORAGE_KEY = 'posterGirl';
const PIO_POSITION_KEY = 'posterGirlPosition';

// 隐私模式下 localStorage 可能抛错，统一兜底
const pioStorage = {
  read: key => {
    try {
      return localStorage.getItem(key);
    } catch (err) {
      return null;
    }
  },
  write: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (err) {
      /* 写入失败（隐私模式等）忽略，不影响看板娘使用 */
    }
  }
};

// 文本标识选择器：data-pio-title / data-pio-text / data-tip 三种写法等价，
// 值可直接来自 Vue 变量渲染（如 :data-pio-title="module.nav_btn_title"）
const PIO_MARK_SELECTOR = '[data-pio-title],[data-pio-text],[data-tip]';

/**
 * 取展示文本，取值顺序（命中即返回，不再继续往下找）：
 *   1. 节点自身标识
 *   2. 后代中第一个带标识的元素（hover 绑在 <a>、标识写在内部标题 <p> 上时走这条）
 *   3. 最近的带标识祖先（标识写在卡片根节点、hover 绑在内部元素时走这条）
 *   4. 以上都没有 → 回退 innerText
 */
const pioPickText = node => {
  if (!node) return '';

  const readMark = element => {
    const dataset = (element && element.dataset) || {};
    return (dataset.pioTitle || dataset.pioText || dataset.tip || '').trim();
  };

  // 1. 节点自身标识
  let marked = readMark(node);

  // 2. 后代：按文档顺序取第一个带标识的元素
  if (!marked && node.querySelector) {
    marked = readMark(node.querySelector(PIO_MARK_SELECTOR));
  }

  // 3. 最近祖先：closest 含自身，此处自身已确认无标识，等价于向上查找
  if (!marked && node.closest) {
    marked = readMark(node.closest(PIO_MARK_SELECTOR));
  }

  // 4. 兜底：元素可见文本（会把多个子元素文字拼在一起，故只是最后手段）
  return marked || (node.innerText || '').trim();
};

class Paul_Pio {
  constructor(prop) {
    const that = this;
    const content = prop.content || {};
    const models = Array.isArray(prop.model) ? prop.model : [prop.model];

    const current = {
      idol: 0,
      menu: document.querySelector('.pio-container .pio-action'),
      canvas: document.getElementById('pio'),
      body: document.querySelector('.pio-container'),
      root: `${location.protocol}//${location.hostname}/`
    };

    let renderTimer = null;

    /* - 方法 */
    const modules = {
      // 更换模型
      idol: () => {
        current.idol = current.idol < models.length - 1 ? current.idol + 1 : 0;
        return current.idol;
      },
      // 创建内容
      create: (tag, options) => {
        const element = document.createElement(tag);
        if (options && options.class) element.className = options.class;
        return element;
      },
      // 随机内容
      rand: arr => arr[Math.floor(Math.random() * arr.length)],
      // 创建对话框方法
      render: text => {
        if (Array.isArray(text)) {
          dialog.innerHTML = modules.rand(text);
        } else if (typeof text === 'string') {
          dialog.innerHTML = text;
        } else {
          dialog.innerHTML = '输入内容出现问题了 X_X';
        }

        dialog.classList.add('active');

        clearTimeout(renderTimer);
        renderTimer = setTimeout(() => dialog.classList.remove('active'), 3000);
      },
      // 移除方法
      destroy: () => {
        that.initHidden();
        pioStorage.write(PIO_STORAGE_KEY, 0);
      },
      // 是否为移动设备
      isMobile: () => window.innerWidth < 500 || /mobile|android|ios/i.test(window.navigator.userAgent),
      // 随机播放当前模型的一个动作；模型没有动作时返回 false
      playMotion: () => {
        const manager = that.model && that.model.internalModel && that.model.internalModel.motionManager;
        const definitions = (manager && manager.definitions) || {};
        const groups = Object.keys(definitions).filter(group => definitions[group] && definitions[group].length);

        if (!groups.length) return false;

        const group = modules.rand(groups);
        that.model.motion(group, Math.floor(Math.random() * definitions[group].length));

        return true;
      },
      // 按元素上的 data-pio-* 指令展示提示
      showByDirective: element => {
        const getAttr = name => element.getAttribute(name);

        // 提取提示文本：属性优先，其次取元素内的大标题
        const text = getAttr('data-pio-text') || getAttr('text') || pioPickText(element);

        // 提取提示类型，默认为 default
        const type = getAttr('data-pio-type') || getAttr('type') || 'default';

        if (!text) return;

        const template = PIO_DIRECTIVE_TEXT[type] || PIO_DIRECTIVE_TEXT.default;
        modules.render(template(text));
      }
    };
    this.modules = modules;
    this.destroy = modules.destroy;

    // 拖拽结束后的那次 click 需忽略：既避免触发对话，也避免关闭态拖动头像被判定为点击展开
    let suppressClick = false;

    // 拖拽位移量（相对视口左上角基准）；开关时需要就地归零，故提到外层共享
    const pos = { x: 0, y: 0 };
    // 是否已把定位基准锁成 left/top=0 + transform（锁定后才是拖拽坐标系）
    let positionLocked = false;

    // 开关模型时统一回到左下角：清位置记忆 + 清掉拖拽写入的内联定位，交还 CSS 默认左下角
    const resetPosition = () => {
      pos.x = 0;
      pos.y = 0;
      // 锁定解除后，旧的 draggable 闭包（resize/ResizeObserver）不再改写位置
      positionLocked = false;
      pioStorage.write(PIO_POSITION_KEY, '{}');

      if (!current.body) return;

      current.body.style.left = '';
      current.body.style.top = '';
      current.body.style.right = '';
      current.body.style.bottom = '';
      current.body.style.transform = '';
    };

    const elements = {
      home: modules.create('span', { class: 'pio-home' }),
      skin: modules.create('span', { class: 'pio-skin' }),
      motion: modules.create('span', { class: 'pio-motion' }),
      physics: modules.create('span', { class: 'pio-physics' }),
      night: modules.create('span', { class: 'pio-night' }),
      close: modules.create('span', { class: 'pio-close' }),
      show: modules.create('div', { class: 'pio-show' })
    };

    const dialog = modules.create('div', { class: 'pio-dialog' });
    current.body.appendChild(dialog);
    current.body.appendChild(elements.show);

    /* - 提示操作 */
    const action = {
      // 欢迎
      welcome: () => {
        if (document.referrer && document.referrer.indexOf(current.root) === -1) {
          const referrer = document.createElement('a');
          referrer.href = document.referrer;

          modules.render(
            content.referer
              ? content.referer.replace(/%t/, `“${referrer.hostname}”`)
              : `欢迎来自 “${referrer.hostname}” 的朋友！`
          );
        } else if (prop.tips) {
          const hour = new Date().getHours();
          const greeting = PIO_GREETINGS.find(item => hour <= item[0]);

          modules.render(greeting ? greeting[1] : '奇趣保罗说：这个是无法被触发的吧，哈哈');
        } else {
          modules.render(content.welcome || '欢迎来到本站！');
        }
      },
      // 触摸
      touch: () => {
        current.canvas.onclick = () => {
          modules.render(content.touch || ['你在干什么？', '再摸我就报警了！', 'HENTAI!', '不可以这样欺负我啦！']);
          // 模型没有 HitAreas，点击命中回调不会触发，动作改由这里统一播放
          modules.playMotion();
        };
      },
      // 右侧按钮
      buttons: () => {
        // 返回首页
        elements.home.onclick = () => {
          const [protocol, , host] = current.root.split('/');
          const link = protocol && host ? `${protocol}//${host}` : current.root;
          const port = content.homePort ? `:${content.homePort}` : '';

          location.href = content.homeLink || `${link}${port}`;
        };
        elements.home.onmouseover = () => {
          modules.render(content.home || '点击这里回到首页！');
        };
        current.menu.appendChild(elements.home);

        // 更换模型
        elements.skin.onclick = () => {
          that.model = loadlive2d('pio', models[modules.idol()], model => {
            prop.onModelLoad && prop.onModelLoad(model);
            // 新模型物理默认是开启的，按钮状态同步复位
            elements.physics.classList.remove('off');
            modules.render(content.skin && content.skin[1] ? content.skin[1] : '新衣服真漂亮~');
          });
        };
        elements.skin.onmouseover = () => {
          modules.render(content.skin && content.skin[0] ? content.skin[0] : '想看看我的新衣服吗？');
        };
        if (models.length > 1) current.menu.appendChild(elements.skin);

        // 播放动作：组名可能为空字符串，按当前模型实际定义取组
        elements.motion.onclick = () => {
          if (!modules.playMotion()) {
            modules.render('这个模型没有可播放的动作呢');
            return;
          }

          modules.render(content.motion && content.motion[1] ? content.motion[1] : '看我的新动作~');
        };
        elements.motion.onmouseover = () => {
          modules.render(content.motion && content.motion[0] ? content.motion[0] : '想看我做个小动作吗？');
        };
        current.menu.appendChild(elements.motion);

        // 物理效果开关：模型自带 physics，可在毛发/服饰飘动之间切换
        // 当前 pixi-live2d-display 构建的 InternalModel 没有 physicsEnabled 字段，
        // 其 update() 直接调用 this.physics.evaluate()，故改用置空/还原 physics 实例来开关
        elements.physics.onclick = () => {
          const internal = that.model && that.model.internalModel;

          if (!internal) {
            modules.render('模型还没准备好呢');
            return;
          }

          if (!internal._pioPhysics) internal._pioPhysics = internal.physics;

          if (!internal._pioPhysics) {
            modules.render('这个模型没有物理效果呢');
            return;
          }

          const enabled = !internal.physics;
          internal.physics = enabled ? internal._pioPhysics : null;

          elements.physics.classList.toggle('off', !enabled);

          const tips = content.physics || [];
          modules.render(enabled ? tips[0] || '物理效果已开启~' : tips[1] || '物理效果已关闭~');
        };
        elements.physics.onmouseover = () => {
          modules.render('点击可以开关飘动的物理效果');
        };
        current.menu.appendChild(elements.physics);

        // 夜间模式（支持传入函数，也兼容历史的字符串脚本写法）
        if (prop.night) {
          elements.night.onclick = () => {
            if (typeof prop.night === 'function') {
              prop.night();
            } else {
              eval(prop.night);
            }
          };
          elements.night.onmouseover = () => {
            modules.render('夜间点击这里可以保护眼睛呢');
          };
          current.menu.appendChild(elements.night);
        }

        // 关闭看板娘
        elements.close.onclick = () => {
          modules.destroy();
        };
        elements.close.onmouseover = () => {
          modules.render(content.close || 'QWQ 下次再见吧~');
        };
        current.menu.appendChild(elements.close);
      },
      // 自定义内容
      custom: () => {
        (content.custom || []).forEach(item => {
          const template = PIO_HOVER_TEXT[item.type || 'default'];

          // 未配置已知类型时，回退到固定 text 文案
          if (!template && !item.text) return;

          document.querySelectorAll(item.selector).forEach(node => {
            node.onmouseover = function () {
              if (!template) {
                modules.render(item.text);
                return;
              }

              modules.render(template(pioPickText(this)));
            };
          });
        });
      }
    };

    this.action = action;

    /* - 运行 */
    const begin = {
      static: () => {
        current.body.classList.add('static');
      },
      fixed: () => {
        action.touch();
        action.buttons();
      },
      draggable: () => {
        action.touch();
        action.buttons();

        const body = current.body;
        const canvas = current.canvas;

        const applyPosition = () => {
          if (!positionLocked) return;
          body.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
        };

        // 把定位基准锁到视口左上角，避免 left/right 对齐类与 pio_refresh_style 干扰拖拽坐标
        const lockOrigin = () => {
          // 容器由 pio_sdk4 在 DOMContentLoaded 时创建，此时对齐类还是默认的 right，
          // 而 load.js 要到 window.onload 才切到 left。刷新时构造发生在这中间，
          // 测到的自然位置在视口右侧，会被当成初始位移锁死在右下角。
          // 因此统一按左对齐测量，保证刷新后仍停靠左下角。
          body.classList.remove('right');
          body.classList.add('left');

          const before = body.getBoundingClientRect();

          body.style.left = '0px';
          body.style.top = '0px';
          body.style.right = 'auto';
          body.style.bottom = 'auto';
          body.style.transform = 'none';

          const base = body.getBoundingClientRect();

          return {
            offsetX: base.left,
            offsetY: base.top,
            naturalX: before.left - base.left,
            naturalY: before.top - base.top
          };
        };

        const origin = lockOrigin();
        positionLocked = true;

        const readStoredPosition = () => {
          try {
            const parsed = JSON.parse(pioStorage.read(PIO_POSITION_KEY));
            return parsed && typeof parsed.x === 'number' && typeof parsed.y === 'number' ? parsed : null;
          } catch (err) {
            return null;
          }
        };

        const clampPosition = () => {
          if (!positionLocked) return;
          const minX = -origin.offsetX;
          const minY = -origin.offsetY;
          const maxX = Math.max(minX, window.innerWidth - body.offsetWidth - origin.offsetX);
          const maxY = Math.max(minY, window.innerHeight - body.offsetHeight - origin.offsetY);

          pos.x = Math.min(Math.max(pos.x, minX), maxX);
          pos.y = Math.min(Math.max(pos.y, minY), maxY);
        };

        const stored = readStoredPosition();
        pos.x = stored ? stored.x : origin.naturalX;
        pos.y = stored ? stored.y : origin.naturalY;

        clampPosition();
        applyPosition();

        body.onmousedown = function (downEvent) {
          if (downEvent.button !== 0) return;
          if (downEvent.target.closest && downEvent.target.closest('.pio-action')) return;

          const startX = downEvent.clientX;
          const startY = downEvent.clientY;
          const startPos = { x: pos.x, y: pos.y };
          let moved = false;

          const move = moveEvent => {
            const deltaX = moveEvent.clientX - startX;
            const deltaY = moveEvent.clientY - startY;

            // 位移超过阈值才判定为拖拽，避免影响单击交互
            if (!moved) {
              if (Math.abs(deltaX) + Math.abs(deltaY) < 4) return;
              moved = true;
              body.classList.add('active');
            }

            pos.x = startPos.x + deltaX;
            pos.y = startPos.y + deltaY;
            clampPosition();
            applyPosition();
          };

          const stop = () => {
            document.removeEventListener('mousemove', move);
            body.classList.remove('active');

            if (moved) {
              suppressClick = true;
              // 兜底：若浏览器未派发后续 click，下一轮清空，避免吃掉下一次正常点击
              setTimeout(() => {
                suppressClick = false;
              }, 0);
              pioStorage.write(PIO_POSITION_KEY, JSON.stringify(pos));
            }
          };

          document.addEventListener('mousemove', move);
          document.addEventListener('mouseup', stop, { once: true });
        };

        // 拖动结束的那次 click 不触发点击对话
        const originalClick = canvas.onclick;
        canvas.onclick = event => {
          if (suppressClick) {
            suppressClick = false;
            return;
          }
          if (originalClick) originalClick.call(canvas, event);
        };

        // 视口或立绘尺寸变化后重新收敛，避免停在屏幕外
        window.addEventListener('resize', () => {
          clampPosition();
          applyPosition();
        });

        if (window.ResizeObserver) {
          new ResizeObserver(() => {
            clampPosition();
            applyPosition();
          }).observe(body);
        }
      }
    };

    // 运行
    this.init = onlyText => {
      if (prop.hidden && modules.isMobile()) return;

      // 每次展开都回到左下角，不沿用上次拖拽位置
      resetPosition();

      if (!onlyText) {
        action.welcome();
        that.model = loadlive2d('pio', models[0], model => {
          prop.onModelLoad && prop.onModelLoad(model);
        });
      }

      switch (prop.mode) {
        case 'static':
          begin.static();
          break;
        case 'fixed':
          begin.fixed();
          break;
        case 'draggable':
          begin.draggable();
          break;
      }

      if (content.custom) action.custom();
    };

    // 隐藏状态
    this.initHidden = () => {
      // 关闭时无论模型在哪，一律回到左下角
      resetPosition();
      current.body.classList.add('hidden');
      dialog.classList.remove('active');

      elements.show.onclick = () => {
        // 关闭态拖动头像松手会派发 click，此时只记位置不展开模型
        if (suppressClick) {
          suppressClick = false;
          return;
        }

        current.body.classList.remove('hidden');
        pioStorage.write(PIO_STORAGE_KEY, 1);
        that.init();
      };
    };

    // 首次访问默认关闭（停在左下角头像态）；仅当用户上次主动展开过（存储为 1）才加载模型
    String(pioStorage.read(PIO_STORAGE_KEY)) === '1' ? this.init() : this.initHidden();
  }
}

// 请保留版权说明
if (window.console && window.console.log) {
  console.log('%c Pio %c https://paugram.com ', 'color: #fff; margin: 1em 0; padding: 5px 0; background: #673ab7;', 'margin: 1em 0; padding: 5px 0; background: #efefef;');
}

// 切换夜间模式
function toggleNightMode() {
  window.toggleTheme('dark'); //APP.vue全局暴露的主题切换方法
}

const initConfig = {
  mode: 'draggable',
  hidden: true,
  content: {
    welcome: ['Hi!'],
    touch: '',
    // 悬停文案 / 切换模型后的入场文案，写数组则每次随机取一条
    skin: [
      ['诶，想看看其他团员吗？', '还有几位伙伴在候场哦~', '要不要换个人来陪你？'],
      [
        '换我来陪你啦~',
        '新面孔报到，请多关照！',
        '衣服换好啦，还合身吗？',
        '接下来这段时间，就由我陪你吧~'
      ]
    ],
    motion: ['想看我做个小动作吗？', '看我的新动作~'], // 动作按钮：悬停文案 / 点击后文案
    physics: ['物理效果已开启~', '物理效果已关闭~'], // 物理按钮：开启后文案 / 关闭后文案
    custom: [
      { selector: '.comment-form', text: 'Content Tooltip' },
      { selector: '.home-social a:last-child', text: 'BLOG Tooltip' },
      { selector: '.read, .kbn-read', type: 'read' },
      { selector: 'a, .link, .kbn-link', type: 'link' },
      { selector: '.kbn-chart', type: 'chart' },
      { selector: '.kbn-music', type: 'music' },
      { selector: '.kbn-album', type: 'album' },
      { selector: '.kbn-look', type: 'look' },
      { selector: '.kbn-custom', type: 'custom' }
    ],
    homeLink: '/', // 首页链接
    homePort: '' // 首页domain端口号
  },
  night: 'toggleNightMode()',
  model: [
    '/live2d/biaoqiang_3/biaoqiang_3.model3.json',
    '/live2d/lafei/lafei.model3.json',
    '/live2d/lafei_4/lafei_4.model3.json',
    '/live2d/xuefeng/xuefeng.model3.json',
    '/live2d/xuefeng_3/xuefeng_3.model3.json'
  ],
  tips: true,
};

function 加载圣·嘉然() {
  pio_instance = new Paul_Pio(initConfig);

  pio_alignment = 'left';

  // Then apply style
  pio_refresh_style();
}
// 加载圣·嘉然实例
var pio_instance;
window.onload = 加载圣·嘉然;

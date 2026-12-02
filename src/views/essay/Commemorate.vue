<template>
  <!-- 导航 -->
  <!-- data-theme="dark"：本页不参与全站主题切换，内部设计令牌固定为深色 -->
  <div id="commemorate" data-theme="dark">
    <!-- 导航 -->
    <div class="nav-wrapper">
      <Navigation></Navigation>
    </div>
    <!-- 烟花 -->
    <FireWorks />
    <!-- 灯笼 -->
    <div class="denglo">
      <div class="deng-box1">
        <div class="deng">
          <div class="xian"></div>
          <div class="deng-a">
            <div class="deng-b">
              <div class="deng-t">春</div>
            </div>
          </div>
          <div class="shui shui-a">
            <div class="shui-c"></div>
            <div class="shui-b"></div>
          </div>
        </div>
      </div>
      <div class="deng-box2">
        <div class="deng">
          <div class="xian"></div>
          <div class="deng-a">
            <div class="deng-b">
              <div class="deng-t">节</div>
            </div>
          </div>
          <div class="shui shui-a">
            <div class="shui-c"></div>
            <div class="shui-b"></div>
          </div>
        </div>
      </div>
      <div class="deng-box3">
        <div class="deng">
          <div class="xian"></div>
          <div class="deng-a">
            <div class="deng-b">
              <div class="deng-t">乐</div>
            </div>
          </div>
          <div class="shui shui-a">
            <div class="shui-c"></div>
            <div class="shui-b"></div>
          </div>
        </div>
      </div>
      <div class="deng-box4">
        <div class="deng">
          <div class="xian"></div>
          <div class="deng-a">
            <div class="deng-b">
              <div class="deng-t">快</div>
            </div>
          </div>
          <div class="shui shui-a">
            <div class="shui-c"></div>
            <div class="shui-b"></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import utils from "@/utils/getAssetsFile";
import Navigation from "@/components/layout/NavigationMenu.vue";
import FireWorks from "@/components/layout/FireWorks.vue";
</script>
<style lang="scss" scoped>
// 本页自有背景：固定夜幕渐变，不读取任何全站主题变量
// 用 fixed 伪元素铺满视口，不占布局、不影响页脚与滚动
#commemorate::before {
  content: "";
  position: fixed;
  inset: 0;
  z-index: -2;
  pointer-events: none;
  background: linear-gradient(to bottom, #020814 0%, #0a1428 50%, #100d1e 100%);
}

//灯笼
.denglo {
  position: relative;

  // @include flexCenter(row, center);
  .deng-box1,
  .deng-box2,
  .deng-box3,
  .deng-box4 {
    position: absolute;
    top: 30px;
    pointer-events: none;

    .deng {
      position: relative;
      width: 120px;
      height: 90px;
      margin: 50px;
      background: var(--primary-sub);
      background: rgba(var(--primary-sub-rgb), 0.8);
      border-radius: 50% 50%;
      transform-origin: 50% -100px;
      -webkit-transform-origin: 50% -100px;

      .deng-a {
        width: 100px;
        height: 90px;
        background: var(--primary-sub);
        background: rgba(var(--primary-sub-rgb), 0.1);
        margin: 12px 8px 8px 10px;
        border-radius: 50% 50%;
        border: 2px solid var(--deco-warning);

        .deng-b {
          width: 45px;
          height: 90px;
          background: inherit;
          background: inherit;
          margin: -2px 8px 8px 26px;
          border-radius: inherit;
          border: inherit;

          .deng-t {
            font-family: 华文行楷, Arial, Lucida Grande, Tahoma, sans-serif;
            font-size: 2rem;
            color: var(--deco-warning);
            font-weight: bold;
            line-height: 85px;
            text-align: center;
          }
        }
      }

      .xian {
        position: absolute;
        top: -5rem;
        left: 60px;
        width: 2px;
        height: 5rem;
        background: var(--deco-warning);
      }

      .shui-a {
        position: relative;
        width: 5px;
        height: 20px;
        margin: -5px 0 0 59px;
        -webkit-animation: swing 4s infinite ease-in-out;
        animation: swing 4s infinite ease-in-out;
        transform-origin: 50% -45px;
        -webkit-transform-origin: 50% -45px;
        background: var(--color-accent);
        border-radius: 0 0 5px 5px;

        .shui-b {
          position: absolute;
          top: 14px;
          left: -2px;
          width: 10px;
          height: 10px;
          background: var(--deco-warning);
          border-radius: 50%;
        }

        .shui-c {
          position: absolute;
          top: 18px;
          left: -2px;
          width: 10px;
          height: 35px;
          background: var(--color-accent);
          border-radius: 0 0 0 5px;
        }
      }

      &:before {
        position: absolute;
        top: -7px;
        left: 29px;
        height: 12px;
        width: 60px;
        content: " ";
        display: block;
        z-index: 999;
        border-radius: 5px 5px 0 0;
        border: solid 1px var(--deco-warning);
        background: var(--color-accent);
        background: linear-gradient(to right,
            var(--deco-warning),
            var(--color-accent),
            var(--deco-warning),
            var(--color-accent),
            var(--deco-warning));
      }

      &:after {
        position: absolute;
        bottom: -7px;
        left: 10px;
        height: 12px;
        width: 60px;
        content: " ";
        display: block;
        margin-left: 20px;
        border-radius: 0 0 5px 5px;
        border: solid 1px var(--deco-warning);
        background: var(--color-accent);
        background: linear-gradient(to right,
            var(--deco-warning),
            var(--color-accent),
            var(--deco-warning),
            var(--color-accent),
            var(--deco-warning));
      }
    }
  }

  .deng-box1 {
    // top: -30px;
    left: 100px;

    .deng {
      -webkit-animation: swing 3s infinite ease-in-out;
      animation: swing 3s infinite ease-in-out;
      box-shadow: -5px 5px 50px 4px rgba(var(--color-accent-rgb), 0.35);
    }
  }

  .deng-box2 {
    // top: -25px;
    left: 150px;

    .deng {
      -webkit-animation: swing 4s infinite ease-in-out;
      animation: swing 4s infinite ease-in-out;
      box-shadow: -5px 5px 30px 4px rgba(var(--color-accent-rgb), 0.35);
    }
  }

  .deng-box3 {
    // top: -28px;
    right: 100px;

    .deng {
      -webkit-animation: swing 5s infinite ease-in-out;
      animation: swing 5s infinite ease-in-out;
      box-shadow: -5px 5px 50px 4px rgba(var(--color-accent-rgb), 0.35);
    }
  }

  .deng-box4 {
    // top: -26px;
    right: 150px;

    .deng {
      -webkit-animation: swing 4s infinite ease-in-out;
      animation: swing 4s infinite ease-in-out;
      box-shadow: -5px 5px 30px 4px rgba(var(--color-accent-rgb), 0.35);
    }
  }

  @-moz-keyframes swing {
    0% {
      -moz-transform: rotate(-10deg);
    }

    50% {
      -moz-transform: rotate(10deg);
    }

    100% {
      -moz-transform: rotate(-10deg);
    }
  }

  @-webkit-keyframes swing {
    0% {
      -webkit-transform: rotate(-10deg);
    }

    50% {
      -webkit-transform: rotate(10deg);
    }

    100% {
      -webkit-transform: rotate(-10deg);
    }
  }

  @keyframes swing {
    0% {
      transform: rotate(-10deg);
    }

    50% {
      transform: rotate(10deg);
    }

    100% {
      transform: rotate(-10deg);
    }
  }
}
</style>

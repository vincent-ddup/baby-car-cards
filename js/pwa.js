// 宝宝汽车卡片大全 — PWA 辅助
// 1) 可安装时给家长一个一键安装入口（iOS 上 Safari 不支持 beforeinstallprompt，
//    则显示"上滑分享→添加到主屏幕"的图文指引）
// 2) 横屏时轻提示建议竖屏
// 3) PWA standalone 模式下稳定视口（配合 html.pwa-ready 的 CSS）

(function () {
  'use strict';

  var isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true;
  var dismissedInstall = false;

  function showInstallPrompt(platform) {
    if (dismissedInstall || document.getElementById('install-banner')) return;
    dismissedInstall = true;

    var isIOS =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    var title =
      platform === 'ios'
        ? '把宝宝汽车卡片装到主屏幕'
        : '一键安装到手机，离线也能玩';
    var hint =
      platform === 'ios'
        ? '点 Safari 底部 ⬆ 分享按钮 → 选「添加到主屏幕」，之后就能像 APP 一样一键打开啦！'
        : '点右上角 ⋮ 菜单 →「安装应用」，之后就能像 APP 一样一键打开，离线也能玩！';

    var banner = document.createElement('div');
    banner.id = 'install-banner';
    banner.innerHTML =
      '<div class="install-inner">' +
      '<div class="install-copy">' +
      '<div class="install-title">' + title + '</div>' +
      '<div class="install-hint">' + hint + '</div>' +
      '</div>' +
      '<div class="install-actions">' +
      '<button class="install-cta" type="button">' +
      (platform === 'ios' ? '📱 去安装' : '⬇️ 安装应用') +
      '</button>' +
      '<button class="install-close" type="button" aria-label="知道了">✕</button>' +
      '</div>' +
      '</div>';
    document.body.appendChild(banner);

    var cta = banner.querySelector('.install-cta');
    var close = banner.querySelector('.install-close');
    var hide = function () {
      if (banner.parentNode) banner.parentNode.removeChild(banner);
      dismissedInstall = true;
      try {
        localStorage.setItem('cc100_install_hint_dismissed', '1');
      } catch (e) {}
    };

    if (platform === 'ios') {
      // iOS 无 API 可触发系统安装，CTA 只做高亮引导（指向分享按钮的位置）
      cta.addEventListener('click', function () {
        banner.classList.add('nudge');
        setTimeout(hide, 1600);
      });
    } else {
      cta.addEventListener('click', function () {
        if (deferredPrompt && deferredPrompt.prompt) {
          deferredPrompt.prompt();
          try {
            localStorage.setItem('cc100_install_hint_dismissed', '1');
          } catch (e) {}
        }
        hide();
      });
    }
    close.addEventListener('click', hide);
  }

  var deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    if (!isStandalone && !localStorage.getItem('cc100_install_hint_dismissed')) {
      showInstallPrompt('android-desktop');
    }
  });

  if (!isStandalone && !localStorage.getItem('cc100_install_hint_dismissed')) {
    var isIOS =
      /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (isIOS) {
      showInstallPrompt('ios');
    }
    // 其余（Android Chrome / 桌面 Chrome 等）等 beforeinstallprompt 事件；
    // 桌面 Safari 没有"安装到主屏幕"的等价入口，不打扰。
  }

  // 横屏轻提示（手机竖屏为主）
  var orientationToastShown = false;
  window.addEventListener(
    'resize',
    function () {
      var landscape =
        window.matchMedia('(orientation: landscape)').matches &&
        window.innerWidth > window.innerHeight;
      if (landscape && !orientationToastShown) {
        orientationToastShown = true;
        var toast = document.createElement('div');
        toast.id = 'orientation-toast';
        toast.textContent = '📱 竖着拿手机看得更清楚哦~';
        document.body.appendChild(toast);
        setTimeout(function () {
          toast.classList.add('show');
        }, 60);
        setTimeout(function () {
          if (toast.parentNode) toast.parentNode.removeChild(toast);
        }, 3800);
      }
    },
    false
  );

  // PWA standalone：钉住视口，防止 Safari 地址栏伸缩引起跳动
  if (isStandalone) {
    document.documentElement.classList.add('pwa-ready');
    var sync = function () {
      var vv = window.visualViewport;
      document.body.style.height = vv ? vv.height + 'px' : window.innerHeight + 'px';
    };
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', sync);
      window.visualViewport.addEventListener('scroll', sync);
    }
    window.addEventListener('resize', sync);
    sync();
  }
})();

/* ============================================
   SITE BEHAVIOUR - 全站脚本
   每个页面都引入：导航、平滑滚动、头部滚动、访客地图。
   论文列表和轨迹图在 js/publications.js，只在 Publications 页引用。
   新闻列表在 js/news.js，只在 News 页引用。
   CV 目录高亮在 js/cv.js。
   ============================================ */

/* ============================================
   MOBILE NAVIGATION TOGGLE - 移动端导航切换
   ============================================ */

// 等待DOM加载完成后执行
document.addEventListener('DOMContentLoaded', function() {
    // 获取汉堡菜单按钮和导航菜单元素
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');

    // 汉堡菜单点击事件：切换移动端导航菜单的显示/隐藏
    hamburger.addEventListener('click', function() {
        hamburger.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // 点击导航链接时关闭移动端菜单
    document.querySelectorAll('.nav-link').forEach(n => n.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
    }));

    /* ============================================
       SMOOTH SCROLLING - 平滑滚动效果
       ============================================ */
    
    // 为所有锚点链接添加平滑滚动效果
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                // 计算header高度，用于偏移
                const headerHeight = document.querySelector('.header')?.offsetHeight || 70;
                const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    /* ============================================
       HEADER SCROLL EFFECT - 头部滚动效果
       ============================================ */
    
    // 添加头部滚动效果：滚动时改变背景透明度和模糊效果
    window.addEventListener('scroll', function() {
        const header = document.querySelector('.header');
        if (window.scrollY > 100) {
            // 滚动超过100px时：半透明背景 + 模糊效果
            header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
            header.style.backdropFilter = 'blur(10px)';
        } else {
            // 滚动小于100px时：恢复原始样式
            header.style.backgroundColor = '#fff';
            header.style.backdropFilter = 'none';
        }
    });


    /* ============================================
       VISITOR MAP - 访客地图
       仅 Contact 页（.visitor-map-item）。
       组件加载后会自己写上 href 和 target=_top。
       这里持续去掉链接，点击仍留在本页；缩放按钮不受影响。
       ============================================ */
    const visitorMap = document.querySelector('.visitor-map-item');
    if (visitorMap) {
        const disarmVisitorMap = () => {
            const link = visitorMap.querySelector('#mapmyvisitors-widget');
            if (!link) {
                return;
            }
            if (link.hasAttribute('href')) {
                link.removeAttribute('href');
            }
            if (link.hasAttribute('target')) {
                link.removeAttribute('target');
            }
        };
        visitorMap.addEventListener('click', event => {
            if (event.target.closest('#mapmyvisitors-widget')) {
                event.preventDefault();
            }
        });
        // 链接是组件脚本稍后才写上的，只在一开始删一次会漏掉
        const visitorMapObserver = new MutationObserver(disarmVisitorMap);
        visitorMapObserver.observe(visitorMap, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ['href', 'target'],
        });
        disarmVisitorMap();
    }
});

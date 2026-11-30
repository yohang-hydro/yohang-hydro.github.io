/* ============================================
   CV PAGE - 简历页目录
   只在 CV 页引用。点击目录滚动到对应小节，并标出当前小节。
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    const cvNavLinks = document.querySelectorAll('.cv-nav-link');

    cvNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();

            const targetId = this.getAttribute('href').substring(1);
            const targetSection = document.getElementById(targetId);

            if (targetSection) {
                // 固定头部大约 70px，再留 20px 空隙
                const headerHeight = 70;
                const targetPosition = targetSection.offsetTop - headerHeight - 20;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });

                cvNavLinks.forEach(l => l.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });

    // 滚动时按当前小节更新目录高亮
    window.addEventListener('scroll', function() {
        const sections = document.querySelectorAll('.cv-section');
        const headerHeight = 70;
        const scrollPosition = window.scrollY + headerHeight + 50;

        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionId = section.getAttribute('id');

            if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                cvNavLinks.forEach(link => link.classList.remove('active'));
                const activeLink = document.querySelector(`.cv-nav-link[href="#${sectionId}"]`);
                if (activeLink) {
                    activeLink.classList.add('active');
                }
            }
        });
    });
});

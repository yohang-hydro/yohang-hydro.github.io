/* ============================================
   NEWS PAGE - 新闻页脚本
   只在 News 页引用。条目在 data/news.json，按文件里的顺序画出。
   读不到 JSON 时列表留空。
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    const newsList = document.getElementById('news-list');
    if (!newsList) {
        return;
    }

    const escapeHtml = value => String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    fetch('../data/news.json')
        .then(response => {
            if (!response.ok) {
                throw new Error('News is unavailable');
            }
            return response.json();
        })
        .then(data => {
            const items = Array.isArray(data.items) ? data.items : [];
            newsList.innerHTML = items.map(item => {
                const paragraphs = (Array.isArray(item.paragraphs) ? item.paragraphs : [])
                    .map(text => `<p>${escapeHtml(text)}</p>`)
                    .join('');
                const link = item.link && item.link.href
                    ? `<p><a href="${escapeHtml(item.link.href)}" target="_blank">${escapeHtml(item.link.label || item.link.href)}</a></p>`
                    : '';
                return `<article class="news-item"><div class="news-date"><span class="news-month-day">${escapeHtml(item.date)}</span><span class="news-year">${escapeHtml(item.year)}</span></div><div class="news-content"><h3>${escapeHtml(item.title)}</h3>${paragraphs}${link}</div></article>`;
            }).join('');
        })
        .catch(() => {});
});

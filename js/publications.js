/* ============================================
   PUBLICATIONS PAGE - 论文页脚本
   只在 Publications 页引用。
   论文列表来自 data/publications.json，轨迹图来自 data/scholar.json。
   ============================================ */

document.addEventListener('DOMContentLoaded', function() {
    /* ============================================
       PUBLICATIONS - 论文与会议列表
       仅 Publications 页。条目在 data/publications.json。
       作者写成一句话；Zhang, Y. 在这里加粗，corresponding 为 true 时加上 *。
       读不到 JSON 时保留页面上的占位，不画出空列表。
       ============================================ */
    const publicationSummary = document.getElementById('publication-summary');
    if (publicationSummary) {
        const escapeHtml = value => String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');

        // 只标出第一次出现的 Zhang, Y.，星号放在名字里面
        const highlightAuthor = (authors, corresponding) => {
            const marked = corresponding
                ? '<span class="author-name">Zhang, Y.<sup>*</sup></span>'
                : '<span class="author-name">Zhang, Y.</span>';
            return escapeHtml(authors).replace('Zhang, Y.', marked);
        };

        // 按 JSON 里的先后分组，不重新排序
        const groupByYear = items => {
            const order = [];
            const groups = new Map();
            items.forEach(item => {
                const year = Number(item.year);
                if (!groups.has(year)) {
                    groups.set(year, []);
                    order.push(year);
                }
                groups.get(year).push(item);
            });
            return order.map(year => ({ year, items: groups.get(year) }));
        };

        const journalItem = item => {
            const authors = highlightAuthor(item.authors, item.corresponding);
            const doi = escapeHtml(item.doi);
            return `<div class="citation-item"><span class="citation-number"></span><span class="citation-text">${authors} (${Number(item.year)}). ${escapeHtml(item.title)}. <em>${escapeHtml(item.journal)}</em>, ${escapeHtml(item.details)}. <a href="${doi}" target="_blank" class="doi-link">${doi}</a></span></div>`;
        };

        const talkItem = item => {
            const authors = highlightAuthor(item.authors, false);
            const kind = item.kind ? ` <em>${escapeHtml(item.kind)}</em>` : '';
            return `<div class="citation-item"><span class="citation-number"></span><span class="citation-text">${authors}: ${escapeHtml(item.title)}, <em>${escapeHtml(item.venue)}</em>, ${escapeHtml(item.details)}.${kind}</span></div>`;
        };

        const yearSections = (groups, renderItem, withId) => groups.map(group =>
            `<h3 class="year-header"${withId ? ` id="year-${group.year}"` : ''}>${group.year}</h3><div class="publications-year-group">${group.items.map(renderItem).join('')}</div>`
        ).join('');

        fetch('../data/publications.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Publications are unavailable');
                }
                return response.json();
            })
            .then(data => {
                const journals = Array.isArray(data.journals) ? data.journals : [];
                const talks = Array.isArray(data.talks) ? data.talks : [];
                const journalGroups = groupByYear(journals);
                const talkGroups = groupByYear(talks);

                const yearNav = document.getElementById('publication-years');
                if (yearNav) {
                    yearNav.innerHTML = journalGroups.map(group =>
                        `<a href="#year-${group.year}" style="color: #2c5aa0; text-decoration: none; margin: 0 0.5rem;">${group.year} (${group.items.length})</a>`
                    ).join(' | ');
                }

                const journalRoot = document.getElementById('journal-publications');
                if (journalRoot) {
                    journalRoot.innerHTML = yearSections(journalGroups, journalItem, true);
                }
                const talkRoot = document.getElementById('conference-talks');
                if (talkRoot) {
                    talkRoot.innerHTML = yearSections(talkGroups, talkItem, false);
                }

                const updated = document.getElementById('last-updated-date');
                if (updated && data.updated) {
                    updated.textContent = data.updated;
                }

                // 第一作者看作者串是否以 Zhang, Y. 开头；通讯作者看 corresponding
                let firstAuthorCount = 0;
                const journalCounts = {};
                journals.forEach(item => {
                    const authors = String(item.authors).trim();
                    if (authors.startsWith('Zhang, Y.') || item.corresponding) {
                        firstAuthorCount += 1;
                    }
                    const name = String(item.journal).replace(/&/g, 'and').trim();
                    journalCounts[name] = (journalCounts[name] || 0) + 1;
                });

                const totalPapersElement = document.getElementById('total-papers');
                const firstAuthorPapersElement = document.getElementById('first-author-papers');
                if (totalPapersElement) {
                    totalPapersElement.textContent = journals.length;
                }
                if (firstAuthorPapersElement) {
                    firstAuthorPapersElement.textContent = firstAuthorCount;
                }

                const journalListElement = document.getElementById('journal-list');
                if (journalListElement) {
                    // 高影响力期刊在前；组内按论文数量从多到少，数量相同则按名称字母顺序
                    const highImpactJournals = new Set([
                        'WIREs Water',
                        'Geophysical Research Letters',
                        'Water Resources Research',
                        'Journal of Hydrology',
                        'Hydrology and Earth System Sciences',
                        'Environmental Modelling and Software',
                        'Journal of Hydrometeorology',
                        'Science of The Total Environment',
                        'Earth and Space Science'
                    ]);
                    const allJournals = Object.entries(journalCounts)
                        .map(([name, count]) => ({ name, count }))
                        .sort((a, b) => {
                            const aHigh = highImpactJournals.has(a.name) ? 0 : 1;
                            const bHigh = highImpactJournals.has(b.name) ? 0 : 1;
                            if (aHigh !== bHigh) {
                                return aHigh - bHigh;
                            }
                            if (b.count !== a.count) {
                                return b.count - a.count;
                            }
                            return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
                        });
                    journalListElement.innerHTML = allJournals
                        .map(item => `<em>${escapeHtml(item.name)}</em> (${item.count})`)
                        .join(', ') + '.';
                }
            })
            .catch(() => {});
    }

    /* ============================================
       SCHOLAR TRAJECTORY - 引用与论文轨迹图
       仅 Publications 页（#scholar-panel）。
       数据来自 data/scholar.json；读不到就保持面板隐藏。
       ============================================ */

    // 纵轴大约 4 个刻度，步长取 1、2、5、10 的数量级，最大值向上取整到这个步长
    function scholarAxisScale(maxValue) {
        const rough = Math.max(maxValue, 1) / 4;
        const power = 10 ** Math.floor(Math.log10(rough));
        const error = rough / power;
        const step = (error >= 7.5 ? 10 : error >= 3.5 ? 5 : error >= 1.5 ? 2 : 1) * power;
        const max = Math.ceil(maxValue / step) * step;
        const values = [];
        for (let value = 0; value <= max; value += step) {
            values.push(value);
        }
        return { max, values };
    }

    // 引用用方点，论文用菱形点
    function scholarSquare(x, y, size, className) {
        const half = size / 2;
        return `<rect class="${className}" x="${(x - half).toFixed(1)}" y="${(y - half).toFixed(1)}" width="${size}" height="${size}"></rect>`;
    }

    function scholarDiamond(x, y, size, className) {
        const half = size / 2;
        return `<polygon class="${className}" points="${x.toFixed(1)},${(y - half).toFixed(1)} ${(x + half).toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${(y + half).toFixed(1)} ${(x - half).toFixed(1)},${y.toFixed(1)}"></polygon>`;
    }

    // 月度快照的横坐标：年份刻度对准年中，1 月在刻度左侧，12 月在右侧
    function scholarMonthPosition(date) {
        const [year, month] = String(date).split('-').map(Number);
        return year + (month - 6.5) / 12;
    }

    // 画一个面板。某年已有月度快照时不再画该年的年度点，避免同一年两个点。
    // 面积从折线两端垂到 0 基线。年份数字只画在下方面板（showYears）。
    function scholarSeriesChart(points, series) {
        const width = 700;
        const height = series.showYears ? 148 : 118;
        const pad = { left: 64, right: 22, top: 10, bottom: series.showYears ? 24 : 6 };
        const innerW = width - pad.left - pad.right;
        const innerH = height - pad.top - pad.bottom;
        const snapshots = Array.isArray(series.snapshots) ? series.snapshots : [];
        const plotted = [];
        const yearsWithSnapshots = new Set(snapshots.map(item => Number(String(item.date).slice(0, 4))));
        points.forEach(point => {
            // 这一年已有月度快照，跳过年度点
            if (yearsWithSnapshots.has(point.year)) {
                return;
            }
            if (point[series.key] !== null) {
                plotted.push({ x: point.year, year: point.year, value: point[series.key] });
            }
        });
        snapshots.forEach(item => {
            const value = Number(item[series.key]);
            if (!Number.isFinite(value)) {
                return;
            }
            plotted.push({
                x: scholarMonthPosition(item.date),
                year: Number(String(item.date).slice(0, 4)),
                value,
            });
        });
        plotted.sort((a, b) => a.x - b.x);
        const values = plotted.map(point => point.value);
        const scale = scholarAxisScale(Math.max(...values, 0));
        const maxX = Math.max(...plotted.map(point => point.x), points[points.length - 1].year);
        const xMin = points[0].year - 0.2;
        const xMax = maxX + 0.2;
        const xAt = position => pad.left + ((position - xMin) / (xMax - xMin)) * innerW;
        const yAt = value => pad.top + innerH - (value / scale.max) * innerH;
        const grid = scale.values.map(value => {
            const y = yAt(value).toFixed(1);
            return `<line class="scholar-grid" x1="${pad.left}" y1="${y}" x2="${width - pad.right}" y2="${y}"></line>
                <text class="scholar-tick ${series.tickClass}" x="${pad.left - 8}" y="${y}" text-anchor="end" dominant-baseline="middle">${value}</text>`;
        }).join('');
        const line = plotted
            .map(point => `${xAt(point.x).toFixed(1)},${yAt(point.value).toFixed(1)}`)
            .join(' ');
        // 左端落到基线，沿折线走到右端，再回到基线
        const baseline = yAt(0).toFixed(1);
        const area = plotted.length
            ? `${xAt(plotted[0].x).toFixed(1)},${baseline} ${line} ${xAt(plotted[plotted.length - 1].x).toFixed(1)},${baseline}`
            : '';
        const areaClass = series.seriesClass.replace('scholar-series', 'scholar-area');
        const markers = plotted.map(point => {
            const x = xAt(point.x);
            const y = yAt(point.value);
            return `<g class="scholar-point" tabindex="0" data-tip="${point.value}">
                ${series.marker(x, y)}
                <circle class="scholar-hit" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12"></circle>
            </g>`;
        }).join('');
        const years = series.showYears
            ? points.map(point =>
                `<text class="scholar-year" x="${xAt(point.year).toFixed(1)}" y="${height - 4}" text-anchor="middle">${point.year}</text>`
            ).join('')
            : '';
        const midY = pad.top + innerH / 2;
        const label = plotted
            .map(point => `${point.year}: ${point.value} cumulative ${series.name.toLowerCase()}`)
            .join(', ');
        return `<svg class="scholar-line" viewBox="0 0 ${width} ${height}" role="group" aria-label="${label}">
            <polygon class="${areaClass}" points="${area}"></polygon>
            ${grid}
            <text class="scholar-axis ${series.axisClass}" x="16" y="${midY}" text-anchor="middle" transform="rotate(-90 16 ${midY})">${series.name}</text>
            <polyline class="scholar-series ${series.seriesClass}" points="${line}" fill="none"></polyline>
            ${markers}
            ${years}
        </svg>`;
    }

    // 上图累计引用（不画年份），下图累计论文（画年份），两图共用同一横轴
    function scholarTrajectoryCharts(points, snapshots) {
        const citations = scholarSeriesChart(points, {
            key: 'citations',
            name: 'Citations',
            tickClass: 'scholar-tick-citations',
            axisClass: 'scholar-axis-citations',
            seriesClass: 'scholar-series-citations',
            showYears: false,
            snapshots,
            marker: (x, y) => scholarSquare(x, y, 3.5, 'scholar-marker scholar-marker-citations'),
        });
        const publications = scholarSeriesChart(points, {
            key: 'publications',
            name: 'Publications',
            tickClass: 'scholar-tick-publications',
            axisClass: 'scholar-axis-publications',
            seriesClass: 'scholar-series-publications',
            showYears: true,
            snapshots,
            marker: (x, y) => scholarDiamond(x, y, 4.5, 'scholar-marker scholar-marker-publications'),
        });
        return citations + publications;
    }

    // 点上方显示数值，并画一条穿过上下两图的虚线；虚线停在底部年份标签之上
    function scholarShowTip(chart, point) {
        let tip = chart.querySelector('.scholar-tooltip');
        if (!tip) {
            tip = document.createElement('div');
            tip.className = 'scholar-tooltip';
            tip.hidden = true;
            chart.appendChild(tip);
        }
        let guide = chart.querySelector('.scholar-guide');
        if (!guide) {
            guide = document.createElement('div');
            guide.className = 'scholar-guide';
            guide.hidden = true;
            chart.appendChild(guide);
        }
        const host = chart.getBoundingClientRect();
        const mark = point.getBoundingClientRect();
        const panels = chart.querySelectorAll('.scholar-line');
        const first = panels[0].getBoundingClientRect();
        const last = panels[panels.length - 1].getBoundingClientRect();
        // 下方面板底部 24/148 是年份标签区
        const yearBand = last.height * (24 / 148);
        const center = mark.left + mark.width / 2 - host.left;
        tip.textContent = point.getAttribute('data-tip');
        tip.style.left = `${center}px`;
        tip.style.top = `${mark.top - host.top}px`;
        tip.hidden = false;
        guide.style.left = `${center}px`;
        guide.style.top = `${first.top - host.top}px`;
        guide.style.height = `${last.bottom - yearBand - first.top}px`;
        guide.hidden = false;
    }

    // 指针移到相邻点时直接换提示，离开所有点才隐藏
    function scholarHideTip(chart, next) {
        if (next && next.closest && next.closest('.scholar-point')) {
            scholarShowTip(chart, next.closest('.scholar-point'));
            return;
        }
        const tip = chart.querySelector('.scholar-tooltip');
        const guide = chart.querySelector('.scholar-guide');
        if (tip) {
            tip.hidden = true;
        }
        if (guide) {
            guide.hidden = true;
        }
    }

    function scholarEnableTips(chart) {
        chart.addEventListener('pointerover', event => {
            const point = event.target.closest('.scholar-point');
            if (point) {
                scholarShowTip(chart, point);
            }
        });
        chart.addEventListener('pointerout', event => {
            if (event.target.closest('.scholar-point')) {
                scholarHideTip(chart, event.relatedTarget);
            }
        });
        chart.addEventListener('focusin', event => {
            const point = event.target.closest('.scholar-point');
            if (point) {
                scholarShowTip(chart, point);
            }
        });
        chart.addEventListener('focusout', event => {
            scholarHideTip(chart, event.relatedTarget);
        });
    }

    /* --------------------------------------------
       Load scholar.json - 读取并显示轨迹图
       citationsByYear / publicationsByYear 是当年新增，这里累加成累计值。
       引用从有记录的年份才开始，更早的年份留空，折线不会从 0 画起。
       snapshots 已是累计总数，按日期插到对应月份。
       -------------------------------------------- */
    const scholarPanel = document.getElementById('scholar-panel');
    if (scholarPanel) {
        fetch('../data/scholar.json')
            .then(response => {
                if (!response.ok) {
                    throw new Error('Scholar stats are unavailable');
                }
                return response.json();
            })
            .then(data => {
                const citationYears = Array.isArray(data.citationsByYear) ? data.citationsByYear : [];
                const publicationYears = Array.isArray(data.publicationsByYear) ? data.publicationsByYear : [];
                if (citationYears.length === 0 || publicationYears.length === 0) {
                    return;
                }

                const citationCounts = new Map(citationYears.map(item => [Number(item.year), Number(item.citations) || 0]));
                const publicationCounts = new Map(publicationYears.map(item => [Number(item.year), Number(item.publications) || 0]));
                const citationStart = Math.min(...citationCounts.keys());
                const firstYear = Math.min(citationStart, ...publicationCounts.keys());
                const lastYear = Math.max(...citationCounts.keys(), ...publicationCounts.keys());
                let citationTotal = 0;
                let publicationTotal = 0;
                const points = [];
                for (let year = firstYear; year <= lastYear; year += 1) {
                    publicationTotal += publicationCounts.get(year) || 0;
                    const hasCitations = year >= citationStart;
                    if (hasCitations) {
                        citationTotal += citationCounts.get(year) || 0;
                    }
                    points.push({
                        year,
                        citations: hasCitations ? citationTotal : null,
                        publications: publicationTotal,
                    });
                }
                const snapshots = (Array.isArray(data.snapshots) ? data.snapshots : []).filter(item =>
                    /^\d{4}-\d{2}-\d{2}$/.test(String(item.date))
                    && Number.isFinite(Number(item.citations))
                    && Number.isFinite(Number(item.publications))
                );
                const chart = document.getElementById('scholar-chart');
                chart.innerHTML = scholarTrajectoryCharts(points, snapshots);
                scholarEnableTips(chart);

                const updated = String(data.updated || '').split('-');
                const months = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
                const updatedLabel = updated.length === 3
                    ? `${Number(updated[2])} ${months[Number(updated[1]) - 1]} ${updated[0]}`
                    : data.updated;
                document.getElementById('scholar-note').textContent =
                    `Output trajectory, including papers not listed on this page. Update ${updatedLabel}.`;
                scholarPanel.hidden = false;
            })
            // 读取失败时不显示面板，页面其余部分照常
            .catch(() => {});
    }
});

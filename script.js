(function () {
  const raw = window.STUDY_HUB_MARKDOWN || "";
  const app = document.getElementById("app");
  const navList = document.getElementById("navList");
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const memorizeToggle = document.getElementById("memorizeToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const sidebar = document.getElementById("sidebar");
  const searchEmpty = document.getElementById("searchEmpty");

  const navItems = [
    { label: "7.5 核心采分点", id: "core-scoring" },
    {
      label: "Part 2 素材库",
      id: "part2-library",
      children: [
        ["高中足球教练", "material-coach"],
        ["历史类博主或老师", "material-history-blogger"],
        ["大学足球场", "material-football-field"],
        ["安静书店或图书馆", "material-bookstore-library"],
        ["一双足球鞋", "material-football-shoes"],
        ["一本历史书", "material-history-book"],
        ["一场逆转的足球比赛", "material-comeback-match"],
        ["读历史带来的改变", "material-history-change"]
      ]
    },
    { label: "Part 2 通用模板", id: "part2-templates" },
    { label: "Part 3 答题框架", id: "part3-framework" },
    { label: "Part 3 八大思维框架", id: "thinking-frameworks" },
    {
      label: "Part 3 高频话题域",
      id: "part3-domains",
      children: [
        ["Sports / Football", "domain-sports-football"],
        ["History / Education", "domain-history-education"],
        ["Reading / Books", "domain-reading-books"],
        ["Films / Entertainment", "domain-films-entertainment"],
        ["Fame / Role Models / Social Media", "domain-fame-role-models-social-media"]
      ]
    },
    { label: "高分连接句", id: "linking-sentences" },
    { label: "6.5 到 7.5 表达升级", id: "expression-upgrade" },
    { label: "7 天背诵计划", id: "seven-day-plan" },
    { label: "考前快速复习页", id: "quick-review" }
  ];

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function inlineMarkdown(text) {
    let value = escapeHtml(text);
    value = value.replace(/`([^`]+)`/g, "<code>$1</code>");
    value = value.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    value = value.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    value = value.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2">$1</a>');
    return value;
  }

  function splitTableRow(line) {
    let row = line.trim();
    if (row.startsWith("|")) row = row.slice(1);
    if (row.endsWith("|")) row = row.slice(0, -1);
    return row.split("|").map((cell) => cell.trim());
  }

  function isTableSeparator(line) {
    return splitTableRow(line).every((cell) => /^:?-{3,}:?$/.test(cell));
  }

  function renderTable(lines) {
    const header = splitTableRow(lines[0]);
    const body = lines.slice(2).map(splitTableRow);
    return `
      <div class="markdown table-scroll">
        <table>
          <thead><tr>${header.map((cell) => `<th>${inlineMarkdown(cell)}</th>`).join("")}</tr></thead>
          <tbody>
            ${body.map((row) => `<tr>${header.map((_, i) => `<td>${inlineMarkdown(row[i] || "")}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>`;
  }

  function renderMarkdown(markdown) {
    const lines = String(markdown || "").split(/\r?\n/);
    const blocks = [];
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) {
        i += 1;
        continue;
      }
      const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (heading) {
        const level = Math.min(6, heading[1].length + 2);
        blocks.push(`<h${level}>${inlineMarkdown(heading[2])}</h${level}>`);
        i += 1;
        continue;
      }
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        blocks.push("<hr>");
        i += 1;
        continue;
      }
      if (i + 1 < lines.length && line.includes("|") && isTableSeparator(lines[i + 1])) {
        const tableLines = [line, lines[i + 1]];
        i += 2;
        while (i < lines.length && lines[i].includes("|") && lines[i].trim()) {
          tableLines.push(lines[i]);
          i += 1;
        }
        blocks.push(renderTable(tableLines));
        continue;
      }
      if (/^\s*>/.test(line)) {
        const quote = [];
        while (i < lines.length && /^\s*>/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ""));
          i += 1;
        }
        blocks.push(`<blockquote>${quote.map(inlineMarkdown).join("<br>")}</blockquote>`);
        continue;
      }
      if (/^\s*[-*+]\s+/.test(line)) {
        const items = [];
        let checklist = false;
        while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
          let item = lines[i].replace(/^\s*[-*+]\s+/, "");
          if (/^\[[ xX]\]\s+/.test(item)) {
            checklist = true;
            item = item.replace(/^\[[ xX]\]\s+/, "");
          }
          items.push(`<li>${inlineMarkdown(item)}</li>`);
          i += 1;
        }
        blocks.push(`<ul class="${checklist ? "checklist" : ""}">${items.join("")}</ul>`);
        continue;
      }
      if (/^\s*\d+[.)]\s+/.test(line)) {
        const items = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
          items.push(`<li>${inlineMarkdown(lines[i].replace(/^\s*\d+[.)]\s+/, ""))}</li>`);
          i += 1;
        }
        blocks.push(`<ol>${items.join("")}</ol>`);
        continue;
      }
      const para = [line.trim()];
      i += 1;
      while (
        i < lines.length &&
        lines[i].trim() &&
        !/^(#{1,6})\s+/.test(lines[i]) &&
        !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(lines[i]) &&
        !/^\s*>/.test(lines[i]) &&
        !/^\s*[-*+]\s+/.test(lines[i]) &&
        !/^\s*\d+[.)]\s+/.test(lines[i]) &&
        !(i + 1 < lines.length && lines[i].includes("|") && isTableSeparator(lines[i + 1]))
      ) {
        para.push(lines[i].trim());
        i += 1;
      }
      blocks.push(`<p>${para.map(inlineMarkdown).join("<br>")}</p>`);
    }
    return `<div class="markdown">${blocks.join("")}</div>`;
  }

  function slug(value) {
    return String(value)
      .toLowerCase()
      .replace(/&/g, "and")
      .replace(/[^a-z0-9\u4e00-\u9fff]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function splitTopSections(markdown) {
    const lines = markdown.split(/\r?\n/);
    const sections = [];
    let current = null;
    for (const line of lines) {
      const match = line.match(/^#\s+(.+?)\s*$/);
      if (match) {
        if (current) sections.push(current);
        current = { title: match[1], lines: [] };
      } else if (current) {
        current.lines.push(line);
      }
    }
    if (current) sections.push(current);
    return sections.map((section) => ({ ...section, body: section.lines.join("\n").trim() }));
  }

  function splitSubsections(body) {
    const lines = String(body || "").split(/\r?\n/);
    const sections = [];
    let intro = [];
    let current = null;
    for (const line of lines) {
      const match = line.match(/^##\s+(.+?)\s*$/);
      if (match) {
        if (current) sections.push(current);
        if (!current && intro.length) {
          sections.push({ title: "_intro", body: intro.join("\n").trim() });
          intro = [];
        }
        current = { title: match[1], lines: [] };
      } else if (current) {
        current.lines.push(line);
      } else {
        intro.push(line);
      }
    }
    if (current) sections.push(current);
    if (!sections.length && intro.length) sections.push({ title: "_intro", body: intro.join("\n").trim() });
    return sections.map((section) => ({ title: section.title, body: (section.lines || []).join("\n").trim() || section.body || "" }));
  }

  function findSub(subs, keyword) {
    return subs.find((section) => section.title.toLowerCase().includes(keyword.toLowerCase())) || { title: keyword, body: "" };
  }

  function extractListItems(markdown) {
    return String(markdown || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => /^[-*+]\s+/.test(line))
      .map((line) => line.replace(/^[-*+]\s+/, "").replace(/^\[[ xX]\]\s+/, "").trim())
      .filter(Boolean);
  }

  function extractTableFirstColumn(markdown, limit) {
    const rows = String(markdown || "").split(/\r?\n/).filter((line) => line.includes("|"));
    return rows
      .filter((line) => !isTableSeparator(line))
      .slice(1)
      .map((line) => splitTableRow(line)[0])
      .filter(Boolean)
      .slice(0, limit);
  }

  function titleName(title) {
    return title.split("——").pop().replace(/^.*?：/, "").trim();
  }

  function knownMaterialId(index, name) {
    const ids = [
      "material-coach",
      "material-history-blogger",
      "material-football-field",
      "material-bookstore-library",
      "material-football-shoes",
      "material-history-book",
      "material-comeback-match",
      "material-history-change"
    ];
    return ids[index] || `material-${slug(name)}`;
  }

  function collapsible(title, body, options = {}) {
    const memClass = options.memorize ? " mem-hide" : "";
    const openClass = options.open ? " open" : "";
    return `
      <div class="collapsible${openClass}${memClass}">
        <button type="button">${escapeHtml(title)}</button>
        <div class="collapse-body">
          <div class="hidden-answer">
            <p>答案已隐藏，用关键词先尝试复述。</p>
            <button class="answer-reveal" type="button">Show Answer</button>
          </div>
          <div class="answer-content">${body}</div>
        </div>
      </div>`;
  }

  function renderMaterial(section, index) {
    const subs = splitSubsections(section.body);
    const name = titleName(section.title);
    const id = knownMaterialId(index, name);
    const positioning = findSub(subs, "素材定位");
    const cover = findSub(subs, "可覆盖题目");
    const answer = findSub(subs, "英文示范答案");
    const chinese = findSub(subs, "中文理解版");
    const expressions = findSub(subs, "高分表达拆解");
    const compact = findSub(subs, "30 秒压缩版");
    const alternatives = findSub(subs, "可替换句");
    const checklist = findSub(subs, "背诵检查清单");
    const tags = extractListItems(cover.body);
    const keywords = [name, ...extractTableFirstColumn(expressions.body, 7)].filter(Boolean).slice(0, 8);
    const altItems = extractListItems(alternatives.body);
    const altHtml = altItems.length
      ? `<div class="mini-cards">${altItems.map((item) => `<div class="mini-card">${inlineMarkdown(item)}</div>`).join("")}</div>`
      : renderMarkdown(alternatives.body);

    return `
      <article class="material-card searchable" id="${id}" data-search="${escapeHtml(section.title + "\n" + section.body)}">
        <div class="card-head">
          <div>
            <p class="eyebrow">Part 2 Material</p>
            <h3>${escapeHtml(section.title)}</h3>
          </div>
          <span class="meta-pill">${escapeHtml(name)}</span>
        </div>
        <div class="tag-row">${tags.map((tag) => `<span class="tag">${inlineMarkdown(tag)}</span>`).join("")}</div>
        <div class="tag-row">${keywords.map((tag) => `<span class="tag keyword">${inlineMarkdown(tag)}</span>`).join("")}</div>
        <div class="compact-box">
          <span class="box-label">30 秒压缩版</span>
          ${renderMarkdown(compact.body)}
        </div>
        ${collapsible("素材定位", renderMarkdown(positioning.body), { open: false })}
        ${collapsible("7.5 分英文示范答案", `<div class="answer-box">${renderMarkdown(answer.body)}</div>`, { memorize: true })}
        ${collapsible("中文理解版", renderMarkdown(chinese.body))}
        ${collapsible("高分表达拆解", renderMarkdown(expressions.body))}
        ${collapsible("可替换句", altHtml)}
        ${collapsible("背诵检查清单", renderMarkdown(checklist.body))}
      </article>`;
  }

  function renderGenericSection(id, title, body, intro) {
    return `
      <section class="study-section searchable" id="${id}" data-search="${escapeHtml(title + "\n" + body)}">
        <div class="section-title">
          <div>
            <p class="eyebrow">${escapeHtml(intro || "Study Section")}</p>
            <h2>${escapeHtml(title)}</h2>
          </div>
        </div>
        ${renderMarkdown(body)}
      </section>`;
  }

  function renderFramework(section) {
    const subs = splitSubsections(section.body);
    const pre = findSub(subs, "P-R-E-B");
    const rows = extractTableRows(pre.body);
    const flow = rows.slice(1).map((row) => `
      <div class="flow-card">
        <strong>${escapeHtml(row[0] || "")}</strong>
        <h3>${inlineMarkdown(row[1] || "")}</h3>
        <p>${inlineMarkdown(row[2] || "")}</p>
      </div>`).join("");
    return `
      <section class="study-section searchable" id="part3-framework" data-search="${escapeHtml(section.title + "\n" + section.body)}">
        <div class="section-title"><div><p class="eyebrow">Part 3 System</p><h2>Part 3 答题框架</h2></div></div>
        ${renderMarkdown(findSub(subs, "本质").body)}
        <div class="flow">${flow}</div>
        <div class="template-box">${renderMarkdown(pre.body.replace(/\|[\s\S]*?\n\n/, ""))}</div>
      </section>`;
  }

  function extractTableRows(markdown) {
    const lines = String(markdown || "").split(/\r?\n/);
    const start = lines.findIndex((line, i) => line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]));
    if (start < 0) return [];
    const rows = [splitTableRow(lines[start])];
    for (let i = start + 2; i < lines.length && lines[i].includes("|") && lines[i].trim(); i += 1) {
      rows.push(splitTableRow(lines[i]));
    }
    return rows;
  }

  function renderThinking(section) {
    const subs = splitSubsections(section.body).filter((item) => item.title !== "_intro");
    return `
      <section id="thinking-frameworks">
        <div class="section-title">
          <div><p class="eyebrow">Part 3 Thinking Tools</p><h2>Part 3 八大思维框架</h2><p>每张卡保留原文的适合话题、万能表达和示例。</p></div>
        </div>
        <div class="grid two">
          ${subs.map((sub) => `
            <article class="thinking-card searchable" data-search="${escapeHtml(sub.title + "\n" + sub.body)}">
              <h3>${escapeHtml(sub.title)}</h3>
              ${renderMarkdown(sub.body)}
            </article>`).join("")}
        </div>
      </section>`;
  }

  function renderDomain(section, index) {
    const subs = splitSubsections(section.body);
    const title = titleName(section.title);
    const id = [
      "domain-sports-football",
      "domain-history-education",
      "domain-reading-books",
      "domain-films-entertainment",
      "domain-fame-role-models-social-media"
    ][index] || `domain-${slug(title)}`;
    const points = findSub(subs, "核心观点");
    const sentenceBank = findSub(subs, "句库");
    const questions = findSub(subs, "高频问题");
    const answers = subs.filter((sub) => /^示例回答/.test(sub.title));
    const questionItems = extractListItems(questions.body);
    return `
      <article class="domain-card searchable" id="${id}" data-search="${escapeHtml(section.title + "\n" + section.body)}">
        <div class="card-head">
          <div><p class="eyebrow">Part 3 Topic Domain</p><h3>${escapeHtml(section.title)}</h3></div>
          <span class="meta-pill">${escapeHtml(title)}</span>
        </div>
        <div class="tip-box"><span class="box-label">核心观点</span>${renderMarkdown(points.body)}</div>
        <div class="tag-row">${extractListItems(sentenceBank.body).map((item) => `<span class="tag keyword">${inlineMarkdown(item)}</span>`).join("")}</div>
        <div class="collapsible open">
          <button type="button">高频问题</button>
          <div class="collapse-body">
            <div class="accordion">
              ${questionItems.map((question, i) => `
                <div class="accordion-item">
                  <button type="button">${inlineMarkdown(question)}</button>
                  <div class="accordion-panel mem-hide">
                    <div class="hidden-answer">
                      <p>示例回答已隐藏。先用 P-R-E-B 自己回答一遍。</p>
                      <button class="answer-reveal" type="button">Show Answer</button>
                    </div>
                    <div class="answer-content">${answers[i] ? renderMarkdown(answers[i].body) : "<p>这一题可使用本话题域句库自行组织回答。</p>"}</div>
                  </div>
                </div>`).join("")}
            </div>
          </div>
        </div>
      </article>`;
  }

  function renderPlan(section) {
    const days = splitSubsections(section.body).filter((item) => /^Day/.test(item.title));
    return `
      <section id="seven-day-plan">
        <div class="section-title"><div><p class="eyebrow">Daily Practice</p><h2>7 天背诵计划</h2></div></div>
        <div class="timeline">
          ${days.map((day) => {
            const dayNo = (day.title.match(/^Day\s*\d+/) || [day.title])[0];
            return `
              <article class="day-card searchable" data-search="${escapeHtml(day.title + "\n" + day.body)}">
                <div class="day-badge">${escapeHtml(dayNo)}</div>
                <div>
                  <h3>${escapeHtml(day.title)}</h3>
                  ${renderMarkdown(day.body)}
                </div>
              </article>`;
          }).join("")}
        </div>
      </section>`;
  }

  function renderQuickReview(section) {
    return `
      <section class="review-section quick-review searchable" id="quick-review" data-search="${escapeHtml(section.title + "\n" + section.body)}">
        <div class="section-title"><div><p class="eyebrow">Before Exam</p><h2>考前快速复习页</h2><p>适合考前 10 分钟扫一遍。</p></div></div>
        ${renderMarkdown(section.body)}
      </section>`;
  }

  function renderNav() {
    navList.innerHTML = navItems.map((item) => `
      <div class="nav-group">
        <a class="nav-parent" href="#${item.id}">${item.label}</a>
        ${(item.children || []).map(([label, id]) => `<a class="nav-child" href="#${id}">${label}</a>`).join("")}
      </div>`).join("");
  }

  function render() {
    const sections = splitTopSections(raw);
    const part2Materials = sections.filter((section) => /^素材\s*\d+/.test(section.title));
    const domains = sections.filter((section) => /^话题域\s*\d+/.test(section.title));
    const byTitle = (keyword) => sections.find((section) => section.title.includes(keyword)) || { title: keyword, body: "" };
    const html = [
      renderGenericSection("core-scoring", "7.5 核心采分点", byTitle("Part A").body, "Scoring Foundation"),
      `<section id="part2-library"><div class="section-title"><div><p class="eyebrow">Part 2 Active Recall</p><h2>Part 2 素材库</h2><p>默认只露出可覆盖题、关键词和 30 秒压缩版。</p></div></div>${part2Materials.map(renderMaterial).join("")}</section>`,
      renderGenericSection("part2-templates", "Part 2 通用模板", byTitle("Part C").body, "Reusable Openings"),
      renderFramework(byTitle("Part D")),
      renderThinking(byTitle("Part E")),
      `<section id="part3-domains"><div class="section-title"><div><p class="eyebrow">Part 3 Topic Domains</p><h2>Part 3 高频话题域</h2><p>问题折叠成 accordion，回答可配合背诵模式隐藏。</p></div></div>${domains.map(renderDomain).join("")}</section>`,
      renderGenericSection("linking-sentences", "高分连接句", byTitle("Part G").body, "Part 3 Connectors"),
      renderGenericSection("expression-upgrade", "6.5 到 7.5 表达升级", byTitle("Part H").body, "Expression Upgrade"),
      renderPlan(byTitle("Part I")),
      renderQuickReview(byTitle("Part J"))
    ].join("");
    app.innerHTML = html;
    document.getElementById("materialCount").textContent = String(part2Materials.length);
    document.getElementById("domainCount").textContent = String(domains.length);
  }

  function bindInteractions() {
    document.addEventListener("click", (event) => {
      const collapseButton = event.target.closest(".collapsible > button");
      if (collapseButton) {
        collapseButton.parentElement.classList.toggle("open");
        return;
      }
      const accordionButton = event.target.closest(".accordion-item > button");
      if (accordionButton) {
        accordionButton.parentElement.classList.toggle("open");
        return;
      }
      const reveal = event.target.closest(".answer-reveal");
      if (reveal) {
        const box = reveal.closest(".mem-hide");
        if (box) box.classList.add("revealed");
        return;
      }
      const navLink = event.target.closest(".nav a");
      if (navLink && sidebar.classList.contains("open")) {
        sidebar.classList.remove("open");
      }
    });

    function syncMemorizationMode() {
      document.body.classList.toggle("memorize-on", memorizeToggle.checked);
      document.querySelectorAll(".collapsible.mem-hide").forEach((node) => {
        if (memorizeToggle.checked) {
          if (!node.classList.contains("open")) {
            node.dataset.autoOpenedByMemorize = "true";
            node.classList.add("open");
          }
        } else if (node.dataset.autoOpenedByMemorize === "true") {
          node.classList.remove("open");
          delete node.dataset.autoOpenedByMemorize;
        }
      });
      if (!memorizeToggle.checked) {
        document.querySelectorAll(".mem-hide.revealed").forEach((node) => node.classList.remove("revealed"));
      }
    }

    memorizeToggle.addEventListener("change", syncMemorizationMode);
    syncMemorizationMode();

    searchInput.addEventListener("input", applySearch);
    clearSearch.addEventListener("click", () => {
      searchInput.value = "";
      applySearch();
      searchInput.focus();
    });
    mobileMenu.addEventListener("click", () => sidebar.classList.toggle("open"));
  }

  function clearMarks(root) {
    root.querySelectorAll("mark").forEach((mark) => mark.replaceWith(document.createTextNode(mark.textContent)));
    root.normalize();
  }

  function markText(root, query) {
    if (!query) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || ["SCRIPT", "STYLE", "INPUT", "BUTTON"].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue.toLowerCase().includes(query.toLowerCase())) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue;
      const pattern = new RegExp(`(${escapeRegExp(query)})`, "ig");
      const span = document.createElement("span");
      span.innerHTML = escapeHtml(text).replace(pattern, "<mark>$1</mark>");
      node.replaceWith(span);
    });
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function applySearch() {
    const query = searchInput.value.trim().toLowerCase();
    clearMarks(app);
    const items = [...document.querySelectorAll(".searchable")];
    let visible = 0;
    items.forEach((item) => {
      const haystack = (item.dataset.search || item.textContent || "").toLowerCase();
      const match = !query || haystack.includes(query);
      item.classList.toggle("is-hidden", !match);
      if (match && item.matches(".material-card, .domain-card, .thinking-card, .day-card, .study-section, .review-section")) visible += 1;
      if (match && query) markText(item, query);
    });
    document.querySelectorAll("section").forEach((section) => {
      if (!section.id || section.classList.contains("searchable")) return;
      const childCards = [...section.querySelectorAll(".searchable")];
      if (childCards.length) {
        section.classList.toggle("is-hidden", query && childCards.every((card) => card.classList.contains("is-hidden")));
      }
    });
    document.getElementById("resultCount").textContent = query ? String(visible) : "All";
    searchEmpty.hidden = !query || visible > 0;
  }

  renderNav();
  render();
  bindInteractions();
})();

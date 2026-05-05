# IELTS Speaking 7.5 Study Hub

这是一个纯静态 IELTS Speaking 背诵学习站，基于原 Markdown 内容生成，不需要后端或数据库。

## 如何打开

直接双击 `index.html` 即可在浏览器中打开。

如果浏览器因为本地安全策略限制脚本，可以在本目录运行一个本地静态服务器：

```powershell
python -m http.server 8000
```

然后打开：

```text
http://localhost:8000
```

## 如何修改内容

核心内容在 `content.js` 中的 `window.STUDY_HUB_MARKDOWN` 字符串里。它保留了原始 Markdown 文本，网页会自动按标题结构解析成：

- Part 2 素材卡片
- Part 3 话题卡片
- P-R-E-B 流程卡
- 八大思维框架卡片
- 7 天背诵计划 timeline
- 考前快速复习区

如果未来继续添加素材，建议在原 Markdown 中沿用现有标题格式，例如：

```markdown
# 素材 9：类别——素材名称
## 素材定位
## 可覆盖题目
## 7.5 分英文示范答案
## 中文理解版
## 高分表达拆解
## 30 秒压缩版
## 可替换句
## 背诵检查清单
```

然后把更新后的 Markdown 内容重新放入 `content.js`。

## 部署到 GitHub Pages

1. 新建 GitHub 仓库。
2. 上传本文件夹中的 `index.html`、`styles.css`、`script.js`、`content.js`、`README.md`。
3. 进入仓库 `Settings` → `Pages`。
4. Source 选择 `Deploy from a branch`。
5. Branch 选择 `main`，目录选择 `/root`。
6. 保存后等待 GitHub Pages 生成访问地址。

## 文件说明

- `index.html`：页面结构。
- `styles.css`：视觉样式和移动端适配。
- `script.js`：解析 Markdown、渲染学习卡片、搜索、折叠、背诵模式。
- `content.js`：原始 Markdown 内容数据。
- `assets/`：预留资源目录。

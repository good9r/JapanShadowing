# JapanShadowing 日語影子跟讀

本地端日語影子跟讀網站。網站會讀取 `files` 資料夾中的 MP3，依練習模式、課程與段落分類，避免一次顯示全部音檔。

## 功能

- 「會話演練」與「角色演練」雙分頁
- 依檔名第一組數字分類課程，例如 `01-07.mp3` 屬於第 01 課
- 點選課程後才展開該課的段落與音檔
- 角色演練每段優先提供同編號的完整會話，再依序列出「會話 1、會話 2……」
- 同一時間只播放一個音檔；切換課程或分頁時會停止播放
- 支援手機與桌面版面及鍵盤操作
- 每次啟動或建置時，自動依 `files` 內容更新音檔清單

## 檔名規則

```text
files/
├── 會話演練/
│   └── 01-07.mp3
└── 角色演練/
    ├── 01-07.1.mp3
    ├── 01-07.2.mp3
    └── 01-07.3.mp3
```

- `01`：課程編號
- `07`：段落編號
- `.1`、`.2`、`.3`：播放順序，網站顯示為「會話 1、會話 2、會話 3」
- `00-00.mp3`：顯示為「導入／說明」
- 角色演練中沒有尾碼且同段沒有其他檔案時，顯示為「會話 1」

## 本地啟動

需要 Node.js 22.13 或更新版本。

```bash
npm install
npm run dev
```

瀏覽器開啟終端機顯示的本地網址，預設為 `http://localhost:3000`。

## 驗證與建置

```bash
npm run build
npm run lint
```

若只想重新產生音檔資料：

```bash
npm run generate:library
```

`app/audio-library.generated.ts` 是自動產生的檔案，請勿手動編輯。

## 主要檔案

- `app/shadowing-app.tsx`：分類、展開與播放介面
- `app/globals.css`：網站樣式與響應式版面
- `scripts/generate-audio-library.mjs`：掃描音檔並建立資料
- `files/`：原始 MP3 資源
- `AI_DEVELOPMENT_GUIDELINES.md`：AI 協作與開發規範

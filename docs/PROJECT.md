# HealthOS 個人健康資料平台

## 專案背景

隨著學業、工讀、Side Project 開發與健身訓練同時進行，原本依靠手動紀錄的健康管理方式開始失效。

目前健康相關資料分散於：

* Apple Health
* 體重計 App
* 健身 App
* 備忘錄
* ChatGPT
* 腦中記憶

導致以下問題：

* 飲食紀錄不完整
* 睡眠紀錄容易遺漏
* 訓練數據難以回顧
* 無法長期分析趨勢
* 每次詢問 AI 都需要重新提供背景資訊

因此需要建立一套以「低輸入成本」為核心的個人健康資料平台。

---

## 核心目標

讓使用者：

* 少輸入
* 少整理
* 少計算

讓系統：

* 自動收集資料
* 自動整理資料
* 自動分析資料

---

## 使用者痛點

### 問題一：沒有時間紀錄

在忙碌時期（工讀、上課、Side Project、健身），健康紀錄習慣容易崩潰。

### 問題二：資料來源分散

體重、睡眠、飲食、訓練散落於多個平台，難以整合。

### 問題三：缺乏個人化分析

即使有資料，也不知道是否達標、進度是否正常、問題出在哪裡。

---

## 產品定位

HealthOS 並非：

* 健身 App
* 熱量計算器
* AI 聊天機器人

而是：**個人健康資料作業系統**

---

## MVP 功能

### 個人檔案

首次設定後不需重複輸入：

* 年齡、性別、身高、體重、體脂
* 訓練經驗
* 健身目標

### 日誌輸入

**文字流水帳**（自然語言，例如）：

> 早餐四顆蛋與豆漿
> 午餐牛肉飯
> 晚上胸推 80kg 5x5
> 睡眠 6 小時

**飲食照片**：拍攝餐點照片，系統估算熱量、蛋白質、脂肪、碳水。

### Apple Health 整合

同步體重、睡眠、步數；未來可擴充心率、卡路里消耗、運動紀錄。

---

## AI 功能

| 功能 | 說明 |
|------|------|
| 自然語言解析 | 將流水帳轉換為結構化飲食、訓練、睡眠紀錄 |
| 每日分析 | 自動生成體重、睡眠、飲食、訓練摘要 |
| 長期趨勢分析 | 體重變化、睡眠品質、蛋白質攝取、訓練頻率 |
| 個人化建議 | 依 Profile 與歷史資料提供建議 |

---

## 系統設計

### 資料輸入流程

```mermaid
flowchart TD
    User([使用者]) --> Input{輸入方式}

    Input --> Text[文字流水帳]
    Input --> Photo[飲食照片]
    Input --> AH[Apple Health 同步]

    Text  --> LogAPI[Route Handler\n/api/log]
    Photo --> LogAPI

    AH    --> SyncAPI[Route Handler\n/api/health-sync]

    LogAPI  --> Gemini[Google Gemini API\nFlash / Vision]

    Gemini --> Diet[飲食紀錄]
    Gemini --> Workout[訓練紀錄]
    Gemini --> Sleep[睡眠紀錄]

    Photo --> Storage[(Supabase Storage\n圖片)]

    Diet    --> DB[(Supabase PostgreSQL)]
    Workout --> DB
    Sleep   --> DB
    SyncAPI --> DB

    DB --> Analysis[Route Handler\n/api/analysis]
    Analysis --> AI2[Google Gemini API\n分析生成]

    AI2 --> Daily[每日摘要]
    AI2 --> Trend[長期趨勢]
    AI2 --> Suggest[個人化建議]

    Daily   --> Dashboard[Dashboard]
    Trend   --> Dashboard
    Suggest --> Dashboard
```

### 系統架構分層

```mermaid
flowchart LR
    subgraph FE ["前端層 — Next.js App Router"]
        P1[Dashboard]
        P2[日誌輸入]
        P3[個人檔案]
        P4[分析報告]
    end

    subgraph API ["後端層 — Route Handlers"]
        A1[/api/log]
        A2[/api/health-sync]
        A3[/api/analysis]
        A4[/api/profile]
    end

    subgraph AI ["AI 層 — Google Gemini"]
        O1[文字解析\nGemini Flash]
        O2[圖片辨識\nGemini Flash Vision]
        O3[分析生成\nGemini Flash]
    end

    subgraph Store ["儲存層 — Supabase"]
        DB[(PostgreSQL\n結構化資料)]
        FS[(Storage\n飲食照片)]
    end

    subgraph Ext ["外部資料源"]
        AH[Apple Health\nHealthKit]
    end

    FE  --> API
    API --> AI
    API --> Store
    AI  --> Store
    Ext --> API
```

### 資料庫 Schema（主要資料表）

```
users            — 使用者帳號
user_profiles    — 個人健康檔案（身高、體重、目標等）
daily_logs       — 每日原始流水帳輸入
food_records     — 解析後飲食紀錄（熱量、蛋白質、脂肪、碳水）
workout_records  — 解析後訓練紀錄（動作、重量、組數、次數）
sleep_records    — 睡眠紀錄（開始、結束、品質）
weight_records   — 體重紀錄（手動 + Apple Health 同步）
```

---

## 技術選用

| 層次 | 技術 | 選用理由 |
|------|------|----------|
| Frontend | **Next.js + TypeScript** | App Router 支援 Server Components，降低 client bundle；TypeScript 在複雜資料模型下減少 runtime 錯誤 |
| Styling | **Tailwind CSS v4** | Utility-first 開發速度快，設計一致性高，不需維護 CSS 檔案 |
| Backend | **Next.js Route Handlers** | 同一個 repo、同一個 deploy，無需另起 Express/Fastify；對 MVP 規模足夠 |
| Database | **Supabase PostgreSQL** | 內建 Auth、Row Level Security（資料天生隔離）、Realtime、免費額度對個人專案足夠；比自架 Postgres 少維運成本 |
| Storage | **Supabase Storage** | 與 PostgreSQL 共用 Auth/RLS，飲食照片上傳後可直接綁定 user_id，不需另設 ACL |
| AI — 解析 | **Google Gemini Flash** | 支援中文與 Vision（飲食照片估算），單一 API 覆蓋文字與圖片；免費額度（1,500 req/day、1M TPM）對個人日記量綽綽有餘 |
| AI — 分析 | **Google Gemini Flash** | 可注入 Profile + 歷史摘要做個人化建議；Flash 速度快、成本低，分析任務不需旗艦模型 |
| Apple Health 整合 | **iOS Shortcut → Webhook** | MVP 階段不需開發 native App；Shortcut 可讀取 HealthKit 並 POST 到 `/api/health-sync`，零 App Store 審核成本 |

---

## 第一階段成功指標

* 自己連續使用 30 天
* 每天輸入時間小於 1 分鐘
* 能成功記錄飲食、睡眠、訓練
* 能自動同步體重資料

---

## 長期願景

建立屬於自己的健康資料庫，讓未來任何 AI 都能基於完整歷史資料分析身體狀態、健身成果、飲食習慣與睡眠品質，而不是每次重新認識一次。

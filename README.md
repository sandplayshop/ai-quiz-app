AI 應用規劃師題庫練習 App (含授權系統)
這是一個功能完整的 Web 應用程式，旨在提供一個具備授權保護機制的「AI 應用規劃師」線上題庫練習平台。專案採用純前端技術實現，並可作為 PWA (漸進式網頁應用) 安裝到使用者的裝置上，支援離線使用。

✨ 主要功能
🔐 授權碼保護：使用者需輸入有效的授權碼才能存取題庫內容。

⚙️ 彈性設定：商家可透過簡單的設定檔 (auth_config.js) 輕鬆管理授權碼、有效期限、使用次數及顯示訊息。

📚 動態題庫系統：

從 JSON 檔案載入題庫。

隨機排序題目，提供不同的測驗體驗。

即時顯示答案對錯與詳盡解析。

📊 即時統計：測驗結束後立即顯示分數與正確率。

📱 PWA 支援：

可被「新增至主畫面」，提供類似原生 App 的體驗。

透過 Service Worker 實現離線快取，無網路也能使用。

🔒 內容加密 (可選)：提供工具函式，可將題庫 JSON 檔案加密，增加內容安全性。

🚀 易於部署：純靜態檔案，可輕鬆部署到 GitHub Pages, Netlify, Vercel 等任何靜態網站託管服務。

📁 專案結構
/
├── index.html              # 應用主入口 HTML 檔案
├── style.css               # 主要樣式表
├── auth_config.js          # 【商家主要設定檔】授權碼、系統規則設定
├── auth.js                 # 授權系統核心邏輯
├── quiz_app.js             # 題庫應用核心邏輯
├── content_protection.js   # 題庫內容加密/解密邏輯
├── new_questions.json      # 題庫資料來源 (JSON 格式)
├── manifest.json           # PWA 設定檔
├── sw.js                   # Service Worker (PWA 離線功能)
├── README.md               # 專案說明文件
├── LICENSE                 # 授權條款
├── .gitignore              # Git 忽略清單
└── icons/                  # PWA 所需的應用程式圖示
    ├── icon-192x192.png
    └── icon-512x512.png

🚀 快速開始
1. 準備
無需安裝任何複雜的工具，只需要一個文字編輯器（如 VS Code）和一個現代瀏覽器。

2. 設定授權碼
打開 auth_config.js 檔案。

在 codes 陣列中，修改或新增您要給客戶的授權碼。

同時，您也可以修改 settings 和 messages 物件來自訂系統行為與顯示文字。

// auth_config.js
const AUTH_CONFIG = {
    codes: [
        {
            code: "YOUR-PREMIUM-CODE-2025", // 您的授權碼
            name: "高級版授權",
            expires: "2025-12-31",      // 過期日
            maxUses: 100,               // 最大使用次數
            isActive: true
        },
        // ...更多授權碼
    ],
    // ...其他設定
};

3. (可選) 加密題庫
用瀏覽器打開本地的 index.html。

按下 F12 鍵打開開發者工具，切換到 Console (主控台)。

輸入 createEncryptedQuestions() 並按 Enter。

瀏覽器將下載 encrypted_questions.json 檔案。

用此加密檔案取代專案中的 new_questions.json。

修改 content_protection.js 中的 loadQuestions 函式，將 fetch('new_questions.json') 改為 fetch('encrypted_questions.json') 並啟用解密流程。

4. 部署
將專案資料夾中的所有檔案上傳到您選擇的靜態網站託管服務，例如 GitHub Pages, Netlify 或 Vercel。

詳細步驟請參考 🚀 商家快速設置指南.md。

🎨 客製化
外觀樣式：所有樣式都定義在 style.css 中。您可以修改其中的 CSS 變數（如 --primary-color）來快速更換主題顏色，或修改對應的 class 來調整佈局。

題庫內容：直接修改 new_questions.json 檔案即可更新題目。請確保維持原有的 JSON 格式。

應用程式圖示：替換 icons/ 資料夾中的圖示，並在 manifest.json 中更新對應的路徑。

This project provides a robust and flexible solution for creating a paid quiz application with minimal technical overhead.

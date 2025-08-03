// 授權配置檔案
// 商家可以修改此檔案來設定授權碼和相關設置

const AUTH_CONFIG = {
    // 授權碼列表 - 商家可以添加多個授權碼
    codes: [
        {
            code: "AIQUIZ2024",
            name: "AI題庫練習授權",
            description: "完整版AI應用規劃師題庫練習",
            expires: null, // null表示永不過期，或設定日期如 "2024-12-31"
            maxUses: null, // null表示無限制使用，或設定數字如 100
            isActive: true
        },
        {
            code: "PREMIUM2024",
            name: "高級版授權",
            description: "包含所有功能的高級版本",
            expires: "2024-12-31",
            maxUses: 50,
            isActive: true
        },
        {
            code: "TRIAL2024",
            name: "試用版授權",
            description: "7天試用版本",
            expires: "2024-08-07",
            maxUses: 10,
            isActive: true
        }
    ],
    
    // 系統設置
    settings: {
        // 是否記住授權狀態（用戶下次訪問時不需要重新輸入）
        rememberAuth: true,
        
        // 授權會話超時時間（毫秒）24小時 = 24 * 60 * 60 * 1000
        sessionTimeout: 24 * 60 * 60 * 1000,
        
        // 是否允許離線使用（授權後可離線使用）
        allowOffline: true,
        
        // 最大錯誤嘗試次數
        maxAttempts: 5,
        
        // 錯誤嘗試後的鎖定時間（毫秒）
        lockoutTime: 15 * 60 * 1000, // 15分鐘
        
        // 是否顯示授權碼提示
        showHints: true,
        
        // 聯繫資訊（當用戶需要幫助時顯示）
        contact: {
            email: "service@sandplayshop.com",
            website: "https://www.sandplayshop.com",
            phone: "+886-970191238"
        }
    },
    
    // 界面文字設定
    messages: {
        title: "AI 應用規劃師題庫練習",
        subtitle: "請輸入授權碼以開始使用",
        placeholder: "請輸入您的授權碼",
        buttonText: "驗證授權",
        successMessage: "授權驗證成功！正在載入應用...",
        errorMessages: {
            invalid: "授權碼無效，請檢查後重新輸入",
            expired: "授權碼已過期，請聯繫客服更新",
            maxUses: "授權碼使用次數已達上限",
            locked: "嘗試次數過多，請稍後再試",
            network: "網路連線錯誤，請檢查網路後重試"
        },
        helpText: "如果您還沒有授權碼，請聯繫客服取得",
        contactText: "需要幫助？"
    }
};

// 加密金鑰（用於題庫內容保護）
const ENCRYPTION_KEY = "AI_QUIZ_PROTECTION_2024";

// 導出配置（供其他檔案使用）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AUTH_CONFIG, ENCRYPTION_KEY };
}


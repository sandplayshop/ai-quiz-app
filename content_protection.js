// 內容保護系統
class ContentProtection {
    constructor() {
        this.encryptionKey = ENCRYPTION_KEY;
        this.isContentLoaded = false;
        this.questions = [];
    }

    // 簡單的XOR加密函數
    xorEncrypt(text, key) {
        let result = '';
        for (let i = 0; i < text.length; i++) {
            result += String.fromCharCode(
                text.charCodeAt(i) ^ key.charCodeAt(i % key.length)
            );
        }
        return result;
    }

    // XOR解密函數（與加密相同）
    xorDecrypt(encrypted, key) {
        return this.xorEncrypt(encrypted, key);
    }

    // Base64編碼
    base64Encode(text) {
        return btoa(unescape(encodeURIComponent(text)));
    }

    // Base64解碼
    base64Decode(encoded) {
        return decodeURIComponent(escape(atob(encoded)));
    }

    // 加密題庫內容
    encryptQuestions(questions) {
        try {
            // 轉換為JSON字符串
            const jsonStr = JSON.stringify(questions);
            
            // 先進行XOR加密
            const xorEncrypted = this.xorEncrypt(jsonStr, this.encryptionKey);
            
            // 再進行Base64編碼
            const finalEncrypted = this.base64Encode(xorEncrypted);
            
            return finalEncrypted;
        } catch (error) {
            console.error('加密失敗:', error);
            return null;
        }
    }

    // 解密題庫內容
    decryptQuestions(encryptedData) {
        try {
            // 檢查用戶是否已授權
            if (!authSystem || !authSystem.isAuthenticated) {
                throw new Error('未授權訪問');
            }

            // 先進行Base64解碼
            const base64Decoded = this.base64Decode(encryptedData);
            
            // 再進行XOR解密
            const decrypted = this.xorDecrypt(base64Decoded, this.encryptionKey);
            
            // 解析JSON
            const questions = JSON.parse(decrypted);
            
            return questions;
        } catch (error) {
            console.error('解密失敗:', error);
            return null;
        }
    }

    // 載入並解密題庫
    async loadQuestions() {
        try {
            // 檢查是否已經載入
            if (this.isContentLoaded && this.questions.length > 0) {
                return this.questions;
            }

            // 檢查授權狀態
            if (!authSystem || !authSystem.isAuthenticated) {
                throw new Error('請先完成授權驗證');
            }

            console.log('開始載入題庫...');

            // 直接載入原始檔案（暫時跳過加密檔案）
            let questionsData;
            try {
                console.log('載入原始題庫檔案...');
                const response = await fetch('new_questions.json');
                if (!response.ok) {
                    throw new Error(`HTTP錯誤: ${response.status}`);
                }
                questionsData = await response.json();
                console.log('成功載入題庫，題目數量:', questionsData.length);
            } catch (error) {
                console.error('載入題庫檔案失敗:', error);
                throw new Error('無法載入題庫檔案: ' + error.message);
            }

            // 驗證題庫格式
            if (!Array.isArray(questionsData) || questionsData.length === 0) {
                throw new Error('題庫格式錯誤或為空');
            }

            this.questions = questionsData;
            this.isContentLoaded = true;

            console.log('題庫載入完成');
            return this.questions;
        } catch (error) {
            console.error('載入題庫失敗:', error);
            throw error;
        }
    }

    // 獲取題庫統計資訊
    getQuestionStats() {
        if (!this.isContentLoaded || this.questions.length === 0) {
            return null;
        }

        const stats = {
            total: this.questions.length,
            categories: {},
            difficulties: {}
        };

        this.questions.forEach(q => {
            // 統計分類
            const category = q.分類 || '未分類';
            stats.categories[category] = (stats.categories[category] || 0) + 1;

            // 統計難度
            const difficulty = q.難度 || '未知';
            stats.difficulties[difficulty] = (stats.difficulties[difficulty] || 0) + 1;
        });

        return stats;
    }

    // 根據條件篩選題目
    filterQuestions(options = {}) {
        if (!this.isContentLoaded || this.questions.length === 0) {
            return [];
        }

        let filtered = [...this.questions];

        // 按分類篩選
        if (options.categories && options.categories.length > 0) {
            filtered = filtered.filter(q => 
                options.categories.includes(q.分類)
            );
        }

        // 按難度篩選
        if (options.difficulties && options.difficulties.length > 0) {
            filtered = filtered.filter(q => 
                options.difficulties.includes(q.難度)
            );
        }

        // 按題號範圍篩選
        if (options.startNumber && options.endNumber) {
            filtered = filtered.filter(q => 
                q.題號 >= options.startNumber && q.題號 <= options.endNumber
            );
        }

        // 隨機排序
        if (options.shuffle) {
            for (let i = filtered.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [filtered[i], filtered[j]] = [filtered[j], filtered[i]];
            }
        }

        // 限制數量
        if (options.limit && options.limit > 0) {
            filtered = filtered.slice(0, options.limit);
        }

        return filtered;
    }

    // 清除載入的內容（登出時使用）
    clearContent() {
        this.questions = [];
        this.isContentLoaded = false;
    }
}

// 創建全局內容保護實例
const contentProtection = new ContentProtection();

// 工具函數：為現有的題庫檔案創建加密版本
async function createEncryptedQuestions() {
    try {
        const response = await fetch('new_questions.json');
        const questions = await response.json();
        
        const encrypted = contentProtection.encryptQuestions(questions);
        
        console.log('加密後的題庫內容：');
        console.log(encrypted);
        
        // 創建下載連結
        const blob = new Blob([encrypted], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'encrypted_questions.json';
        a.click();
        URL.revokeObjectURL(url);
        
        return encrypted;
    } catch (error) {
        console.error('創建加密題庫失敗:', error);
        return null;
    }
}

// 在開發者控制台中可以使用的工具函數
window.createEncryptedQuestions = createEncryptedQuestions;


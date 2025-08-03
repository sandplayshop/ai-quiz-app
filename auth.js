// 授權驗證系統
class AuthSystem {
    constructor() {
        this.isAuthenticated = false;
        this.currentAuth = null;
        this.attemptCount = 0;
        this.lockoutUntil = null;
        this.init();
    }

    init() {
        // 檢查是否已經授權
        this.checkExistingAuth();
        
        // 如果未授權，顯示授權界面
        if (!this.isAuthenticated) {
            this.showAuthInterface();
        } else {
            this.showMainApp();
        }
    }

    checkExistingAuth() {
        if (!AUTH_CONFIG.settings.rememberAuth) return;

        const savedAuth = localStorage.getItem('quiz_auth');
        if (!savedAuth) return;

        try {
            const authData = JSON.parse(savedAuth);
            const now = Date.now();

            // 檢查是否過期
            if (authData.expires && now > authData.expires) {
                localStorage.removeItem('quiz_auth');
                return;
            }

            // 檢查授權碼是否仍然有效
            const authCode = AUTH_CONFIG.codes.find(c => c.code === authData.code);
            if (!authCode || !authCode.isActive) {
                localStorage.removeItem('quiz_auth');
                return;
            }

            // 檢查授權碼是否過期
            if (authCode.expires && now > new Date(authCode.expires).getTime()) {
                localStorage.removeItem('quiz_auth');
                return;
            }

            this.isAuthenticated = true;
            this.currentAuth = authData;
        } catch (error) {
            localStorage.removeItem('quiz_auth');
        }
    }

    showAuthInterface() {
        // 隱藏主應用
        const appContainer = document.getElementById('app-container');
        if (appContainer) {
            appContainer.style.display = 'none';
        }

        // 創建授權界面
        this.createAuthInterface();
    }

    createAuthInterface() {
        // 創建授權界面HTML
        const authHTML = `
            <div id="auth-container" class="auth-container">
                <div class="auth-card">
                    <div class="auth-header">
                        <h1>${AUTH_CONFIG.messages.title}</h1>
                        <p>${AUTH_CONFIG.messages.subtitle}</p>
                    </div>
                    
                    <div class="auth-form">
                        <div class="input-group">
                            <input 
                                type="text" 
                                id="auth-code-input" 
                                placeholder="${AUTH_CONFIG.messages.placeholder}"
                                maxlength="50"
                                autocomplete="off"
                            >
                            <button id="auth-submit-btn" onclick="authSystem.verifyCode()">
                                ${AUTH_CONFIG.messages.buttonText}
                            </button>
                        </div>
                        
                        <div id="auth-message" class="auth-message"></div>
                        
                        ${AUTH_CONFIG.settings.showHints ? `
                            <div class="auth-help">
                                <p>${AUTH_CONFIG.messages.helpText}</p>
                            </div>
                        ` : ''}
                        
                        <div class="auth-contact">
                            <p>${AUTH_CONFIG.messages.contactText}</p>
                            <div class="contact-info">
                                ${AUTH_CONFIG.settings.contact.email ? `
                                    <a href="mailto:${AUTH_CONFIG.settings.contact.email}">
                                        📧 ${AUTH_CONFIG.settings.contact.email}
                                    </a>
                                ` : ''}
                                ${AUTH_CONFIG.settings.contact.website ? `
                                    <a href="${AUTH_CONFIG.settings.contact.website}" target="_blank">
                                        🌐 官方網站
                                    </a>
                                ` : ''}
                                ${AUTH_CONFIG.settings.contact.phone ? `
                                    <a href="tel:${AUTH_CONFIG.settings.contact.phone}">
                                        📞 ${AUTH_CONFIG.settings.contact.phone}
                                    </a>
                                ` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 插入到頁面中
        document.body.insertAdjacentHTML('afterbegin', authHTML);

        // 添加樣式
        this.addAuthStyles();

        // 綁定事件
        this.bindAuthEvents();
    }

    addAuthStyles() {
        const style = document.createElement('style');
        style.textContent = `
            .auth-container {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                display: flex;
                justify-content: center;
                align-items: center;
                z-index: 10000;
                font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
            }

            .auth-card {
                background: white;
                border-radius: 16px;
                padding: 2rem;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
                width: 90%;
                max-width: 400px;
                text-align: center;
            }

            .auth-header h1 {
                color: #333;
                margin: 0 0 0.5rem 0;
                font-size: 1.5rem;
                font-weight: 600;
            }

            .auth-header p {
                color: #666;
                margin: 0 0 2rem 0;
                font-size: 0.95rem;
            }

            .input-group {
                display: flex;
                flex-direction: column;
                gap: 1rem;
                margin-bottom: 1rem;
            }

            #auth-code-input {
                padding: 0.75rem 1rem;
                border: 2px solid #e1e5e9;
                border-radius: 8px;
                font-size: 1rem;
                text-align: center;
                letter-spacing: 1px;
                transition: border-color 0.3s;
            }

            #auth-code-input:focus {
                outline: none;
                border-color: #4a90e2;
            }

            #auth-submit-btn {
                background: #4a90e2;
                color: white;
                border: none;
                padding: 0.75rem 1.5rem;
                border-radius: 8px;
                font-size: 1rem;
                font-weight: 500;
                cursor: pointer;
                transition: background-color 0.3s;
            }

            #auth-submit-btn:hover {
                background: #357abd;
            }

            #auth-submit-btn:disabled {
                background: #ccc;
                cursor: not-allowed;
            }

            .auth-message {
                min-height: 1.5rem;
                margin: 1rem 0;
                font-size: 0.9rem;
                font-weight: 500;
            }

            .auth-message.success {
                color: #28a745;
            }

            .auth-message.error {
                color: #dc3545;
            }

            .auth-help {
                margin: 1.5rem 0;
                padding: 1rem;
                background: #f8f9fa;
                border-radius: 8px;
                font-size: 0.85rem;
                color: #666;
            }

            .auth-contact {
                margin-top: 2rem;
                padding-top: 1.5rem;
                border-top: 1px solid #e1e5e9;
                font-size: 0.85rem;
                color: #666;
            }

            .contact-info {
                display: flex;
                flex-direction: column;
                gap: 0.5rem;
                margin-top: 0.5rem;
            }

            .contact-info a {
                color: #4a90e2;
                text-decoration: none;
                font-size: 0.8rem;
            }

            .contact-info a:hover {
                text-decoration: underline;
            }

            @media (max-width: 480px) {
                .auth-card {
                    margin: 1rem;
                    padding: 1.5rem;
                }
                
                .auth-header h1 {
                    font-size: 1.3rem;
                }
            }
        `;
        document.head.appendChild(style);
    }

    bindAuthEvents() {
        const input = document.getElementById('auth-code-input');
        const button = document.getElementById('auth-submit-btn');

        // Enter鍵提交
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.verifyCode();
            }
        });

        // 輸入時清除錯誤訊息
        input.addEventListener('input', () => {
            this.clearMessage();
        });
    }

    verifyCode() {
        const input = document.getElementById('auth-code-input');
        const button = document.getElementById('auth-submit-btn');
        const code = input.value.trim().toUpperCase();

        // 檢查是否被鎖定
        if (this.isLockedOut()) {
            this.showMessage('error', AUTH_CONFIG.messages.errorMessages.locked);
            return;
        }

        if (!code) {
            this.showMessage('error', '請輸入授權碼');
            return;
        }

        // 禁用按鈕防止重複提交
        button.disabled = true;
        this.showMessage('info', '驗證中...');

        // 模擬驗證延遲
        setTimeout(() => {
            const result = this.validateCode(code);
            
            if (result.success) {
                this.handleAuthSuccess(result.authCode);
            } else {
                this.handleAuthError(result.error);
            }
            
            button.disabled = false;
        }, 500);
    }

    validateCode(code) {
        const authCode = AUTH_CONFIG.codes.find(c => 
            c.code === code && c.isActive
        );

        if (!authCode) {
            this.attemptCount++;
            return { success: false, error: 'invalid' };
        }

        // 檢查是否過期
        if (authCode.expires) {
            const expireDate = new Date(authCode.expires);
            if (Date.now() > expireDate.getTime()) {
                return { success: false, error: 'expired' };
            }
        }

        // 檢查使用次數（這裡簡化處理，實際應用可能需要後端記錄）
        if (authCode.maxUses) {
            const usageKey = `usage_${code}`;
            const currentUsage = parseInt(localStorage.getItem(usageKey) || '0');
            if (currentUsage >= authCode.maxUses) {
                return { success: false, error: 'maxUses' };
            }
            localStorage.setItem(usageKey, (currentUsage + 1).toString());
        }

        return { success: true, authCode };
    }

    handleAuthSuccess(authCode) {
        this.showMessage('success', AUTH_CONFIG.messages.successMessage);
        
        // 保存授權狀態
        if (AUTH_CONFIG.settings.rememberAuth) {
            const authData = {
                code: authCode.code,
                name: authCode.name,
                timestamp: Date.now(),
                expires: Date.now() + AUTH_CONFIG.settings.sessionTimeout
            };
            localStorage.setItem('quiz_auth', JSON.stringify(authData));
        }

        this.isAuthenticated = true;
        this.currentAuth = authCode;
        this.attemptCount = 0;

        // 延遲顯示主應用
        setTimeout(() => {
            this.showMainApp();
        }, 1000);
    }

    handleAuthError(errorType) {
        const errorMessage = AUTH_CONFIG.messages.errorMessages[errorType] || 
                           AUTH_CONFIG.messages.errorMessages.invalid;
        this.showMessage('error', errorMessage);

        // 檢查是否需要鎖定
        if (this.attemptCount >= AUTH_CONFIG.settings.maxAttempts) {
            this.lockoutUntil = Date.now() + AUTH_CONFIG.settings.lockoutTime;
            this.showMessage('error', AUTH_CONFIG.messages.errorMessages.locked);
        }
    }

    isLockedOut() {
        if (!this.lockoutUntil) return false;
        if (Date.now() > this.lockoutUntil) {
            this.lockoutUntil = null;
            this.attemptCount = 0;
            return false;
        }
        return true;
    }

    showMessage(type, message) {
        const messageEl = document.getElementById('auth-message');
        if (messageEl) {
            messageEl.textContent = message;
            messageEl.className = `auth-message ${type}`;
        }
    }

    clearMessage() {
        const messageEl = document.getElementById('auth-message');
        if (messageEl) {
            messageEl.textContent = '';
            messageEl.className = 'auth-message';
        }
    }

    showMainApp() {
        // 移除授權界面
        const authContainer = document.getElementById('auth-container');
        if (authContainer) {
            authContainer.remove();
        }

        // 顯示主應用
        const appContainer = document.getElementById('app-container');
        if (appContainer) {
            appContainer.style.display = 'flex';
        }

        // 初始化主應用（延遲執行確保DOM準備就緒）
        setTimeout(() => {
            if (typeof loadQuizData === 'function') {
                loadQuizData();
            } else {
                console.error('loadQuizData函數未找到');
            }
        }, 100);
    }

    logout() {
        localStorage.removeItem('quiz_auth');
        this.isAuthenticated = false;
        this.currentAuth = null;
        location.reload();
    }
}

// 創建全局授權系統實例
let authSystem;

// 當頁面載入完成後初始化授權系統
document.addEventListener('DOMContentLoaded', () => {
    authSystem = new AuthSystem();
});


/**
 * ==================================================================================
 * AI 題庫應用程式核心邏輯 (quiz_app.js)
 * ==================================================================================
 * 負責處理授權成功後的所有題庫相關功能，包括：
 * 1. 載入和顯示題目
 * 2. 處理使用者的選擇和互動
 * 3. 判斷答案對錯並提供反饋
 * 4. 計算分數並顯示最終結果
 * 5. 提供重新開始測驗的功能
 * ==================================================================================
 */

class QuizApp {
    /**
     * QuizApp 的建構函數
     * @param {HTMLElement} container - 主應用程式的容器元素
     */
    constructor(container) {
        // --- DOM 元素 ---
        this.appContainer = container; // 主容器

        // --- 狀態變數 ---
        this.allQuestions = []; // 從 JSON 載入的所有題目
        this.currentQuizQuestions = []; // 當前測驗使用的題目
        this.currentQuestionIndex = 0; // 當前題目的索引
        this.userAnswers = {}; // 用戶的答案記錄 {題號: '選項'}
        this.score = 0; // 當前分數
        this.isAnswered = false; // 當前題目是否已回答
    }

    /**
     * 初始化應用程式
     * @param {Array} questions - 從 contentProtection 載入的題庫陣列
     */
    init(questions) {
        if (!questions || questions.length === 0) {
            this.appContainer.innerHTML = `<div class="error-message">錯誤：無法載入題庫資料。</div>`;
            return;
        }
        this.allQuestions = questions;
        this.renderStartScreen();
    }

    /**
     * 渲染測驗開始畫面
     */
    renderStartScreen() {
        const stats = contentProtection.getQuestionStats();
        this.appContainer.innerHTML = `
            <div class="quiz-container">
                <div class="start-screen">
                    <h2>歡迎來到 AI 應用規劃師題庫練習</h2>
                    <p>準備好挑戰自己了嗎？</p>
                    <div class="quiz-stats">
                        <p><strong>總題數：</strong> ${stats.total} 題</p>
                        <p><strong>題庫分類：</strong> ${Object.keys(stats.categories).join('、')}</p>
                    </div>
                    <button id="start-quiz-btn" class="quiz-btn primary">開始測驗</button>
                    <button id="logout-btn" class="quiz-btn secondary">登出</button>
                </div>
            </div>
        `;

        // 綁定事件
        document.getElementById('start-quiz-btn').addEventListener('click', () => this.startQuiz());
        document.getElementById('logout-btn').addEventListener('click', () => {
            if (confirm('確定要登出嗎？')) {
                authSystem.logout();
            }
        });
    }

    /**
     * 開始測驗
     */
    startQuiz() {
        // 重置狀態
        this.currentQuestionIndex = 0;
        this.score = 0;
        this.userAnswers = {};
        
        // 隨機排序題目，讓每次測驗都有不同體驗
        this.currentQuizQuestions = [...this.allQuestions].sort(() => Math.random() - 0.5);
        
        this.renderQuestion();
    }

    /**
     * 渲染當前題目
     */
    renderQuestion() {
        this.isAnswered = false;
        const question = this.currentQuizQuestions[this.currentQuestionIndex];
        const progress = `${this.currentQuestionIndex + 1} / ${this.currentQuizQuestions.length}`;

        const optionsHTML = ['A', 'B', 'C', 'D'].map(optionKey => {
            const optionText = question[`選項${optionKey}`];
            return `
                <button class="option-btn" data-option="${optionKey}">
                    <span class="option-prefix">${optionKey}</span>
                    <span class="option-text">${optionText}</span>
                </button>
            `;
        }).join('');

        this.appContainer.innerHTML = `
            <div class="quiz-container">
                <div class="quiz-header">
                    <span class="progress">${progress}</span>
                    <span class="category">${question.分類 || '綜合'}</span>
                </div>
                <div class="question-area">
                    <p class="question-text">${question.題號}. ${question.題目}</p>
                </div>
                <div class="options-area">
                    ${optionsHTML}
                </div>
                <div id="feedback-area" class="feedback-area"></div>
                <div class="navigation-area">
                    <button id="next-question-btn" class="quiz-btn" style="display: none;">下一題</button>
                </div>
            </div>
        `;

        // 綁定選項按鈕事件
        document.querySelectorAll('.option-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleOptionSelect(e));
        });
        
        // 綁定下一題按鈕事件
        document.getElementById('next-question-btn').addEventListener('click', () => this.nextQuestion());
    }

    /**
     * 處理使用者選擇答案的事件
     * @param {Event} e - 點擊事件對象
     */
    handleOptionSelect(e) {
        if (this.isAnswered) return; // 如果已回答，則不處理
        this.isAnswered = true;

        const selectedBtn = e.currentTarget;
        const selectedOption = selectedBtn.dataset.option;
        const question = this.currentQuizQuestions[this.currentQuestionIndex];
        const isCorrect = selectedOption === question.答案;

        // 記錄答案
        this.userAnswers[question.題號] = selectedOption;

        // 更新分數
        if (isCorrect) {
            this.score++;
        }

        // 顯示回饋
        this.showFeedback(isCorrect, question);
    }

    /**
     * 顯示答案回饋（對錯及解析）
     * @param {boolean} isCorrect - 答案是否正確
     * @param {object} question - 當前的題目物件
     */
    showFeedback(isCorrect, question) {
        const feedbackArea = document.getElementById('feedback-area');
        const nextBtn = document.getElementById('next-question-btn');

        // 標示所有選項的對錯
        document.querySelectorAll('.option-btn').forEach(btn => {
            const option = btn.dataset.option;
            if (option === question.答案) {
                btn.classList.add('correct'); // 正確答案標示為綠色
            } else {
                btn.classList.add('incorrect'); // 錯誤答案標示為紅色
            }
            btn.disabled = true; // 禁用所有按鈕
        });
        
        // 顯示解析
        feedbackArea.innerHTML = `
            <div class="feedback-result ${isCorrect ? 'correct' : 'incorrect'}">
                ${isCorrect ? '回答正確！' : '回答錯誤！'}
            </div>
            <div class="feedback-explanation">
                <h4>答案解析：</h4>
                <p>${question.解析.replace(/\n/g, '<br>')}</p>
            </div>
        `;
        feedbackArea.style.display = 'block';
        nextBtn.style.display = 'inline-block';
    }
    
    /**
     * 前往下一題或顯示結果
     */
    nextQuestion() {
        this.currentQuestionIndex++;
        if (this.currentQuestionIndex < this.currentQuizQuestions.length) {
            this.renderQuestion();
        } else {
            this.renderResultsScreen();
        }
    }

    /**
     * 渲染最終結果畫面
     */
    renderResultsScreen() {
        const percentage = Math.round((this.score / this.currentQuizQuestions.length) * 100);
        this.appContainer.innerHTML = `
            <div class="quiz-container">
                <div class="results-screen">
                    <h2>測驗完成！</h2>
                    <p>您的成績</p>
                    <div class="final-score">${this.score} / ${this.currentQuizQuestions.length}</div>
                    <div class="score-percentage">${percentage}%</div>
                    <div class="results-actions">
                        <button id="restart-quiz-btn" class="quiz-btn primary">重新測驗</button>
                        <button id="logout-btn-results" class="quiz-btn secondary">登出</button>
                    </div>
                </div>
            </div>
        `;

        // 綁定事件
        document.getElementById('restart-quiz-btn').addEventListener('click', () => this.renderStartScreen());
        document.getElementById('logout-btn-results').addEventListener('click', () => {
             if (confirm('確定要登出嗎？')) {
                authSystem.logout();
            }
        });
    }
}


/**
 * ==================================================================================
 * 應用程式進入點
 * ==================================================================================
 * 這個函數會由 auth.js 在授權成功後呼叫。
 * ==================================================================================
 */
async function loadQuizData() {
    try {
        // 1. 從 contentProtection 模組安全地載入題庫資料
        const questions = await contentProtection.loadQuestions();

        // 2. 找到主應用的容器元素
        //    **重要**：請確保您的 index.html 中有 <div id="app-container"></div>
        const appContainer = document.createElement('div');
        appContainer.id = 'app-container';
        document.body.appendChild(appContainer);

        // 3. 創建並初始化 QuizApp
        const quizApp = new QuizApp(appContainer);
        quizApp.init(questions);

        // 4. 顯示主應用容器
        appContainer.style.display = 'block';

    } catch (error) {
        console.error('初始化題庫應用失敗:', error);
        // 如果載入失敗，在頁面上顯示錯誤訊息
        const appContainer = document.getElementById('app-container') || document.body;
        appContainer.innerHTML = `<div class="error-message">錯誤：初始化題庫失敗。請檢查您的網路連線或聯繫客服。<br><small>${error.message}</small></div>`;
        appContainer.style.display = 'block';
    }
}

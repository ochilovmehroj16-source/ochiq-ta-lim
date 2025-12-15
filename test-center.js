// ============================================
// TEST CENTER SCRIPT
// ============================================

import { getCurrentUser, logout, requireAuth } from '../shared/auth.js';

let testTimer = null;
let timeRemaining = 60 * 60; // 60 minutes in seconds
let currentQuestion = 1;
let totalQuestions = 50;
let answers = {};
let markedForReview = new Set();
let warningCount = 3;
let autosaveInterval = null;
let isTestStarted = false;

document.addEventListener('DOMContentLoaded', () => {
    initializeTestCenter();
});

async function initializeTestCenter() {
    if (!requireAuth()) {
        return;
    }

    loadUserData();
    initSidebar();
    initUserMenu();
    initTestControls();
    initBlurWarning();
    initLogout();
    loadSavedProgress();
}

function loadUserData() {
    const user = getCurrentUser();
    if (user) {
        const userNameEl = document.getElementById('userName');
        const userEmailEl = document.getElementById('userEmail');
        const userAvatarEl = document.getElementById('userAvatar');
        
        if (userNameEl) userNameEl.textContent = user.user?.name || 'Nomzod';
        if (userEmailEl) userEmailEl.textContent = user.email || 'candidate@example.com';
        if (userAvatarEl) {
            const name = user.user?.name || 'N';
            userAvatarEl.textContent = name.charAt(0).toUpperCase();
        }
    }
}

function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebarToggle');
    
    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
}

function initUserMenu() {
    const userMenu = document.getElementById('userMenu');
    const userAvatar = document.getElementById('userAvatar');
    
    if (userAvatar) {
        userAvatar.addEventListener('click', (e) => {
            e.stopPropagation();
            userMenu.classList.toggle('active');
        });
    }
    
    document.addEventListener('click', (e) => {
        if (!userMenu.contains(e.target)) {
            userMenu.classList.remove('active');
        }
    });
}

function initTestControls() {
    const startBtn = document.getElementById('startTestBtn');
    const prevBtn = document.getElementById('prevQuestionBtn');
    const nextBtn = document.getElementById('nextQuestionBtn');
    const markBtn = document.getElementById('markForReviewBtn');
    const submitBtn = document.getElementById('submitTestBtn');
    const cancelSubmitBtn = document.getElementById('cancelSubmitBtn');
    const confirmSubmitBtn = document.getElementById('confirmSubmitBtn');
    
    if (startBtn) {
        startBtn.addEventListener('click', startTest);
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => navigateQuestion(-1));
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => navigateQuestion(1));
    }
    
    if (markBtn) {
        markBtn.addEventListener('click', toggleMarkForReview);
    }
    
    if (submitBtn) {
        submitBtn.addEventListener('click', showSubmitModal);
    }
    
    if (cancelSubmitBtn) {
        cancelSubmitBtn.addEventListener('click', closeSubmitModal);
    }
    
    if (confirmSubmitBtn) {
        confirmSubmitBtn.addEventListener('click', submitTest);
    }
    
    // Generate question numbers
    generateQuestionNumbers();
}

function startTest() {
    isTestStarted = true;
    document.querySelector('.test-instructions').style.display = 'none';
    document.getElementById('testContent').style.display = 'block';
    
    startTimer();
    startAutosave();
    loadQuestion(1);
    
    // Prevent navigation
    window.addEventListener('beforeunload', handleBeforeUnload);
}

function startTimer() {
    updateTimerDisplay();
    testTimer = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 0) {
            clearInterval(testTimer);
            submitTest(true); // Auto submit
        }
    }, 1000);
}

function updateTimerDisplay() {
    const hours = Math.floor(timeRemaining / 3600);
    const minutes = Math.floor((timeRemaining % 3600) / 60);
    const seconds = timeRemaining % 60;
    
    const display = document.getElementById('timerDisplay');
    if (display) {
        display.textContent = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        
        // Change color when time is running out
        if (timeRemaining < 300) { // Less than 5 minutes
            display.style.color = '#EF4444';
        } else if (timeRemaining < 600) { // Less than 10 minutes
            display.style.color = '#FBBF24';
        }
    }
}

function startAutosave() {
    autosaveInterval = setInterval(() => {
        saveProgress();
        showAutosaveIndicator();
    }, 30000); // Every 30 seconds
}

function showAutosaveIndicator() {
    const indicator = document.getElementById('autosaveIndicator');
    if (indicator) {
        indicator.style.opacity = '1';
        setTimeout(() => {
            indicator.style.opacity = '0';
        }, 2000);
    }
}

function saveProgress() {
    const progress = {
        timeRemaining,
        currentQuestion,
        answers,
        markedForReview: Array.from(markedForReview),
        timestamp: Date.now()
    };
    localStorage.setItem('test_progress', JSON.stringify(progress));
}

function loadSavedProgress() {
    const saved = localStorage.getItem('test_progress');
    if (saved) {
        try {
            const progress = JSON.parse(saved);
            // Only load if less than 24 hours old
            if (Date.now() - progress.timestamp < 24 * 60 * 60 * 1000) {
                timeRemaining = progress.timeRemaining;
                currentQuestion = progress.currentQuestion;
                answers = progress.answers || {};
                markedForReview = new Set(progress.markedForReview || []);
            }
        } catch (e) {
            console.error('Error loading progress:', e);
        }
    }
}

function loadQuestion(num) {
    currentQuestion = num;
    document.getElementById('currentQuestion').textContent = num;
    document.getElementById('progressFill').style.width = `${(num / totalQuestions) * 100}%`;
    
    // Update navigation buttons
    document.getElementById('prevQuestionBtn').disabled = num === 1;
    document.getElementById('nextQuestionBtn').disabled = num === totalQuestions;
    
    // Load question (mock data)
    const questionText = document.getElementById('questionText');
    const optionsContainer = document.getElementById('questionOptions');
    
    questionText.textContent = `Savol ${num}: Matematika fanidan test savoli. Quyidagilardan qaysi biri to'g'ri?`;
    
    optionsContainer.innerHTML = '';
    ['A', 'B', 'C', 'D'].forEach((option, index) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option-item';
        if (answers[num] === index) {
            optionDiv.classList.add('selected');
        }
        optionDiv.innerHTML = `
            <input type="radio" name="question${num}" value="${index}" id="option${num}_${index}" ${answers[num] === index ? 'checked' : ''}>
            <label for="option${num}_${index}">
                <span class="option-letter">${option}</span>
                <span class="option-text">Javob variant ${option}</span>
            </label>
        `;
        optionsContainer.appendChild(optionDiv);
        
        optionDiv.querySelector('input').addEventListener('change', (e) => {
            answers[num] = index;
            saveProgress();
            updateQuestionNumbers();
        });
    });
    
    // Update mark for review button
    const markBtn = document.getElementById('markForReviewBtn');
    if (markedForReview.has(num)) {
        markBtn.classList.add('active');
        markBtn.textContent = 'Belgidan olib tashlash';
    } else {
        markBtn.classList.remove('active');
        markBtn.textContent = 'Ko\'rib chiqish uchun belgilash';
    }
    
    updateQuestionNumbers();
}

function navigateQuestion(direction) {
    const newQuestion = currentQuestion + direction;
    if (newQuestion >= 1 && newQuestion <= totalQuestions) {
        loadQuestion(newQuestion);
    }
}

function toggleMarkForReview() {
    if (markedForReview.has(currentQuestion)) {
        markedForReview.delete(currentQuestion);
    } else {
        markedForReview.add(currentQuestion);
    }
    saveProgress();
    loadQuestion(currentQuestion);
}

function generateQuestionNumbers() {
    const container = document.getElementById('questionNumbers');
    if (!container) return;
    
    container.innerHTML = '';
    for (let i = 1; i <= totalQuestions; i++) {
        const btn = document.createElement('button');
        btn.className = 'question-number-btn';
        btn.textContent = i;
        btn.addEventListener('click', () => loadQuestion(i));
        container.appendChild(btn);
    }
}

function updateQuestionNumbers() {
    document.querySelectorAll('.question-number-btn').forEach((btn, index) => {
        const questionNum = index + 1;
        btn.classList.remove('answered', 'marked', 'current');
        
        if (answers[questionNum] !== undefined) {
            btn.classList.add('answered');
        }
        if (markedForReview.has(questionNum)) {
            btn.classList.add('marked');
        }
        if (questionNum === currentQuestion) {
            btn.classList.add('current');
        }
    });
}

function initBlurWarning() {
    let blurCount = 0;
    
    window.addEventListener('blur', () => {
        if (!isTestStarted) return;
        
        blurCount++;
        showWarning();
        
        if (blurCount >= 3) {
            submitTest(true);
        }
    });
    
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && isTestStarted) {
            blurCount++;
            showWarning();
            
            if (blurCount >= 3) {
                submitTest(true);
            }
        }
    });
}

function showWarning() {
    if (warningCount <= 0) return;
    
    warningCount--;
    const banner = document.getElementById('warningBanner');
    const countEl = document.getElementById('warningCount');
    
    if (banner) {
        banner.style.display = 'flex';
        if (countEl) {
            countEl.textContent = warningCount;
        }
        
        setTimeout(() => {
            banner.style.display = 'none';
        }, 5000);
    }
}

function showSubmitModal() {
    const modal = document.getElementById('submitModal');
    const answered = Object.keys(answers).length;
    const review = markedForReview.size;
    const unanswered = totalQuestions - answered;
    
    document.getElementById('answeredCount').textContent = answered;
    document.getElementById('reviewCount').textContent = review;
    document.getElementById('unansweredCount').textContent = unanswered;
    
    if (modal) {
        modal.classList.add('active');
    }
}

function closeSubmitModal() {
    const modal = document.getElementById('submitModal');
    if (modal) {
        modal.classList.remove('active');
    }
}

function submitTest(auto = false) {
    if (testTimer) {
        clearInterval(testTimer);
    }
    if (autosaveInterval) {
        clearInterval(autosaveInterval);
    }
    
    saveProgress();
    localStorage.removeItem('test_progress');
    
    if (auto) {
        alert('Vaqt tugadi. Test avtomatik yakunlandi.');
    } else {
        alert('Test muvaffaqiyatli yakunlandi!');
    }
    
    // Redirect to results or dashboard
    window.location.href = 'dashboard.html';
}

function handleBeforeUnload(e) {
    if (isTestStarted) {
        e.preventDefault();
        e.returnValue = 'Test davom etmoqda. Sahifani tark etmoqchimisiz?';
        return e.returnValue;
    }
}

function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            if (confirm('Tizimdan chiqmoqchimisiz?')) {
                logout();
            }
        });
    }
}


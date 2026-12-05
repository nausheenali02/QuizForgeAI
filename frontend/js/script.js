
// ============================================
// QUIZFORGE AI - COMPLETE JAVASCRIPT
// AUTHENTICATION + QUIZ + TIMER + REVIEW
// ANALYTICS + USER-SPECIFIC QUIZ HISTORY
// ============================================


// ============================================
// 1. API AND AUTHENTICATION
// ============================================

const API_BASE_URL = "http://127.0.0.1:8000";

const TOKEN_STORAGE_KEY = "quizforge_access_token";
const USER_STORAGE_KEY = "quizforge_current_user";

let currentUser = null;

const authSection = document.getElementById("authSection");
const loginFormContainer = document.getElementById("loginFormContainer");
const signupFormContainer = document.getElementById("signupFormContainer");

const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginMessage = document.getElementById("loginMessage");

const signupForm = document.getElementById("signupForm");
const signupName = document.getElementById("signupName");
const signupEmail = document.getElementById("signupEmail");
const signupPassword = document.getElementById("signupPassword");
const confirmPassword = document.getElementById("confirmPassword");
const signupMessage = document.getElementById("signupMessage");

const switchToSignup = document.getElementById("switchToSignup");
const switchToLogin = document.getElementById("switchToLogin");

const showLoginBtn = document.getElementById("showLoginBtn");
const showSignupBtn = document.getElementById("showSignupBtn");

const authNavButtons = document.getElementById("authNavButtons");
const userNavInfo = document.getElementById("userNavInfo");
const loggedInUserName = document.getElementById("loggedInUserName");
const logoutBtn = document.getElementById("logoutBtn");

const heroSection = document.querySelector(".hero");
const mainContainer = document.querySelector(".main-container");


// SHOW OR HIDE THE MAIN APPLICATION

function setAppVisibility(isLoggedIn) {

    if (heroSection) {
        heroSection.hidden = !isLoggedIn;
    }

    if (mainContainer) {
        mainContainer.hidden = !isLoggedIn;
    }

    if (authSection) {
        authSection.hidden = isLoggedIn;
    }

    if (authNavButtons) {
        authNavButtons.hidden = isLoggedIn;
    }

    if (userNavInfo) {
        userNavInfo.hidden = !isLoggedIn;
    }

    if (loggedInUserName && currentUser) {
        loggedInUserName.textContent = currentUser.name;
    }

    const historyButton = document.getElementById("historyNavBtn");

    if (historyButton) {
        historyButton.hidden = !isLoggedIn;
    }
}


// DISPLAY LOGIN FORM

function showLoginForm() {

    if (loginFormContainer) {
        loginFormContainer.hidden = false;
    }

    if (signupFormContainer) {
        signupFormContainer.hidden = true;
    }

    if (loginMessage) {
        loginMessage.textContent = "";
    }

    if (signupMessage) {
        signupMessage.textContent = "";
    }

}


// DISPLAY SIGNUP FORM

function showSignupForm() {

    if (loginFormContainer) {
        loginFormContainer.hidden = true;
    }

    if (signupFormContainer) {
        signupFormContainer.hidden = false;
    }

    if (loginMessage) {
        loginMessage.textContent = "";
    }

    if (signupMessage) {
        signupMessage.textContent = "";
    }

}


// SHOW LOGIN BUTTON

if (showLoginBtn) {
    showLoginBtn.addEventListener("click", function () {

        showLoginForm();

        authSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });
}


// SHOW SIGNUP BUTTON

if (showSignupBtn) {
    showSignupBtn.addEventListener("click", function () {

        showSignupForm();

        authSection.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    });
}


// SWITCH BETWEEN LOGIN AND SIGNUP

if (switchToSignup) {
    switchToSignup.addEventListener("click", showSignupForm);
}

if (switchToLogin) {
    switchToLogin.addEventListener("click", showLoginForm);
}


// DISPLAY AUTHENTICATION MESSAGES

function showAuthMessage(element, message, success = false) {

    if (!element) return;

    element.textContent = message;

    element.style.color = success
        ? "#22c55e"
        : "#ef4444";

}


// LOGIN REQUEST

async function loginUser(email, password) {

    const formData = new URLSearchParams();

    formData.append("username", email);
    formData.append("password", password);

    const response = await fetch(
        `${API_BASE_URL}/auth/login`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: formData
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.detail || "Login failed. Please check your credentials."
        );
    }

    sessionStorage.setItem(
        TOKEN_STORAGE_KEY,
        result.access_token
    );

    return result.access_token;
}


// GET LOGGED-IN USER PROFILE

async function fetchCurrentUser(token) {

    const response = await fetch(
        `${API_BASE_URL}/auth/me`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.detail || "Unable to verify your account."
        );
    }

    return result;
}


// COMPLETE LOGIN PROCESS

async function completeLogin(token) {

    const user = await fetchCurrentUser(token);

    currentUser = user;

    sessionStorage.setItem(
        USER_STORAGE_KEY,
        JSON.stringify(user)
    );

    setAppVisibility(true);

    displayQuizHistory();

}


// LOGIN FORM SUBMISSION

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = loginEmail.value.trim().toLowerCase();
        const password = loginPassword.value;

        if (!email || !password) {

            showAuthMessage(
                loginMessage,
                "Please enter your email and password."
            );

            return;

        }

        const submitButton = loginForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Logging In...";
            }

            showAuthMessage(loginMessage, "");

            const token = await loginUser(email, password);

            await completeLogin(token);

            loginForm.reset();

            showAuthMessage(
                loginMessage,
                "Login successful!",
                true
            );

        } catch (error) {

            console.error("Login Error:", error);

            sessionStorage.removeItem(TOKEN_STORAGE_KEY);
            sessionStorage.removeItem(USER_STORAGE_KEY);

            showAuthMessage(
                loginMessage,
                error.message
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Login";
            }

        }

    });

}


// SIGNUP FORM SUBMISSION

if (signupForm) {

    signupForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = signupName.value.trim();
        const email = signupEmail.value.trim().toLowerCase();
        const password = signupPassword.value;
        const confirmPasswordValue = confirmPassword.value;

        if (password !== confirmPasswordValue) {

            showAuthMessage(
                signupMessage,
                "Passwords do not match."
            );

            return;

        }

        if (password.length < 8) {

            showAuthMessage(
                signupMessage,
                "Password must contain at least 8 characters."
            );

            return;

        }

        if (password.length > 72) {

            showAuthMessage(
                signupMessage,
                "Password must not exceed 72 characters."
            );

            return;

        }

        const submitButton = signupForm.querySelector(
            'button[type="submit"]'
        );

        try {

            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Creating Account...";
            }

            showAuthMessage(signupMessage, "");

            const response = await fetch(
                `${API_BASE_URL}/auth/signup`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {

                throw new Error(
                    result.detail || "Unable to create your account."
                );

            }

            // AUTOMATICALLY LOG IN AFTER SIGNUP

            const token = await loginUser(email, password);

            await completeLogin(token);

            signupForm.reset();

            showAuthMessage(
                signupMessage,
                "Account created successfully!",
                true
            );

        } catch (error) {

            console.error("Signup Error:", error);

            showAuthMessage(
                signupMessage,
                error.message
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Create Account";
            }

        }

    });

}


// LOGOUT

if (logoutBtn) {

    logoutBtn.addEventListener("click", function () {

        const confirmed = confirm(
            "Are you sure you want to log out?"
        );

        if (!confirmed) return;

        stopQuizTimer();

        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        sessionStorage.removeItem(USER_STORAGE_KEY);

        currentUser = null;

        selectedFile = null;
        questions = [];
        userAnswers = {};
        markedQuestions = new Set();

        setAppVisibility(false);

        showLoginForm();

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}


// CHECK EXISTING LOGIN SESSION

async function initializeAuthentication() {

    setAppVisibility(false);

    const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);

    if (!token) {

        showLoginForm();

        return;

    }

    try {

        await completeLogin(token);

    } catch (error) {

        console.error("Session Error:", error);

        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        sessionStorage.removeItem(USER_STORAGE_KEY);

        currentUser = null;

        showLoginForm();

        setAppVisibility(false);

    }

}


// ============================================
// 2. GET HTML ELEMENTS
// ============================================

const fileInput = document.getElementById("fileInput");
const fileName = document.getElementById("fileName");
const uploadArea = document.querySelector(".upload-area");

const generateBtn = document.getElementById("generateBtn");
const questionCount = document.getElementById("questionCount");
const difficultyLevel = document.getElementById("difficultyLevel");

// TIMER ELEMENTS

const quizTimer = document.getElementById("quizTimer");
const customTimerGroup = document.getElementById("customTimerGroup");
const customTimer = document.getElementById("customTimer");
const quizTimerDisplay = document.getElementById("quizTimerDisplay");
const timerCountdown = document.getElementById("timerCountdown");

// SECTIONS

const uploadSection = document.getElementById("uploadSection");
const quizSection = document.getElementById("quizSection");
const resultsSection = document.getElementById("resultsSection");

// QUIZ ELEMENTS

const questionProgress = document.getElementById("questionProgress");
const scoreDisplay = document.getElementById("scoreDisplay");
const progressFill = document.getElementById("progressFill");
const questionText = document.getElementById("questionText");
const optionsContainer = document.getElementById("optionsContainer");

// QUESTION PALETTE

const questionPalette = document.getElementById("questionPalette");

// MARK FOR REVIEW

const markReviewBtn = document.getElementById("markReviewBtn");
const reviewStatusText = document.getElementById("reviewStatusText");

// REVIEW SUMMARY

const summaryAnswered = document.getElementById("summaryAnswered");
const summaryUnanswered = document.getElementById("summaryUnanswered");
const summaryMarked = document.getElementById("summaryMarked");

// NAVIGATION

const previousBtn = document.getElementById("previousBtn");
const nextBtn = document.getElementById("nextBtn");
const submitQuizBtn = document.getElementById("submitQuizBtn");

// RESULTS

const finalScore = document.getElementById("finalScore");
const performanceMessage = document.getElementById("performanceMessage");
const percentageDisplay = document.getElementById("percentageDisplay");
const correctCount = document.getElementById("correctCount");
const incorrectCount = document.getElementById("incorrectCount");

const answerReviewContainer =
    document.getElementById("answerReviewContainer");

const retakeBtn = document.getElementById("retakeBtn");

// ANALYTICS

const analyticsAccuracy = document.getElementById("analyticsAccuracy");
const analyticsTime = document.getElementById("analyticsTime");
const analyticsAttempted = document.getElementById("analyticsAttempted");
const analyticsMarked = document.getElementById("analyticsMarked");

const correctBar = document.getElementById("correctBar");
const incorrectBar = document.getElementById("incorrectBar");

const chartCorrectValue = document.getElementById("chartCorrectValue");
const chartIncorrectValue = document.getElementById("chartIncorrectValue");

const analyticsFeedback = document.getElementById("analyticsFeedback");
const difficultyFeedback = document.getElementById("difficultyFeedback");
const difficultyBreakdown = document.getElementById("difficultyBreakdown");
const weakAreasContainer = document.getElementById("weakAreasContainer");

// QUIZ HISTORY

const historyNavBtn = document.getElementById("historyNavBtn");
const quizHistorySection = document.getElementById("quizHistorySection");
const quizHistoryList = document.getElementById("quizHistoryList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");

const historyTotalQuizzes =
    document.getElementById("historyTotalQuizzes");

const historyAverageScore =
    document.getElementById("historyAverageScore");

const historyBestScore =
    document.getElementById("historyBestScore");


// ============================================
// 3. QUIZ VARIABLES
// ============================================

let selectedFile = null;
let questions = [];
let currentQuestionIndex = 0;
let userAnswers = {};
let markedQuestions = new Set();

let timerInterval = null;
let timerDeadline = null;
let selectedDuration = 0;

let quizStartTime = null;
let quizEndTime = null;

let currentQuizSaved = false;


// USER-SPECIFIC HISTORY STORAGE

const HISTORY_STORAGE_KEY = "quizforge_quiz_history";

function getUserHistoryStorageKey() {

    if (!currentUser) {
        return null;
    }

    return `${HISTORY_STORAGE_KEY}_${currentUser.id}`;

}


// ============================================
// 4. CUSTOM TIMER SETTINGS
// ============================================

quizTimer.addEventListener("change", function () {

    customTimerGroup.hidden = quizTimer.value !== "custom";

});


// ============================================
// 5. FILE VALIDATION
// ============================================

function handleFile(file) {

    if (!file) return;

    const allowedTypes = [".pdf", ".docx"];

    const extension = file.name
        .substring(file.name.lastIndexOf("."))
        .toLowerCase();

    if (!allowedTypes.includes(extension)) {

        alert("Please upload only PDF or DOCX files.");

        selectedFile = null;
        fileInput.value = "";
        fileName.textContent = "";

        return;

    }

    if (file.size > 50 * 1024 * 1024) {

        alert("File size must not exceed 50 MB.");

        selectedFile = null;
        fileInput.value = "";
        fileName.textContent = "";

        return;

    }

    selectedFile = file;

    fileName.textContent = "✓ Selected: " + file.name;

}


// FILE SELECTION

fileInput.addEventListener("change", function () {

    handleFile(this.files[0]);

});


// DRAG AND DROP

uploadArea.addEventListener("dragover", function (event) {

    event.preventDefault();

    uploadArea.classList.add("drag-active");

});

uploadArea.addEventListener("dragleave", function () {

    uploadArea.classList.remove("drag-active");

});

uploadArea.addEventListener("drop", function (event) {

    event.preventDefault();

    uploadArea.classList.remove("drag-active");

    const file = event.dataTransfer.files[0];

    if (file) {

        handleFile(file);

        if (selectedFile) {
            fileInput.files = event.dataTransfer.files;
        }

    }

});


// ============================================
// 6. GET SELECTED TIMER DURATION
// ============================================

function getSelectedDuration() {

    if (quizTimer.value === "0") {
        return 0;
    }

    if (quizTimer.value === "custom") {

        const customMinutes = Number(customTimer.value);

        if (
            !Number.isInteger(customMinutes) ||
            customMinutes < 1 ||
            customMinutes > 180
        ) {

            alert("Please enter a valid timer between 1 and 180 minutes.");

            customTimer.focus();

            return null;

        }

        return customMinutes;

    }

    return Number(quizTimer.value);

}


// ============================================
// 7. TIMER FUNCTIONS
// ============================================

function startQuizTimer(durationMinutes) {

    stopQuizTimer();

    if (durationMinutes === 0) {

        quizTimerDisplay.hidden = true;

        return;

    }

    quizTimerDisplay.hidden = false;

    quizTimerDisplay.classList.remove("warning");

    const durationMilliseconds = durationMinutes * 60 * 1000;

    timerDeadline = Date.now() + durationMilliseconds;

    updateTimerDisplay();

    timerInterval = setInterval(function () {

        updateTimerDisplay();

    }, 1000);

}


function updateTimerDisplay() {

    if (!timerDeadline) return;

    const remainingMilliseconds = Math.max(
        0,
        timerDeadline - Date.now()
    );

    const remainingSeconds = Math.ceil(
        remainingMilliseconds / 1000
    );

    const minutes = Math.floor(remainingSeconds / 60);
    const seconds = remainingSeconds % 60;

    timerCountdown.textContent =
        `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

    if (remainingSeconds <= 60 && remainingSeconds > 0) {

        quizTimerDisplay.classList.add("warning");

    } else {

        quizTimerDisplay.classList.remove("warning");

    }

    if (remainingMilliseconds <= 0) {

        stopQuizTimer();

        alert("Time is up! Your quiz will be submitted automatically.");

        showResults(true);

    }

}


function stopQuizTimer() {

    if (timerInterval !== null) {

        clearInterval(timerInterval);

        timerInterval = null;

    }

    timerDeadline = null;

}


// ============================================
// 8. GENERATE QUIZ
// ============================================

generateBtn.addEventListener("click", async function () {

    if (!currentUser) {

        alert("Please log in before generating a quiz.");

        return;

    }

    if (!selectedFile) {

        alert("Please upload a PDF or DOCX file first.");

        return;

    }

    const duration = getSelectedDuration();

    if (duration === null) return;

    selectedDuration = duration;

    const count = questionCount.value;
    const difficulty = difficultyLevel.value;

    const formData = new FormData();

    formData.append("file", selectedFile);
    formData.append("number_of_questions", count);
    formData.append("difficulty", difficulty);

    try {

        generateBtn.disabled = true;
        generateBtn.textContent = "Generating Your Quiz...";

        const response = await fetch(
            `${API_BASE_URL}/generate-mcqs`,
            {
                method: "POST",
                body: formData
            }
        );

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.detail || "MCQ generation failed."
            );

        }

        if (
            !Array.isArray(result.questions) ||
            result.questions.length === 0
        ) {

            throw new Error("No questions were generated.");

        }

        questions = result.questions;

        currentQuestionIndex = 0;
        userAnswers = {};
        markedQuestions = new Set();

        quizStartTime = Date.now();
        quizEndTime = null;

        currentQuizSaved = false;

        uploadSection.hidden = true;
        resultsSection.hidden = true;
        quizSection.hidden = false;

        createQuestionPalette();
        updateReviewSummary();
        displayQuestion();

        startQuizTimer(selectedDuration);

        quizSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    } catch (error) {

        console.error("QuizForge AI Error:", error);

        alert("Error: " + error.message);

    } finally {

        generateBtn.disabled = false;
        generateBtn.textContent = "Generate My Quiz →";

    }

});


// ============================================
// 9. CREATE QUESTION PALETTE
// ============================================

function createQuestionPalette() {

    questionPalette.innerHTML = "";

    questions.forEach((question, index) => {

        const paletteButton = document.createElement("button");

        paletteButton.type = "button";
        paletteButton.className = "palette-btn";
        paletteButton.textContent = index + 1;

        paletteButton.setAttribute(
            "aria-label",
            `Go to question ${index + 1}`
        );

        paletteButton.addEventListener("click", function () {

            currentQuestionIndex = index;

            displayQuestion();

        });

        questionPalette.appendChild(paletteButton);

    });

    updateQuestionPalette();

}


function updateQuestionPalette() {

    const paletteButtons =
        questionPalette.querySelectorAll(".palette-btn");

    paletteButtons.forEach((button, index) => {

        button.classList.remove(
            "current",
            "answered",
            "marked"
        );

        if (userAnswers[index] !== undefined) {
            button.classList.add("answered");
        }

        if (markedQuestions.has(index)) {
            button.classList.add("marked");
        }

        if (index === currentQuestionIndex) {
            button.classList.add("current");
        }

        button.title = markedQuestions.has(index)
            ? `Question ${index + 1} - Marked for Review`
            : `Question ${index + 1}`;

    });

}


// ============================================
// 10. MARK OR UNMARK QUESTION
// ============================================

markReviewBtn.addEventListener("click", function () {

    const questionIndex = currentQuestionIndex;

    if (markedQuestions.has(questionIndex)) {

        markedQuestions.delete(questionIndex);

    } else {

        markedQuestions.add(questionIndex);

    }

    updateMarkReviewButton();
    updateQuestionPalette();
    updateReviewSummary();

});


function updateMarkReviewButton() {

    const isMarked = markedQuestions.has(currentQuestionIndex);

    if (isMarked) {

        markReviewBtn.textContent = "✓ Remove Review Mark";
        markReviewBtn.classList.add("marked");

        reviewStatusText.textContent =
            "⚑ This question is marked for review.";

        reviewStatusText.hidden = false;

    } else {

        markReviewBtn.textContent = "⚑ Mark for Review";
        markReviewBtn.classList.remove("marked");

        reviewStatusText.textContent = "";
        reviewStatusText.hidden = true;

    }

}


// ============================================
// 11. UPDATE REVIEW SUMMARY
// ============================================

function updateReviewSummary() {

    const answered = Object.keys(userAnswers).length;
    const unanswered = questions.length - answered;
    const marked = markedQuestions.size;

    summaryAnswered.textContent = answered;
    summaryUnanswered.textContent = unanswered;
    summaryMarked.textContent = marked;

}


// ============================================
// 12. DISPLAY QUESTION
// ============================================

function displayQuestion() {

    const question = questions[currentQuestionIndex];

    questionText.textContent =
        `${currentQuestionIndex + 1}. ${question.question}`;

    questionProgress.textContent =
        `Question ${currentQuestionIndex + 1} of ${questions.length}`;

    const progress =
        ((currentQuestionIndex + 1) / questions.length) * 100;

    progressFill.style.width = progress + "%";

    optionsContainer.innerHTML = "";

    Object.entries(question.options).forEach(([key, value]) => {

        const optionButton = document.createElement("button");

        optionButton.type = "button";
        optionButton.className = "option-btn";
        optionButton.textContent = `${key}. ${value}`;

        if (userAnswers[currentQuestionIndex] === key) {
            optionButton.classList.add("selected");
        }

        optionButton.addEventListener("click", function () {

            userAnswers[currentQuestionIndex] = key;

            displayQuestion();

        });

        optionsContainer.appendChild(optionButton);

    });

    previousBtn.disabled = currentQuestionIndex === 0;

    nextBtn.hidden =
        currentQuestionIndex === questions.length - 1;

    submitQuizBtn.hidden =
        currentQuestionIndex !== questions.length - 1;

    scoreDisplay.textContent =
        `Answered: ${Object.keys(userAnswers).length}/${questions.length}`;

    updateQuestionPalette();
    updateMarkReviewButton();
    updateReviewSummary();

}


// ============================================
// 13. NEXT AND PREVIOUS QUESTION
// ============================================

nextBtn.addEventListener("click", function () {

    if (currentQuestionIndex < questions.length - 1) {

        currentQuestionIndex++;

        displayQuestion();

    }

});


previousBtn.addEventListener("click", function () {

    if (currentQuestionIndex > 0) {

        currentQuestionIndex--;

        displayQuestion();

    }

});


// ============================================
// 14. SUBMIT QUIZ
// ============================================

submitQuizBtn.addEventListener("click", function () {

    const answered = Object.keys(userAnswers).length;
    const unanswered = questions.length - answered;
    const marked = markedQuestions.size;

    const summaryMessage =
        `QUIZ REVIEW SUMMARY\n\n` +
        `Total Questions: ${questions.length}\n` +
        `Answered: ${answered}\n` +
        `Unanswered: ${unanswered}\n` +
        `Marked for Review: ${marked}\n\n` +
        `Are you sure you want to submit your quiz?`;

    const confirmSubmit = confirm(summaryMessage);

    if (!confirmSubmit) return;

    showResults();

});


// ============================================
// 15. FORMAT TIME
// ============================================

function formatTime(milliseconds) {

    const totalSeconds = Math.max(
        0,
        Math.floor(milliseconds / 1000)
    );

    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes >= 60) {

        const hours = Math.floor(minutes / 60);
        const remainingMinutes = minutes % 60;

        return `${hours}h ${remainingMinutes}m ${seconds}s`;

    }

    return `${minutes}m ${seconds}s`;

}


// ============================================
// 16. PERFORMANCE ANALYTICS
// ============================================

function displayAnalytics(score, total, incorrect) {

    const attempted = Object.keys(userAnswers).length;

    const accuracy = attempted > 0
        ? Math.round((score / attempted) * 100)
        : 0;

    const elapsedTime = quizEndTime - quizStartTime;

    analyticsAccuracy.textContent = `${accuracy}%`;

    analyticsTime.textContent = formatTime(elapsedTime);

    analyticsAttempted.textContent =
        `${attempted}/${total}`;

    analyticsMarked.textContent =
        markedQuestions.size;

    const correctPercentage = total > 0
        ? (score / total) * 100
        : 0;

    const incorrectPercentage = total > 0
        ? (incorrect / total) * 100
        : 0;

    correctBar.style.width = `${correctPercentage}%`;
    incorrectBar.style.width = `${incorrectPercentage}%`;

    chartCorrectValue.textContent = score;
    chartIncorrectValue.textContent = incorrect;

    if (accuracy >= 90) {

        analyticsFeedback.textContent =
            "Excellent accuracy! You have a strong understanding of this material.";

    } else if (accuracy >= 75) {

        analyticsFeedback.textContent =
            "Great work! Review the questions you missed to improve further.";

    } else if (accuracy >= 50) {

        analyticsFeedback.textContent =
            "Good effort! Revisit the topics where you made mistakes.";

    } else {

        analyticsFeedback.textContent =
            "Keep practicing! Review the explanations and strengthen your concepts.";

    }

    displayDifficultyAnalysis();
    displayWeakAreas();

}


// ============================================
// 17. DIFFICULTY ANALYSIS
// ============================================

function displayDifficultyAnalysis() {

    const difficultyStats = {
        easy: { total: 0, correct: 0 },
        medium: { total: 0, correct: 0 },
        hard: { total: 0, correct: 0 }
    };

    questions.forEach((question, index) => {

        const difficulty = String(
            question.difficulty || difficultyLevel.value || "medium"
        ).toLowerCase();

        const category = difficultyStats[difficulty]
            ? difficulty
            : "medium";

        difficultyStats[category].total++;

        if (userAnswers[index] === question.correct_answer) {
            difficultyStats[category].correct++;
        }

    });

    difficultyBreakdown.innerHTML = "";

    let hasDifficultyData = false;

    Object.entries(difficultyStats).forEach(([level, stats]) => {

        if (stats.total === 0) return;

        hasDifficultyData = true;

        const percentage = Math.round(
            (stats.correct / stats.total) * 100
        );

        const row = document.createElement("div");
        row.className = "difficulty-row";

        const header = document.createElement("div");
        header.className = "difficulty-row-header";

        const name = document.createElement("span");

        name.textContent =
            level.charAt(0).toUpperCase() + level.slice(1);

        const result = document.createElement("span");

        result.textContent =
            `${stats.correct}/${stats.total} correct (${percentage}%)`;

        header.appendChild(name);
        header.appendChild(result);

        const progress = document.createElement("div");
        progress.className = "difficulty-progress";

        const fill = document.createElement("div");
        fill.className = "difficulty-progress-fill";
        fill.style.width = `${percentage}%`;

        progress.appendChild(fill);

        row.appendChild(header);
        row.appendChild(progress);

        difficultyBreakdown.appendChild(row);

    });

    difficultyFeedback.textContent = hasDifficultyData
        ? "Your performance across different difficulty levels."
        : "Difficulty information is not available.";

}


// ============================================
// 18. WEAK AREA ANALYSIS
// ============================================

function displayWeakAreas() {

    weakAreasContainer.innerHTML = "";

    const incorrectQuestions = questions
        .map((question, index) => ({
            question,
            index
        }))
        .filter(({ question, index }) => {

            return userAnswers[index] !== question.correct_answer;

        });

    if (incorrectQuestions.length === 0) {

        const message = document.createElement("p");

        message.textContent =
            "Amazing! You answered every question correctly. No weak areas identified.";

        weakAreasContainer.appendChild(message);

        return;

    }

    incorrectQuestions.slice(0, 5).forEach(({ question, index }) => {

        const item = document.createElement("div");
        item.className = "weak-area-item";

        const icon = document.createElement("div");
        icon.className = "weak-area-icon";
        icon.textContent = "📚";

        const content = document.createElement("div");
        content.className = "weak-area-content";

        const heading = document.createElement("strong");
        heading.textContent = `Question ${index + 1}`;

        const description = document.createElement("p");
        description.textContent = question.question;

        content.appendChild(heading);
        content.appendChild(description);

        item.appendChild(icon);
        item.appendChild(content);

        weakAreasContainer.appendChild(item);

    });

}


// ============================================
// 19. HISTORY STORAGE FUNCTIONS
// ============================================

function getQuizHistory() {

    if (!currentUser) {
        return [];
    }

    try {

        const storageKey = getUserHistoryStorageKey();

        const history = localStorage.getItem(storageKey);

        return history ? JSON.parse(history) : [];

    } catch (error) {

        console.error("Could not read quiz history:", error);

        return [];

    }

}


function saveQuizHistory(history) {

    if (!currentUser) {
        return false;
    }

    try {

        const storageKey = getUserHistoryStorageKey();

        localStorage.setItem(
            storageKey,
            JSON.stringify(history)
        );

        return true;

    } catch (error) {

        console.error("Could not save quiz history:", error);

        alert(
            "Unable to save quiz history. Your browser storage may be full."
        );

        return false;

    }

}


// ============================================
// 20. SAVE COMPLETED QUIZ
// ============================================

function saveCompletedQuiz(score, total, percentage) {

    if (currentQuizSaved || !currentUser) return;

    const attempted = Object.keys(userAnswers).length;

    const record = {

        id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,

        filename: selectedFile
            ? selectedFile.name
            : "Previous quiz",

        date: new Date().toISOString(),

        score: score,

        total: total,

        percentage: percentage,

        accuracy: attempted > 0
            ? Math.round((score / attempted) * 100)
            : 0,

        attempted: attempted,

        marked: markedQuestions.size,

        difficulty: difficultyLevel.value,

        elapsedTime: quizEndTime - quizStartTime,

        questions: questions,

        answers: userAnswers,

        markedQuestions: Array.from(markedQuestions)

    };

    const history = getQuizHistory();

    history.unshift(record);

    if (saveQuizHistory(history)) {

        currentQuizSaved = true;

        displayQuizHistory();

    }

}


// ============================================
// 21. UPDATE HISTORY STATISTICS
// ============================================

function updateHistoryStatistics(history) {

    const totalQuizzes = history.length;

    historyTotalQuizzes.textContent = totalQuizzes;

    if (totalQuizzes === 0) {

        historyAverageScore.textContent = "0%";
        historyBestScore.textContent = "0%";

        return;

    }

    const totalPercentage = history.reduce(
        (sum, record) => sum + record.percentage,
        0
    );

    const average = Math.round(
        totalPercentage / totalQuizzes
    );

    const best = Math.max(
        ...history.map(record => record.percentage)
    );

    historyAverageScore.textContent = `${average}%`;
    historyBestScore.textContent = `${best}%`;

}


// ============================================
// 22. DISPLAY HISTORY
// ============================================

function displayQuizHistory() {

    if (!currentUser) return;

    const history = getQuizHistory();

    updateHistoryStatistics(history);

    quizHistoryList.innerHTML = "";

    if (history.length === 0) {

        const emptyState = document.createElement("div");

        emptyState.className = "history-empty-state";

        const icon = document.createElement("div");
        icon.className = "history-empty-icon";
        icon.textContent = "📖";

        const heading = document.createElement("h3");
        heading.textContent = "No Quiz History Yet";

        const description = document.createElement("p");

        description.textContent =
            "Complete your first quiz and your results will automatically appear here.";

        emptyState.appendChild(icon);
        emptyState.appendChild(heading);
        emptyState.appendChild(description);

        quizHistoryList.appendChild(emptyState);

        return;

    }

    history.forEach(record => {

        const card = document.createElement("div");

        card.className = "history-card";

        // CARD HEADER

        const header = document.createElement("div");
        header.className = "history-card-header";

        const titleContainer = document.createElement("div");

        const title = document.createElement("div");
        title.className = "history-card-title";
        title.textContent = record.filename || "Previous quiz";

        const date = document.createElement("div");
        date.className = "history-card-date";

        date.textContent = new Date(record.date).toLocaleString();

        titleContainer.appendChild(title);
        titleContainer.appendChild(date);

        const scoreBadge = document.createElement("div");
        scoreBadge.className = "history-score-badge";

        scoreBadge.textContent =
            `${record.score}/${record.total}`;

        header.appendChild(titleContainer);
        header.appendChild(scoreBadge);

        // CARD STATISTICS

        const stats = document.createElement("div");
        stats.className = "history-card-stats";

        const statItems = [
            {
                value: `${record.percentage}%`,
                label: "Score"
            },
            {
                value: `${record.accuracy}%`,
                label: "Accuracy"
            },
            {
                value: `${record.attempted}/${record.total}`,
                label: "Attempted"
            },
            {
                value: formatTime(record.elapsedTime),
                label: "Time Taken"
            }
        ];

        statItems.forEach(item => {

            const stat = document.createElement("div");

            stat.className = "history-card-stat";

            const value = document.createElement("strong");
            value.textContent = item.value;

            const label = document.createElement("span");
            label.textContent = item.label;

            stat.appendChild(value);
            stat.appendChild(label);

            stats.appendChild(stat);

        });

        // CARD FOOTER

        const footer = document.createElement("div");
        footer.className = "history-card-footer";

        const difficulty = document.createElement("span");

        difficulty.className = "history-difficulty";

        difficulty.textContent =
            `Difficulty: ${record.difficulty || "Mixed"}`;

        const actions = document.createElement("div");

        actions.className = "history-card-actions";

        const viewButton = document.createElement("button");

        viewButton.type = "button";
        viewButton.className = "history-view-btn";
        viewButton.textContent = "View Results";

        viewButton.addEventListener("click", function () {

            viewHistoryRecord(record.id);

        });

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "history-delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function () {

            deleteHistoryRecord(record.id);

        });

        actions.appendChild(viewButton);
        actions.appendChild(deleteButton);

        footer.appendChild(difficulty);
        footer.appendChild(actions);

        card.appendChild(header);
        card.appendChild(stats);
        card.appendChild(footer);

        quizHistoryList.appendChild(card);

    });

}


// ============================================
// 23. VIEW PREVIOUS QUIZ RESULTS
// ============================================

function viewHistoryRecord(recordId) {

    const history = getQuizHistory();

    const record = history.find(item => item.id === recordId);

    if (!record) {

        alert("Quiz history record not found.");

        return;

    }

    if (
        !Array.isArray(record.questions) ||
        record.questions.length === 0
    ) {

        alert("This history record does not contain question details.");

        return;

    }

    questions = record.questions;

    userAnswers = record.answers || {};

    markedQuestions = new Set(
        record.markedQuestions || []
    );

    currentQuestionIndex = 0;

    quizStartTime = Date.now() - record.elapsedTime;

    quizEndTime = Date.now();

    currentQuizSaved = true;

    selectedFile = null;

    difficultyLevel.value = record.difficulty || "mixed";

    const score = record.score;
    const total = record.total;
    const percentage = record.percentage;
    const incorrect = total - score;

    finalScore.textContent = `${score}/${total}`;

    percentageDisplay.textContent = `${percentage}% Score`;

    correctCount.textContent = score;
    incorrectCount.textContent = incorrect;

    performanceMessage.textContent =
        "Your Previous Quiz Performance 📚";

    displayAnalytics(score, total, incorrect);

    displayAnswerReview();

    uploadSection.hidden = true;
    quizSection.hidden = true;
    resultsSection.hidden = false;

    quizHistorySection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

    setTimeout(() => {

        resultsSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }, 300);

}


// ============================================
// 24. DELETE INDIVIDUAL HISTORY RECORD
// ============================================

function deleteHistoryRecord(recordId) {

    const confirmed = confirm(
        "Are you sure you want to delete this quiz history?"
    );

    if (!confirmed) return;

    const history = getQuizHistory();

    const updatedHistory = history.filter(
        record => record.id !== recordId
    );

    saveQuizHistory(updatedHistory);

    displayQuizHistory();

}


// ============================================
// 25. CLEAR ALL HISTORY
// ============================================

clearHistoryBtn.addEventListener("click", function () {

    const history = getQuizHistory();

    if (history.length === 0) {

        alert("Your quiz history is already empty.");

        return;

    }

    const confirmed = confirm(
        "Are you sure you want to delete ALL your quiz history? This action cannot be undone."
    );

    if (!confirmed) return;

    saveQuizHistory([]);

    displayQuizHistory();

    alert("All your quiz history has been cleared.");

});


// ============================================
// 26. HISTORY NAVIGATION
// ============================================

historyNavBtn.addEventListener("click", function () {

    quizHistorySection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// ============================================
// 27. CALCULATE SCORE AND DISPLAY RESULTS
// ============================================

function showResults(timeExpired = false) {

    if (quizSection.hidden) return;

    quizEndTime = Date.now();

    stopQuizTimer();

    quizTimerDisplay.hidden = true;

    let score = 0;

    questions.forEach((question, index) => {

        if (userAnswers[index] === question.correct_answer) {
            score++;
        }

    });

    const total = questions.length;

    const percentage = Math.round((score / total) * 100);

    const incorrect = total - score;

    finalScore.textContent = `${score}/${total}`;

    percentageDisplay.textContent = `${percentage}% Score`;

    correctCount.textContent = score;
    incorrectCount.textContent = incorrect;

    if (timeExpired) {

        performanceMessage.textContent =
            "Time's Up! Here Are Your Results ⏰";

    } else if (percentage >= 90) {

        performanceMessage.textContent =
            "Outstanding Performance! 🏆";

    } else if (percentage >= 75) {

        performanceMessage.textContent =
            "Excellent Work! 🎉";

    } else if (percentage >= 50) {

        performanceMessage.textContent =
            "Good Effort! Keep Learning! 💜";

    } else {

        performanceMessage.textContent =
            "Keep Practicing! You Can Do It! 💪";

    }

    saveCompletedQuiz(score, total, percentage);

    displayAnalytics(score, total, incorrect);

    displayAnswerReview();

    quizSection.hidden = true;
    uploadSection.hidden = true;
    resultsSection.hidden = false;

    resultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// ============================================
// 28. DISPLAY ANSWER KEY AND EXPLANATIONS
// ============================================

function displayAnswerReview() {

    answerReviewContainer.innerHTML = "";

    questions.forEach((question, index) => {

        const correctKey = question.correct_answer;

        const selectedKey = userAnswers[index];

        const isCorrect = selectedKey === correctKey;

        const correctOption = question.options[correctKey];

        const selectedOption = selectedKey
            ? question.options[selectedKey]
            : "Not Answered";

        const reviewCard = document.createElement("div");

        reviewCard.className = "review-card";

        const heading = document.createElement("h3");

        heading.className = "review-question";

        heading.textContent =
            `Q${index + 1}. ${question.question}`;

        const status = document.createElement("span");

        status.className =
            `review-status ${isCorrect ? "correct" : "incorrect"}`;

        status.textContent =
            isCorrect ? "✓ Correct" : "✗ Incorrect";

        const yourAnswer = document.createElement("div");

        yourAnswer.className =
            `review-answer ${isCorrect ? "your-answer" : "incorrect-answer"}`;

        yourAnswer.textContent =
            `Your Answer: ${selectedKey ? selectedKey + ". " : ""}${selectedOption}`;

        const answer = document.createElement("div");

        answer.className = "review-answer correct-answer";

        answer.textContent =
            `Correct Answer: ${correctKey}. ${correctOption}`;

        const explanation = document.createElement("div");

        explanation.className = "explanation";

        const explanationTitle = document.createElement("strong");

        explanationTitle.textContent = "Explanation: ";

        explanation.appendChild(explanationTitle);

        explanation.appendChild(
            document.createTextNode(
                question.explanation || "No explanation available."
            )
        );

        reviewCard.appendChild(heading);
        reviewCard.appendChild(status);
        reviewCard.appendChild(yourAnswer);
        reviewCard.appendChild(answer);
        reviewCard.appendChild(explanation);

        answerReviewContainer.appendChild(reviewCard);

    });

}


// ============================================
// 29. RETAKE QUIZ
// ============================================

retakeBtn.addEventListener("click", function () {

    stopQuizTimer();

    quizTimerDisplay.hidden = true;
    quizTimerDisplay.classList.remove("warning");

    questions = [];
    currentQuestionIndex = 0;
    userAnswers = {};
    markedQuestions = new Set();

    selectedFile = null;
    selectedDuration = 0;

    quizStartTime = null;
    quizEndTime = null;

    currentQuizSaved = false;

    fileInput.value = "";
    fileName.textContent = "";

    questionPalette.innerHTML = "";

    reviewStatusText.textContent = "";
    reviewStatusText.hidden = true;

    markReviewBtn.textContent = "⚑ Mark for Review";
    markReviewBtn.classList.remove("marked");

    summaryAnswered.textContent = "0";
    summaryUnanswered.textContent = "0";
    summaryMarked.textContent = "0";

    // RESET ANALYTICS

    analyticsAccuracy.textContent = "0%";
    analyticsTime.textContent = "0m 0s";
    analyticsAttempted.textContent = "0/0";
    analyticsMarked.textContent = "0";

    correctBar.style.width = "0%";
    incorrectBar.style.width = "0%";

    chartCorrectValue.textContent = "0";
    chartIncorrectValue.textContent = "0";

    analyticsFeedback.textContent = "";
    difficultyFeedback.textContent = "";

    difficultyBreakdown.innerHTML = "";
    weakAreasContainer.innerHTML = "";

    resultsSection.hidden = true;
    quizSection.hidden = true;
    uploadSection.hidden = false;

    progressFill.style.width = "0%";

    scoreDisplay.textContent = "Answered: 0/0";

    displayQuizHistory();

    uploadSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

});


// ============================================
// 30. INITIALIZE APPLICATION
// ============================================

initializeAuthentication();

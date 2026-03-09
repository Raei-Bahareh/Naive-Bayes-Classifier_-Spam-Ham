/* ============================================
   Naive Bayes Classification Demo - Main Script
   Interactive demonstration using email spam
   classification as an example
   ============================================ */

// Steps configuration
const steps = [
    { id: 1, title: 'Introduction to Naive Bayes', type: 'intro' },
    { id: 2, title: 'The "Naive" Assumption', type: 'naive-assumption' },
    { id: 3, title: 'Training Data: Spam vs Ham', type: 'training-data' },
    { id: 4, title: 'Step 1: Calculate Prior Probabilities', type: 'priors' },
    { id: 5, title: 'Step 2: Build Word Frequency Tables', type: 'word-counts' },
    { id: 6, title: 'Step 3: Calculate Likelihoods', type: 'likelihoods' },
    { id: 7, title: 'Laplace Smoothing', type: 'smoothing' },
    { id: 8, title: 'New Email to Classify', type: 'new-email' },
    { id: 9, title: 'Calculate P(Spam | Words)', type: 'calc-spam' },
    { id: 10, title: 'Calculate P(Ham | Words)', type: 'calc-ham' },
    { id: 11, title: 'Compare and Classify', type: 'compare' },
    { id: 12, title: 'Naive Bayes Complete!', type: 'complete' }
];

// Training dataset: Simple email classification
const trainingData = [
    { id: 1, text: "Buy cheap watches now", words: ["buy", "cheap", "watches", "now"], class: "Spam" },
    { id: 2, text: "Free money waiting for you", words: ["free", "money", "waiting", "for", "you"], class: "Spam" },
    { id: 3, text: "Win a free prize today", words: ["win", "a", "free", "prize", "today"], class: "Spam" },
    { id: 4, text: "Click here for discount offer", words: ["click", "here", "for", "discount", "offer"], class: "Spam" },
    { id: 5, text: "Meeting tomorrow at noon", words: ["meeting", "tomorrow", "at", "noon"], class: "Ham" },
    { id: 6, text: "Please review the document", words: ["please", "review", "the", "document"], class: "Ham" },
    { id: 7, text: "Project deadline is Friday", words: ["project", "deadline", "is", "friday"], class: "Ham" },
    { id: 8, text: "Can we schedule a meeting", words: ["can", "we", "schedule", "a", "meeting"], class: "Ham" },
    { id: 9, text: "Free upgrade for loyal customers", words: ["free", "upgrade", "for", "loyal", "customers"], class: "Spam" },
    { id: 10, text: "Lunch meeting on Wednesday", words: ["lunch", "meeting", "on", "wednesday"], class: "Ham" }
];

// New email to classify
const newEmail = {
    text: "Free meeting Friday",
    words: ["free", "meeting", "friday"]
};

// State
let currentStep = 0;
let wordProbs = { spam: {}, ham: {} };

// DOM Elements
const conceptContent = document.getElementById('conceptContent');
const calculationContent = document.getElementById('calculationContent');
const dataBody = document.getElementById('dataBody');
const newEmailDiv = document.getElementById('newEmail');
const spamProbs = document.getElementById('spamProbs');
const hamProbs = document.getElementById('hamProbs');
const resultPanel = document.getElementById('resultPanel');
const resultContent = document.getElementById('resultContent');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const resetBtn = document.getElementById('resetBtn');
const progressBar = document.getElementById('progressBar');
const currentStepEl = document.getElementById('currentStep');
const totalStepsEl = document.getElementById('totalSteps');
const stepTitleEl = document.getElementById('stepTitle');

// Helper functions
function fmt(num, decimals = 4) {
    return num.toFixed(decimals);
}

function pct(num) {
    return (num * 100).toFixed(1) + '%';
}

// Calculate statistics
function calculateStats() {
    const spamEmails = trainingData.filter(d => d.class === 'Spam');
    const hamEmails = trainingData.filter(d => d.class === 'Ham');

    const spamWords = spamEmails.flatMap(e => e.words);
    const hamWords = hamEmails.flatMap(e => e.words);
    const allWords = [...new Set([...spamWords, ...hamWords])];

    const spamWordCounts = {};
    const hamWordCounts = {};

    spamWords.forEach(w => spamWordCounts[w] = (spamWordCounts[w] || 0) + 1);
    hamWords.forEach(w => hamWordCounts[w] = (hamWordCounts[w] || 0) + 1);

    const vocabSize = allWords.length;
    const totalSpamWords = spamWords.length;
    const totalHamWords = hamWords.length;

    // Laplace smoothing
    const alpha = 1;

    allWords.forEach(word => {
        wordProbs.spam[word] = ((spamWordCounts[word] || 0) + alpha) / (totalSpamWords + alpha * vocabSize);
        wordProbs.ham[word] = ((hamWordCounts[word] || 0) + alpha) / (totalHamWords + alpha * vocabSize);
    });

    return {
        spamCount: spamEmails.length,
        hamCount: hamEmails.length,
        totalEmails: trainingData.length,
        spamWords,
        hamWords,
        spamWordCounts,
        hamWordCounts,
        vocabSize,
        totalSpamWords,
        totalHamWords,
        allWords
    };
}

const stats = calculateStats();

// Initialize
function init() {
    totalStepsEl.textContent = steps.length;
    renderDataset();
    renderStep(0);
    setupEventListeners();
}

// Event Listeners
function setupEventListeners() {
    prevBtn.addEventListener('click', () => navigateStep(-1));
    nextBtn.addEventListener('click', () => navigateStep(1));
    resetBtn.addEventListener('click', resetDemo);
}

// Navigation
function navigateStep(direction) {
    const newStep = currentStep + direction;
    if (newStep >= 0 && newStep < steps.length) {
        currentStep = newStep;
        renderStep(currentStep);
    }
}

function resetDemo() {
    currentStep = 0;
    renderStep(0);
}

// Render dataset
function renderDataset(highlights = {}) {
    dataBody.innerHTML = trainingData.map(row => {
        let rowClass = '';
        if (highlights.spam && row.class === 'Spam') rowClass = 'highlight-spam';
        if (highlights.ham && row.class === 'Ham') rowClass = 'highlight-ham';

        let textHtml = row.text;
        if (highlights.words) {
            highlights.words.forEach(word => {
                const regex = new RegExp(`\\b(${word})\\b`, 'gi');
                textHtml = textHtml.replace(regex, '<span class="word-highlight">$1</span>');
            });
        }

        return `
            <tr class="${rowClass}">
                <td>${textHtml}</td>
                <td class="class-${row.class.toLowerCase()}">${row.class === 'Spam' ? '🚫 ' : '✅ '}${row.class}</td>
            </tr>
        `;
    }).join('');
}

// Render word probabilities
function renderWordProbs(showSpam = false, showHam = false, highlightWords = []) {
    if (showSpam) {
        spamProbs.innerHTML = Object.entries(wordProbs.spam)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 15)
            .map(([word, prob]) => `
                <div class="prob-item spam ${highlightWords.includes(word) ? 'processing' : ''}">
                    <span class="word">${word}</span>
                    <span class="prob">${fmt(prob)}</span>
                </div>
            `).join('');
    } else {
        spamProbs.innerHTML = '<div style="color: var(--text-muted); padding: 10px;">Will be calculated...</div>';
    }

    if (showHam) {
        hamProbs.innerHTML = Object.entries(wordProbs.ham)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 15)
            .map(([word, prob]) => `
                <div class="prob-item ham ${highlightWords.includes(word) ? 'processing' : ''}">
                    <span class="word">${word}</span>
                    <span class="prob">${fmt(prob)}</span>
                </div>
            `).join('');
    } else {
        hamProbs.innerHTML = '<div style="color: var(--text-muted); padding: 10px;">Will be calculated...</div>';
    }
}

// Render new email
function renderNewEmail(active = false, showWords = false) {
    if (!active) {
        newEmailDiv.innerHTML = '<p class="placeholder">New email to classify will appear here...</p>';
        newEmailDiv.classList.remove('active');
        return;
    }

    newEmailDiv.classList.add('active');
    let html = `<div class="email-text">"${newEmail.text}"</div>`;

    if (showWords) {
        html += `<div class="email-words">`;
        newEmail.words.forEach(word => {
            html += `<span class="email-word">${word}</span>`;
        });
        html += `</div>`;
    }

    newEmailDiv.innerHTML = html;
}

// Render Step
function renderStep(stepIndex) {
    const step = steps[stepIndex];

    // Update UI
    currentStepEl.textContent = stepIndex + 1;
    stepTitleEl.textContent = step.title;
    progressBar.style.width = `${((stepIndex + 1) / steps.length) * 100}%`;

    prevBtn.disabled = stepIndex === 0;
    nextBtn.disabled = stepIndex === steps.length - 1;

    // Hide result panel by default
    resultPanel.style.display = 'none';

    // Render content
    switch (step.type) {
        case 'intro': renderIntro(); break;
        case 'naive-assumption': renderNaiveAssumption(); break;
        case 'training-data': renderTrainingData(); break;
        case 'priors': renderPriors(); break;
        case 'word-counts': renderWordCounts(); break;
        case 'likelihoods': renderLikelihoods(); break;
        case 'smoothing': renderSmoothing(); break;
        case 'new-email': renderNewEmailStep(); break;
        case 'calc-spam': renderCalcSpam(); break;
        case 'calc-ham': renderCalcHam(); break;
        case 'compare': renderCompare(); break;
        case 'complete': renderComplete(); break;
    }
}

// === STEP RENDERERS ===

function renderIntro() {
    renderDataset();
    renderWordProbs(false, false);
    renderNewEmail(false);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Naive Bayes</strong> is a family of probabilistic classifiers based on Bayes' theorem with a "naive" independence assumption.</p>
            <div class="info-box">
                <strong>💡 Key Idea:</strong> Calculate the probability of each class given the features, then pick the most probable class.
            </div>
            <p><strong>Common Applications:</strong></p>
            <ul>
                <li>📧 <strong>Email spam filtering</strong></li>
                <li>😊 Sentiment analysis</li>
                <li>📰 Document categorization</li>
                <li>🏥 Medical diagnosis</li>
            </ul>
            <p>Despite its simplicity, Naive Bayes often works surprisingly well!</p>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📐 Naive Bayes Formula</div>
                <div class="formula-content">
P(Class | Features) ∝ P(Class) × P(Features | Class)

For text classification:
P(C | w₁,w₂,...,wₙ) ∝ P(C) × ∏ P(wᵢ | C)

Where:
  C = Class (e.g., Spam or Ham)
  wᵢ = Words in the document</div>
            </div>
        </div>
    `;
}

function renderNaiveAssumption() {
    renderDataset();
    renderWordProbs(false, false);
    renderNewEmail(false);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>The "Naive" Assumption</strong></p>
            <p>Naive Bayes assumes that all features (words) are <strong>conditionally independent</strong> given the class.</p>
            <div class="warning-box">
                <strong>⚠️ This is "naive" because:</strong><br>
                In reality, words are NOT independent! "New York" often appears together, and "free" and "money" are correlated in spam.
            </div>
            <p><strong>Why it still works:</strong></p>
            <ul>
                <li>We only need to <em>rank</em> classes, not get exact probabilities</li>
                <li>Independence errors often cancel out</li>
                <li>Simple models avoid overfitting</li>
            </ul>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📊 Independence Assumption</div>
                <div class="formula-content">
<strong>With independence:</strong>
P(w₁,w₂,...,wₙ | C) = P(w₁|C) × P(w₂|C) × ... × P(wₙ|C)

                     = ∏ P(wᵢ | C)

This simplification makes computation tractable!

<strong>Without independence:</strong>
We'd need to estimate P(w₁,w₂,...,wₙ | C) directly,
which requires exponentially more data.</div>
            </div>
        </div>
    `;
}

function renderTrainingData() {
    renderDataset({ spam: true, ham: true });
    renderWordProbs(false, false);
    renderNewEmail(false);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Step 1: Examine Training Data</strong></p>
            <p>We have ${trainingData.length} labeled emails:</p>
            <ul>
                <li>🚫 <strong>${stats.spamCount} Spam</strong> emails (unwanted)</li>
                <li>✅ <strong>${stats.hamCount} Ham</strong> emails (legitimate)</li>
            </ul>
            <div class="info-box">
                <strong>📧 Spam emails</strong> often contain words like: "free", "buy", "win", "money", "click"<br>
                <strong>✅ Ham emails</strong> often contain words like: "meeting", "project", "please", "schedule"
            </div>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📋 Dataset Summary</div>
                <div class="formula-content">
Total emails: ${trainingData.length}

Spam emails: ${stats.spamCount}
  Total words: ${stats.totalSpamWords}
  
Ham emails: ${stats.hamCount}
  Total words: ${stats.totalHamWords}
  
Vocabulary size: ${stats.vocabSize} unique words</div>
            </div>
        </div>
    `;
}

function renderPriors() {
    renderDataset({ spam: true, ham: true });
    renderWordProbs(false, false);
    renderNewEmail(false);

    const pSpam = stats.spamCount / stats.totalEmails;
    const pHam = stats.hamCount / stats.totalEmails;

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Step 2: Calculate Prior Probabilities</strong></p>
            <p>The <strong>prior probability</strong> is the probability of each class before seeing any features.</p>
            <div class="success-box">
                <strong>P(Spam)</strong> = ${stats.spamCount} / ${stats.totalEmails} = <strong>${pct(pSpam)}</strong><br>
                <strong>P(Ham)</strong> = ${stats.hamCount} / ${stats.totalEmails} = <strong>${pct(pHam)}</strong>
            </div>
            <p>These are calculated from class frequencies in the training data.</p>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📊 Prior Calculation</div>
                <div class="formula-content">
P(Class) = Number of emails in class
           ─────────────────────────────
              Total number of emails

P(Spam) = ${stats.spamCount} / ${stats.totalEmails} = ${fmt(pSpam)}

P(Ham) = ${stats.hamCount} / ${stats.totalEmails} = ${fmt(pHam)}

Check: P(Spam) + P(Ham) = ${fmt(pSpam + pHam)} ✓</div>
            </div>
        </div>
    `;
}

function renderWordCounts() {
    renderDataset({ words: ['free', 'meeting'] });
    renderWordProbs(false, false);
    renderNewEmail(false);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Step 3: Count Word Occurrences</strong></p>
            <p>For each word in our vocabulary, count how often it appears in each class.</p>
            <div class="info-box">
                <strong>Example:</strong> The word "free" appears:<br>
                • <strong>${stats.spamWordCounts['free'] || 0} times</strong> in spam emails<br>
                • <strong>${stats.hamWordCounts['free'] || 0} times</strong> in ham emails
            </div>
            <p>The word "meeting" appears:</p>
            <ul>
                <li><strong>${stats.spamWordCounts['meeting'] || 0} times</strong> in spam</li>
                <li><strong>${stats.hamWordCounts['meeting'] || 0} times</strong> in ham</li>
            </ul>
        </div>
    `;

    const topSpamWords = Object.entries(stats.spamWordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([w, c]) => `  ${w}: ${c}`).join('\n');

    const topHamWords = Object.entries(stats.hamWordCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([w, c]) => `  ${w}: ${c}`).join('\n');

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📊 Word Counts</div>
                <div class="formula-content">
<strong>Top words in SPAM:</strong>
${topSpamWords}

<strong>Top words in HAM:</strong>
${topHamWords}

Total words in Spam: ${stats.totalSpamWords}
Total words in Ham: ${stats.totalHamWords}</div>
            </div>
        </div>
    `;
}

function renderLikelihoods() {
    renderDataset();
    renderWordProbs(true, true);
    renderNewEmail(false);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Step 4: Calculate Likelihoods</strong></p>
            <p>The <strong>likelihood</strong> P(word | Class) is the probability of seeing a word given the class.</p>
            <div class="info-box">
                <strong>Formula:</strong><br>
                P(word | Class) = Count(word in Class) / Total words in Class
            </div>
            <p>Look at the word probability tables below! Words like "free" have high P(word|Spam), while "meeting" has high P(word|Ham).</p>
        </div>
    `;

    const pFreeSpam = (stats.spamWordCounts['free'] || 0) / stats.totalSpamWords;
    const pFreeHam = (stats.hamWordCounts['free'] || 0) / stats.totalHamWords;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📊 Likelihood Calculation</div>
                <div class="formula-content">
<strong>Example: P("free" | Spam)</strong>
= Count("free" in Spam) / Total Spam words
= ${stats.spamWordCounts['free'] || 0} / ${stats.totalSpamWords}
= ${fmt(pFreeSpam)}

<strong>Example: P("free" | Ham)</strong>
= Count("free" in Ham) / Total Ham words
= ${stats.hamWordCounts['free'] || 0} / ${stats.totalHamWords}
= ${fmt(pFreeHam)}

"free" is ${fmt(pFreeSpam / (pFreeHam || 0.0001))}x more likely in Spam!</div>
            </div>
        </div>
    `;
}

function renderSmoothing() {
    renderDataset();
    renderWordProbs(true, true);
    renderNewEmail(false);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Laplace Smoothing (Add-1 Smoothing)</strong></p>
            <p>What if a word never appeared in one class? Without smoothing, P(word|Class) = 0, making the entire product 0!</p>
            <div class="warning-box">
                <strong>⚠️ Problem:</strong> A single unseen word would make P(Class|Features) = 0, regardless of other evidence!
            </div>
            <div class="success-box">
                <strong>✓ Solution:</strong> Add 1 to every word count (Laplace smoothing):
                <br><br>
                P(word | Class) = (Count + 1) / (Total + |Vocabulary|)
            </div>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📐 Laplace Smoothing Formula</div>
                <div class="formula-content">
             Count(word, Class) + α
P(w|C) = ────────────────────────────
         Total words in C + α × |V|

Where:
  α = smoothing parameter (usually 1)
  |V| = vocabulary size (${stats.vocabSize})

<strong>Example with α = 1:</strong>
For a word never seen in Ham:
  Count = 0
  P(word|Ham) = (0 + 1) / (${stats.totalHamWords} + ${stats.vocabSize})
              = 1 / ${stats.totalHamWords + stats.vocabSize}
              = ${fmt(1 / (stats.totalHamWords + stats.vocabSize))}
              
This small but non-zero probability
prevents the product from becoming 0!</div>
            </div>
        </div>
    `;
}

function renderNewEmailStep() {
    renderDataset();
    renderWordProbs(true, true, newEmail.words);
    renderNewEmail(true, true);

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>New Email to Classify!</strong></p>
            <p>Let's classify this email:</p>
            <div class="success-box" style="font-size: 1.2rem; text-align: center;">
                "${newEmail.text}"
            </div>
            <p><strong>Words extracted:</strong> ${newEmail.words.join(', ')}</p>
            <p>Is this <strong class="class-spam">Spam</strong> or <strong class="class-ham">Ham</strong>?</p>
            <p>We'll calculate P(Spam|words) and P(Ham|words), then pick the higher one!</p>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📝 Classification Approach</div>
                <div class="formula-content">
Email: "${newEmail.text}"
Words: [${newEmail.words.join(', ')}]

We need to calculate:

1. P(Spam | "free", "meeting", "friday")
2. P(Ham | "free", "meeting", "friday")

Using Naive Bayes:
P(C | words) ∝ P(C) × P("free"|C) × P("meeting"|C) × P("friday"|C)

The class with higher score wins!</div>
            </div>
        </div>
    `;
}

function renderCalcSpam() {
    renderDataset({ spam: true });
    renderWordProbs(true, true, newEmail.words);
    renderNewEmail(true, true);

    const pSpam = stats.spamCount / stats.totalEmails;
    const logPSpam = Math.log(pSpam);

    let logSum = logPSpam;
    const wordCalcs = newEmail.words.map(word => {
        const prob = wordProbs.spam[word] || (1 / (stats.totalSpamWords + stats.vocabSize));
        const logProb = Math.log(prob);
        logSum += logProb;
        return { word, prob, logProb };
    });

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Calculate P(Spam | Words)</strong></p>
            <p>We multiply the prior by the likelihood of each word:</p>
            <div class="info-box">
                P(Spam | words) ∝ P(Spam) × ∏ P(wordᵢ | Spam)
            </div>
            <p><strong>To avoid underflow</strong> (very small numbers), we use log probabilities:</p>
            <div class="success-box">
                log P(Spam | words) = log P(Spam) + Σ log P(wordᵢ | Spam)
            </div>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">🔢 Spam Score Calculation</div>
                <div class="formula-content">
log P(Spam) = log(${fmt(pSpam)}) = ${fmt(logPSpam)}

${wordCalcs.map(w =>
        `log P("${w.word}" | Spam) = log(${fmt(w.prob)}) = ${fmt(w.logProb)}`
    ).join('\n')}

<strong>Sum of log probabilities:</strong>
${fmt(logPSpam)} + ${wordCalcs.map(w => fmt(w.logProb)).join(' + ')}
= ${fmt(logSum)}</div>
            </div>
            <div class="result spam">Log P(Spam | words) = ${fmt(logSum)}</div>
        </div>
    `;
}

function renderCalcHam() {
    renderDataset({ ham: true });
    renderWordProbs(true, true, newEmail.words);
    renderNewEmail(true, true);

    const pHam = stats.hamCount / stats.totalEmails;
    const logPHam = Math.log(pHam);

    let logSum = logPHam;
    const wordCalcs = newEmail.words.map(word => {
        const prob = wordProbs.ham[word] || (1 / (stats.totalHamWords + stats.vocabSize));
        const logProb = Math.log(prob);
        logSum += logProb;
        return { word, prob, logProb };
    });

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Calculate P(Ham | Words)</strong></p>
            <p>Now we calculate the same for Ham:</p>
            <div class="info-box">
                P(Ham | words) ∝ P(Ham) × ∏ P(wordᵢ | Ham)
            </div>
            <p>Notice how "meeting" has a much higher probability in Ham than in Spam!</p>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">🔢 Ham Score Calculation</div>
                <div class="formula-content">
log P(Ham) = log(${fmt(pHam)}) = ${fmt(logPHam)}

${wordCalcs.map(w =>
        `log P("${w.word}" | Ham) = log(${fmt(w.prob)}) = ${fmt(w.logProb)}`
    ).join('\n')}

<strong>Sum of log probabilities:</strong>
${fmt(logPHam)} + ${wordCalcs.map(w => fmt(w.logProb)).join(' + ')}
= ${fmt(logSum)}</div>
            </div>
            <div class="result">Log P(Ham | words) = ${fmt(logSum)}</div>
        </div>
    `;
}

function renderCompare() {
    renderDataset();
    renderWordProbs(true, true, newEmail.words);
    renderNewEmail(true, true);

    // Calculate scores
    const pSpam = stats.spamCount / stats.totalEmails;
    const pHam = stats.hamCount / stats.totalEmails;

    let logSpamScore = Math.log(pSpam);
    let logHamScore = Math.log(pHam);

    newEmail.words.forEach(word => {
        const spamProb = wordProbs.spam[word] || (1 / (stats.totalSpamWords + stats.vocabSize));
        const hamProb = wordProbs.ham[word] || (1 / (stats.totalHamWords + stats.vocabSize));
        logSpamScore += Math.log(spamProb);
        logHamScore += Math.log(hamProb);
    });

    const isSpam = logSpamScore > logHamScore;
    const prediction = isSpam ? 'Spam' : 'Ham';

    // Show result panel
    resultPanel.style.display = 'block';
    resultContent.innerHTML = `
        <div class="result-card spam-prob">
            <div class="result-label">Log P(Spam | words)</div>
            <div class="result-value">${fmt(logSpamScore, 2)}</div>
        </div>
        <div class="result-card ham-prob">
            <div class="result-label">Log P(Ham | words)</div>
            <div class="result-value">${fmt(logHamScore, 2)}</div>
        </div>
        <div class="result-card final ${isSpam ? 'is-spam' : 'is-ham'}">
            <div class="result-label">Classification</div>
            <div class="result-value">${isSpam ? '🚫' : '✅'} ${prediction}</div>
        </div>
    `;

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p><strong>Compare and Classify!</strong></p>
            <p>We compare the two log-probabilities:</p>
            <ul>
                <li>Log P(Spam | words) = <strong>${fmt(logSpamScore, 2)}</strong></li>
                <li>Log P(Ham | words) = <strong>${fmt(logHamScore, 2)}</strong></li>
            </ul>
            <div class="${isSpam ? 'warning-box' : 'success-box'}">
                <strong>Result:</strong> ${logHamScore > logSpamScore ? 'Ham score is higher!' : 'Spam score is higher!'}<br><br>
                The email "${newEmail.text}" is classified as <strong>${prediction}</strong>!
            </div>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">🏆 Classification Decision</div>
                <div class="formula-content">
Log P(Spam | words) = ${fmt(logSpamScore)}
Log P(Ham | words)  = ${fmt(logHamScore)}

Difference = ${fmt(logHamScore - logSpamScore)}

Since ${logHamScore > logSpamScore ? 'Ham > Spam' : 'Spam > Ham'}:

Classification: ${prediction.toUpperCase()}

<strong>Why ${prediction}?</strong>
${isSpam ?
            '"free" is a strong spam indicator that outweighs other words.' :
            '"meeting" and "friday" are strong ham indicators that outweigh "free".'}
</div>
            </div>
            <div class="result ${isSpam ? 'spam' : ''}">${isSpam ? '🚫' : '✅'} Classified as ${prediction}!</div>
        </div>
    `;
}

function renderComplete() {
    renderDataset();
    renderWordProbs(true, true);
    renderNewEmail(true, true);

    // Hide result panel or keep showing
    resultPanel.style.display = 'block';

    conceptContent.innerHTML = `
        <div class="animate-in">
            <p>🎉 <strong>Congratulations!</strong> You now understand Naive Bayes Classification!</p>
            <div class="success-box">
                <strong>Key Takeaways:</strong>
                <ul style="margin: 8px 0 0 16px;">
                    <li><strong>Naive assumption:</strong> Features are independent</li>
                    <li><strong>Simple but effective:</strong> Works well for text</li>
                    <li><strong>Laplace smoothing:</strong> Handles unseen words</li>
                    <li><strong>Log probabilities:</strong> Prevent underflow</li>
                </ul>
            </div>
        </div>
    `;

    calculationContent.innerHTML = `
        <div class="animate-in">
            <div class="formula">
                <div class="formula-title">📋 Summary</div>
                <div class="formula-content">
Naive Bayes Classification:

1. Calculate P(Class) from training data
2. Build word frequency tables
3. Calculate P(word | Class) with smoothing
4. For new document:
   Score(C) = log P(C) + Σ log P(wᵢ|C)
5. Predict class with highest score

Advantages:
✓ Fast training and prediction
✓ Works well with small data
✓ Handles many features
✓ Interpretable

Limitations:
✗ Independence assumption rarely true
✗ Probability estimates can be wrong</div>
            </div>
            <div class="result">Naive Bayes Demo Complete! ✓</div>
        </div>
    `;
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

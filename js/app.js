document.addEventListener('DOMContentLoaded', () => {
    
    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    const htmlObj = document.documentElement;
    
    // Check local storage for theme
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        htmlObj.classList.add('dark');
    } else {
        htmlObj.classList.remove('dark');
    }

    themeToggle.addEventListener('click', () => {
        htmlObj.classList.toggle('dark');
        if (htmlObj.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });

    // Subcomponents
    const heapAnalyzer = new FeatureHeapAnalyzer();
    const attackGraph = new AttackGraph();

    // DOM Elements
    const passInput = document.getElementById('passwordInput');
    const toggleVisible = document.getElementById('toggleVisible');
    const eyeIcon = document.getElementById('eyeIcon');
    const scorePercent = document.getElementById('scorePercent');
    const scoreBar = document.getElementById('scoreBar');
    const feedbackList = document.getElementById('feedbackList');
    
    const timeOnline = document.getElementById('timeOnline');
    const timeGPU = document.getElementById('timeGPU');
    const timeASIC = document.getElementById('timeASIC');

    // Toggle Password Visibility
    toggleVisible.addEventListener('click', () => {
        if (passInput.type === 'password') {
            passInput.type = 'text';
            eyeIcon.classList.remove('fa-eye');
            eyeIcon.classList.add('fa-eye-slash');
        } else {
            passInput.type = 'password';
            eyeIcon.classList.remove('fa-eye-slash');
            eyeIcon.classList.add('fa-eye');
        }
    });

    // Real-time analysis
    passInput.addEventListener('input', (e) => {
        const p = e.target.value;
        if (p.length === 0) {
            resetAnalyzer();
            return;
        }

        // 1. AVL Tree Check (Dictionary / Weak sub-patterns)
        const isDictWord = dictionaryTree.containsWeakSubstring(p) || dictionaryTree.isWeakPassword(p);

        // 2. Entropy and Pool Size
        let poolSize = 0;
        if (/[a-z]/.test(p)) poolSize += 26;
        if (/[A-Z]/.test(p)) poolSize += 26;
        if (/\d/.test(p)) poolSize += 10;
        if (/[^A-Za-z0-9]/.test(p)) poolSize += 32;

        // 3. Feature Heap (Grading logic)
        const score = heapAnalyzer.evaluateFeatures(p, isDictWord);
        
        // 4. Attack Graph (Crack times)
        const penalty = attackGraph.evaluateSubstitutionCost(p);
        const times = attackGraph.calculateTimes(p.length, poolSize, penalty);

        updateUI(score, times);
    });

    function resetAnalyzer() {
        scorePercent.innerText = "0%";
        scoreBar.style.width = "0%";
        scoreBar.style.backgroundColor = "#ef4444"; // Red
        scoreBar.style.boxShadow = "0 0 10px rgba(239,68,68,0.5)";
        
        timeOnline.innerText = "Instant";
        timeGPU.innerText = "Instant";
        timeASIC.innerText = "Instant";

        feedbackList.innerHTML = '<div class="text-slate-400 italic text-sm text-center py-4">Start typing to see analysis...</div>';
    }

    function updateUI(score, times) {
        // Update Score visual
        scorePercent.innerText = score + "%";
        scoreBar.style.width = score + "%";

        if (score < 40) {
            scoreBar.style.backgroundColor = "#ef4444"; // Red
            scoreBar.style.boxShadow = "0 0 10px rgba(239,68,68,0.5)";
        } else if (score < 80) {
            scoreBar.style.backgroundColor = "#eab308"; // Yellow
            scoreBar.style.boxShadow = "0 0 10px rgba(234,179,8,0.5)";
        } else {
            scoreBar.style.backgroundColor = "#22c55e"; // Green
            scoreBar.style.boxShadow = "0 0 10px rgba(34,197,94,0.5)";
        }

        // Update Times
        timeOnline.innerText = times.online;
        timeGPU.innerText = times.gpu;
        timeASIC.innerText = times.asic;

        renderFeedback();
    }

    function renderFeedback() {
        feedbackList.innerHTML = "";
        const weaknesses = heapAnalyzer.getTopWeaknesses();
        const strengths = heapAnalyzer.getStrengths();

        let allFeedbacks = [];

        // Mix weaknesses and strengths. Weaknesses displayed first due to Priority Queue
        weaknesses.forEach(w => {
            allFeedbacks.push(`
                <div class="feedback-item flex gap-3 items-start bg-red-50 dark:bg-red-900/10 p-3 rounded-xl border border-red-100 dark:border-red-900/30">
                    <i class="fa-solid fa-triangle-exclamation text-red-500 mt-1"></i>
                    <div class="text-sm">
                        <strong class="text-slate-800 dark:text-slate-200 block">${w.name}</strong>
                        <span class="text-slate-600 dark:text-slate-400">${w.feedback}</span>
                    </div>
                </div>
            `);
        });

        if (allFeedbacks.length < 3) {
            strengths.forEach(s => {
                if (allFeedbacks.length < 4) {
                    allFeedbacks.push(`
                        <div class="feedback-item flex gap-3 items-start bg-green-50 dark:bg-green-900/10 p-3 rounded-xl border border-green-100 dark:border-green-900/30">
                            <i class="fa-solid fa-check-circle text-green-500 mt-1"></i>
                            <div class="text-sm">
                                <strong class="text-slate-800 dark:text-slate-200 block">${s.name}</strong>
                                <span class="text-slate-600 dark:text-slate-400">${s.feedback}</span>
                            </div>
                        </div>
                    `);
                }
            });
        }

        if (allFeedbacks.length === 0) {
            allFeedbacks.push('<div class="text-slate-400 italic text-sm text-center py-4">Password looks okay... Keep adding length.</div>');
        }

        feedbackList.innerHTML = allFeedbacks.join('');
    }

    // Password Generator
    const genBtn = document.getElementById('generateBtn');
    const genPassOutput = document.getElementById('generatedPassword');
    const copyGenBtn = document.getElementById('copyGenBtn');

    genBtn.addEventListener('click', () => {
        const u = document.getElementById('genUpper').checked;
        const l = document.getElementById('genLower').checked;
        const n = document.getElementById('genNums').checked;
        const s = document.getElementById('genSymbols').checked;

        let charset = "";
        if (u) charset += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (l) charset += "abcdefghijklmnopqrstuvwxyz";
        if (n) charset += "0123456789";
        if (s) charset += "!@#$%^&*()_+~|}{[]:;?><,./-=";

        if (charset === "") charset = "abcdefghijklmnopqrstuvwxyz"; // default fallback
        
        let newPass = "";
        for (let i = 0; i < 16; i++) {
            newPass += charset[Math.floor(Math.random() * charset.length)];
        }
        
        genPassOutput.innerText = newPass;

        // Auto-analyze
        passInput.value = newPass;
        passInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    copyGenBtn.addEventListener('click', () => {
        const text = genPassOutput.innerText;
        if (text !== "--------------") {
            navigator.clipboard.writeText(text);
            copyGenBtn.innerHTML = '<i class="fa-solid fa-check text-green-400"></i>';
            setTimeout(() => {
                copyGenBtn.innerHTML = '<i class="fa-regular fa-copy"></i>';
            }, 2000);
        }
    });

    // Accordions
    const accordions = document.querySelectorAll('.info-accordion');
    accordions.forEach(acc => {
        acc.addEventListener('click', () => {
            const targetId = acc.getAttribute('data-target');
            const target = document.getElementById(targetId);
            const icon = acc.querySelector('i.fa-chevron-down, i.fa-chevron-up');
            
            if (target.classList.contains('hidden')) {
                target.classList.remove('hidden');
                icon.classList.replace('fa-chevron-down', 'fa-chevron-up');
            } else {
                target.classList.add('hidden');
                icon.classList.replace('fa-chevron-up', 'fa-chevron-down');
            }
        });
    });

});

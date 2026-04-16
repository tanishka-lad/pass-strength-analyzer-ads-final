document.addEventListener('DOMContentLoaded', () => {

    const themeToggle = document.getElementById('themeToggle');
    const htmlObj = document.documentElement;
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        htmlObj.classList.add('dark');
    }
    themeToggle.addEventListener('click', () => {
        htmlObj.classList.toggle('dark');
        localStorage.setItem('theme', htmlObj.classList.contains('dark') ? 'dark' : 'light');
        drawHeap(); 
    });

    const heapAnalyzer = new FeatureHeapAnalyzer();

    const canvas = document.getElementById('treeCanvas');
    const ctx = canvas.getContext('2d');
    const emptyState = document.getElementById('emptyState');
    const wordInput = document.getElementById('wordInput');

    const NODE_RADIUS = 35;
    const LEVEL_HEIGHT = 100;

    function resizeCanvas() {
        canvas.width = 1200;
        canvas.height = 800;
        drawHeap();
    }

    function calculatePositions(index, x, y, dx) {
        let heapArr = heapAnalyzer.heap;
        if (index >= heapArr.length) return null;
        
        const pos = {
            feature: heapArr[index],
            x: x,
            y: y,
            left: null,
            right: null
        };

        const leftIndex = 2 * index + 1;
        const rightIndex = 2 * index + 2;

        if (leftIndex < heapArr.length) pos.left = calculatePositions(leftIndex, x - dx, y + LEVEL_HEIGHT, dx / 2);
        if (rightIndex < heapArr.length) pos.right = calculatePositions(rightIndex, x + dx, y + LEVEL_HEIGHT, dx / 2);

        return pos;
    }

    function drawNode(pos, ctx, isDark) {
        if (!pos) return;

        // Draw Links First
        ctx.lineWidth = 3;
        ctx.strokeStyle = isDark ? '#475569' : '#cbd5e1';

        if (pos.left) {
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
            ctx.lineTo(pos.left.x, pos.left.y);
            ctx.stroke();
            drawNode(pos.left, ctx, isDark);
        }
        if (pos.right) {
            ctx.beginPath();
            ctx.moveTo(pos.x, pos.y);
            ctx.lineTo(pos.right.x, pos.right.y);
            ctx.stroke();
            drawNode(pos.right, ctx, isDark);
        }

        // Draw Node Circle
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, NODE_RADIUS, 0, 2 * Math.PI);
        ctx.fillStyle = isDark ? '#1E293B' : '#FFFFFF';
        ctx.fill();
        
        ctx.lineWidth = 4;
        
        // Color based on Score Impact
        let impact = pos.feature.scoreImpact;
        if (impact < 0) ctx.strokeStyle = '#EF4444'; // Red (Negative impact/weakness)
        else if (impact === 0) ctx.strokeStyle = '#F59E0B'; // Yellow (Neutral)
        else ctx.strokeStyle = '#10B981'; // Green (Positive impact/strength)
        
        ctx.stroke();

        // Draw Data
        ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Truncate name if too long
        let txt = pos.feature.name;
        if (txt.length > 8) txt = Object.fromEntries([["Dictionary Word", "Dict Word"], ["Case Mix", "Case Mix"]])[txt] || txt.substring(0, 7) + '..';
        
        ctx.fillText(txt, pos.x, pos.y - 8);
        
        // Draw score impact explicitly
        ctx.font = 'bold 14px monospace';
        if (impact > 0) ctx.fillStyle = '#10B981';
        else if (impact < 0) ctx.fillStyle = '#EF4444';
        else ctx.fillStyle = '#F59E0B';

        ctx.fillText((impact > 0 ? '+' : '') + impact, pos.x, pos.y + 10);
    }

    function drawHeap() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (heapAnalyzer.heap.length === 0) {
            emptyState.style.display = 'flex';
            return;
        } else {
            emptyState.style.display = 'none';
        }

        const isDark = htmlObj.classList.contains('dark');
        const rootDx = canvas.width / 4; 
        const positions = calculatePositions(0, canvas.width / 2, 70, rootDx);

        drawNode(positions, ctx, isDark);
    }

    wordInput.addEventListener('input', (e) => {
        let val = e.target.value;
        if (!val) {
            heapAnalyzer.clear();
        } else {
            // we simulate logic from app.js but purely for demonstrating the heap
            // For true accuracy, we'd check AVL dictionary. We'll simulate a random dictionary check based on length
            let isDict = val.toLowerCase() === "password" || val.toLowerCase() === "admin";
            heapAnalyzer.evaluateFeatures(val, isDict);
        }
        drawHeap();
    });

    window.addEventListener('resize', () => drawHeap());
    resizeCanvas();
    
    // Initial demo text
    wordInput.value = "testpass";
    heapAnalyzer.evaluateFeatures("testpass", false);
    drawHeap();
});

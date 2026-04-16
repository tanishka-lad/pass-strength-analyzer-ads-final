document.addEventListener('DOMContentLoaded', () => {

    // Theme logic
    const themeToggle = document.getElementById('themeToggle');
    const htmlObj = document.documentElement;
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        htmlObj.classList.add('dark');
    }
    themeToggle.addEventListener('click', () => {
        htmlObj.classList.toggle('dark');
        localStorage.setItem('theme', htmlObj.classList.contains('dark') ? 'dark' : 'light');
        drawTree(); // Redraw on theme toggle for colors
    });

    // We create a fresh new tree for visualization (ignore the global `dictionaryTree` loaded with 100+ words)
    let visualTree = new AVLTree();

    const canvas = document.getElementById('treeCanvas');
    const ctx = canvas.getContext('2d');
    const container = document.getElementById('canvasContainer');
    const emptyState = document.getElementById('emptyState');

    const wordInput = document.getElementById('wordInput');
    const insertBtn = document.getElementById('insertBtn');
    const clearBtn = document.getElementById('clearBtn');

    // Drawing configs
    const NODE_RADIUS = 25;
    const LEVEL_HEIGHT = 80;

    function resizeCanvas() {
        // Needs a large fixed width because trees get wide
        canvas.width = 2000;
        canvas.height = 1000;
        drawTree();
    }

    // Node positioning logic
    function getTreeWidth(node) {
        if (!node) return 0;
        if (!node.left && !node.right) return NODE_RADIUS * 3;
        return getTreeWidth(node.left) + getTreeWidth(node.right) + NODE_RADIUS;
    }

    function calculatePositions(node, x, y, dx) {
        if (!node) return null;
        
        const pos = {
            node: node,
            x: x,
            y: y,
            left: null,
            right: null
        };

        if (node.left) pos.left = calculatePositions(node.left, x - dx, y + LEVEL_HEIGHT, dx / 2);
        if (node.right) pos.right = calculatePositions(node.right, x + dx, y + LEVEL_HEIGHT, dx / 2);

        return pos;
    }

    function drawNode(pos, ctx, isDark) {
        if (!pos) return;

        // Draw Links First
        ctx.lineWidth = 2;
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
        
        ctx.lineWidth = 3;
        // Color based on balance factor
        let bf = getBalanceFactorFromPos(pos.node);
        if (Math.abs(bf) > 1) ctx.strokeStyle = '#EF4444'; // Red (Error/Unbalanced - shouldn't stay this way)
        else if (Math.abs(bf) === 1) ctx.strokeStyle = '#F59E0B'; // Yellow (Slight balance)
        else ctx.strokeStyle = '#10B981'; // Green (Perfect balance)
        
        ctx.stroke();

        // Draw Text
        ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Truncate word if too long
        let txt = pos.node.password;
        if (txt.length > 5) txt = txt.substring(0, 4) + '..';
        
        ctx.fillText(txt, pos.x, pos.y - 4);
        
        // Draw Height
        ctx.fillStyle = '#64748B';
        ctx.font = '10px monospace';
        ctx.fillText(`h:${pos.node.height}`, pos.x, pos.y + 12);
    }

    function getBalanceFactorFromPos(node) {
        let leftH = node.left ? node.left.height : 0;
        let rightH = node.right ? node.right.height : 0;
        return leftH - rightH;
    }

    function drawTree() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (!visualTree.root) {
            emptyState.style.display = 'flex';
            return;
        } else {
            emptyState.style.display = 'none';
        }

        const isDark = htmlObj.classList.contains('dark');
        
        // Initially place root in top middle of the canvas
        const rootDx = canvas.width / 4; 
        const positions = calculatePositions(visualTree.root, canvas.width / 2, 60, rootDx);

        drawNode(positions, ctx, isDark);
    }

    // Insert logic
    function handleInsert() {
        const val = wordInput.value.trim();
        if (val) {
            visualTree.insert(val);
            wordInput.value = '';
            drawTree();
            wordInput.focus();
        }
    }

    insertBtn.addEventListener('click', handleInsert);
    wordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleInsert();
    });

    clearBtn.addEventListener('click', () => {
        visualTree = new AVLTree();
        drawTree();
    });

    // Initialize
    window.addEventListener('resize', () => drawTree()); // Only redraw, keep canvas size big
    resizeCanvas();
    
    // Add some initial nodes to show it off
    setTimeout(() => {
        ['banana', 'apple', 'cherry', 'date', 'elderberry'].forEach(fruit => visualTree.insert(fruit));
        drawTree();
    }, 500);
});

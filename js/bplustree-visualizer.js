document.addEventListener('DOMContentLoaded', () => {

    const themeToggle = document.getElementById('themeToggle');
    const htmlObj = document.documentElement;
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        htmlObj.classList.add('dark');
    }
    themeToggle.addEventListener('click', () => {
        htmlObj.classList.toggle('dark');
        localStorage.setItem('theme', htmlObj.classList.contains('dark') ? 'dark' : 'light');
        drawTree(); 
    });

    let visualTree = new BPlusTree(4); // Order 4: Max 4 children, 3 keys per node

    const canvas = document.getElementById('treeCanvas');
    const ctx = canvas.getContext('2d');
    const emptyState = document.getElementById('emptyState');

    const wordInput = document.getElementById('wordInput');
    const insertBtn = document.getElementById('insertBtn');
    const clearBtn = document.getElementById('clearBtn');

    const KEY_WIDTH = 56;
    const NODE_HEIGHT = 36;
    const LEVEL_HEIGHT = 100;
    const NODE_PADDING = 30;

    let leafPositions = [];

    function resizeCanvas() {
        canvas.width = 2500; // Large to prevent cutoff since M-ary trees get wide fast
        canvas.height = 1000;
        drawTree();
    }

    function getSubtreeWidth(node) {
        if (!node) return 0;
        if (node.isLeaf) {
            return Math.max(node.keys.length * KEY_WIDTH, KEY_WIDTH) + NODE_PADDING;
        }
        let width = 0;
        for (let child of node.children) {
            width += getSubtreeWidth(child);
        }
        return Math.max(width, node.keys.length * KEY_WIDTH + NODE_PADDING);
    }

    function calculatePositions(node, x, y) {
        if (!node) return null;

        let pos = {
            node: node,
            x: x,
            y: y,
            children: []
        };

        let totalChildrenWidth = 0;
        if (!node.isLeaf) {
            totalChildrenWidth = node.children.reduce((sum, c) => sum + getSubtreeWidth(c), 0);
        }

        let currentX = x - totalChildrenWidth / 2;
        if (!node.isLeaf) {
            for (let child of node.children) {
                let childWidth = getSubtreeWidth(child);
                let childCenterX = currentX + childWidth / 2;
                pos.children.push(calculatePositions(child, childCenterX, y + LEVEL_HEIGHT));
                currentX += childWidth;
            }
        }

        if (node.isLeaf) {
            leafPositions.push(pos);
        }

        return pos;
    }

    function drawNode(pos, ctx, isDark) {
        if (!pos) return;

        let nodeWidth = Math.max(1, pos.node.keys.length) * KEY_WIDTH;
        let startX = pos.x - nodeWidth / 2;
        let startY = pos.y - NODE_HEIGHT / 2;

        // Draw lines to children
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#475569';
        for (let cPos of pos.children) {
            ctx.beginPath();
            ctx.moveTo(pos.x, startY + NODE_HEIGHT);
            ctx.lineTo(cPos.x, cPos.y - NODE_HEIGHT / 2);
            ctx.stroke();
            
            drawNode(cPos, ctx, isDark);
        }

        // Draw node box
        ctx.fillStyle = isDark ? '#1E293B' : '#FFFFFF';
        ctx.strokeStyle = isDark ? '#10B981' : '#059669'; // Emerald colored borders
        
        ctx.lineWidth = 2;
        ctx.fillRect(startX, startY, nodeWidth, NODE_HEIGHT);
        ctx.strokeRect(startX, startY, nodeWidth, NODE_HEIGHT);

        // Draw inner lines and keys
        ctx.fillStyle = isDark ? '#F1F5F9' : '#0F172A';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        for (let i = 0; i < pos.node.keys.length; i++) {
            let keyX = startX + i * KEY_WIDTH;
            if (i > 0) {
                ctx.beginPath();
                ctx.moveTo(keyX, startY);
                ctx.lineTo(keyX, startY + NODE_HEIGHT);
                ctx.stroke();
            }
            let txt = pos.node.keys[i];
            if (txt.length > 6) txt = txt.substring(0, 5) + '.';
            ctx.fillText(txt, keyX + KEY_WIDTH / 2, pos.y);
        }
    }

    function drawTree() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        if (!visualTree.root || visualTree.root.keys.length === 0) {
            emptyState.style.display = 'flex';
            return;
        } else {
            emptyState.style.display = 'none';
        }

        leafPositions = [];
        const isDark = htmlObj.classList.contains('dark');
        
        const positions = calculatePositions(visualTree.root, canvas.width / 2, 60);

        // Draw Linked Leaves (next pointers)
        ctx.strokeStyle = '#F59E0B'; // Orange colored arrows
        ctx.lineWidth = 2;
        for (let i = 0; i < leafPositions.length - 1; i++) {
            let curr = leafPositions[i];
            let next = leafPositions[i + 1];
            
            let currWidth = Math.max(1, curr.node.keys.length) * KEY_WIDTH;
            let nextWidth = Math.max(1, next.node.keys.length) * KEY_WIDTH;
            
            let fromX = curr.x + currWidth / 2;
            let fromY = curr.y;
            let toX = next.x - nextWidth / 2;
            let toY = next.y;

            // Draw line
            ctx.beginPath();
            ctx.moveTo(fromX, fromY);
            ctx.lineTo(toX, toY);
            ctx.stroke();
            
            // Draw arrow head
            ctx.beginPath();
            ctx.moveTo(toX, toY);
            ctx.lineTo(toX - 5, toY - 5);
            ctx.moveTo(toX, toY);
            ctx.lineTo(toX - 5, toY + 5);
            ctx.stroke();
        }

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
        visualTree = new BPlusTree(4);
        drawTree();
    });

    // Initialize
    window.addEventListener('resize', () => drawTree());
    resizeCanvas();
    
    // Add some initial nodes
    setTimeout(() => {
        ['admin', 'pass123', 'root', 'user', 'qwerty', '123456', 'secure'].forEach(w => visualTree.insert(w));
        drawTree();
    }, 500);
});

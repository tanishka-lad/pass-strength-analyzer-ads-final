document.addEventListener('DOMContentLoaded', () => {

    const themeToggle = document.getElementById('themeToggle');
    const htmlObj = document.documentElement;
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        htmlObj.classList.add('dark');
    }
    themeToggle.addEventListener('click', () => {
        htmlObj.classList.toggle('dark');
        localStorage.setItem('theme', htmlObj.classList.contains('dark') ? 'dark' : 'light');
        drawGraph(); 
    });

    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');
    const wordInput = document.getElementById('wordInput');
    const pathDisplay = document.getElementById('pathDisplay');

    // Manually define graph nodes based on AttackGraph.js data
    // We roughly position them in clusters
    const rawNodes = [
        // Spatial QWERTY cluster (left)
        { id: 'q', x: -300, y: -50 },
        { id: 'w', x: -200, y: -50 },
        { id: 'e', x: -100, y: -50 },
        { id: '3', x: -100, y: -150 }, // leet of e
        
        { id: 'a', x: -250, y: 50 },
        { id: '@', x: -350, y: 120 }, // leet of a
        { id: '4', x: -250, y: 150 }, // leet of a
        
        { id: 's', x: -150, y: 50 },
        { id: '$', x: -100, y: 120 }, // leet of s
        { id: '5', x: -150, y: 150 }, // leet of s
        
        { id: 'z', x: -200, y: 220 },
        { id: 'x', x: -100, y: 220 },

        // Spatial cluster (right)
        { id: 't', x: 100, y: -50 },
        { id: '7', x: 100, y: -150 }, // leet of t

        { id: 'o', x: 250, y: -50 },
        { id: '0', x: 250, y: -150 }, // leet of o

        { id: 'i', x: 350, y: -50 },
        { id: '1', x: 350, y: -150 }, // leet of i
        { id: '!', x: 450, y: -50 },  // leet of i
    ];

    const edges = [
        ['a', '@'], ['a', '4'], ['s', '$'], ['s', '5'], 
        ['o', '0'], ['i', '1'], ['i', '!'], ['e', '3'], ['t', '7'],
        ['q', 'w'], ['w', 'e'], ['a', 's'], ['z', 'x']
    ];

    let currentPathNodes = new Set();
    let currentPathEdges = new Set();

    function resizeCanvas() {
        canvas.width = document.getElementById('canvasContainer').clientWidth;
        canvas.height = document.getElementById('canvasContainer').clientHeight;
        drawGraph();
    }

    function drawGraph() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const isDark = htmlObj.classList.contains('dark');
        const cx = canvas.width / 2;
        const cy = canvas.height / 2;

        // Draw Edges
        ctx.lineWidth = 3;
        for (let edge of edges) {
            let n1 = rawNodes.find(n => n.id === edge[0]);
            let n2 = rawNodes.find(n => n.id === edge[1]);
            
            // Check if this specific edge is traversed by the password
            let edgeId1 = edge[0] + '-' + edge[1];
            let edgeId2 = edge[1] + '-' + edge[0];
            let isActiveEdge = currentPathEdges.has(edgeId1) || currentPathEdges.has(edgeId2);

            if (isActiveEdge) {
                ctx.strokeStyle = '#3B82F6';   // Active Blue
                ctx.lineWidth = 5;
            } else {
                ctx.strokeStyle = isDark ? '#334155' : '#cbd5e1';  // Inactive Base
                ctx.lineWidth = 2;
            }

            ctx.beginPath();
            ctx.moveTo(cx + n1.x, cy + n1.y);
            ctx.lineTo(cx + n2.x, cy + n2.y);
            ctx.stroke();
        }

        // Draw Nodes
        const NODE_RADIUS = 22;
        for (let node of rawNodes) {
            let isActiveNode = currentPathNodes.has(node.id);

            ctx.beginPath();
            ctx.arc(cx + node.x, cy + node.y, NODE_RADIUS, 0, 2 * Math.PI);
            
            if (isActiveNode) {
                ctx.fillStyle = '#3B82F6'; // Highlight Blue
                ctx.strokeStyle = '#60A5FA';
                ctx.lineWidth = 4;
            } else {
                ctx.fillStyle = isDark ? '#1E293B' : '#FFFFFF';
                ctx.strokeStyle = isDark ? '#475569' : '#94A3B8';
                ctx.lineWidth = 3;
            }
            
            ctx.fill();
            ctx.stroke();

            // Text
            ctx.fillStyle = isActiveNode ? '#FFFFFF' : (isDark ? '#F1F5F9' : '#0F172A');
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(node.id, cx + node.x, cy + node.y);
        }
    }

    function evaluateTraversal(password) {
        currentPathNodes.clear();
        currentPathEdges.clear();
        
        let p = password.toLowerCase();
        
        if (p.length === 0) {
            pathDisplay.classList.add('opacity-0');
            return;
        }

        pathDisplay.classList.remove('opacity-0');
        let htmlPath = '';

        for (let i = 0; i < p.length; i++) {
            let char = p[i];
            
            if (rawNodes.find(n => n.id === char)) {
                currentPathNodes.add(char);
                htmlPath += `<span class="text-blue-500 font-bold px-1">${char}</span>`;
            } else {
                htmlPath += `<span class="text-slate-400 px-1">${char}</span>`;
            }

            // Check if there was an edge traversed from previous character
            if (i > 0) {
                let prevChar = p[i - 1];
                // if edge exists in data
                let edgeExists = edges.find(e => (e[0] === char && e[1] === prevChar) || (e[1] === char && e[0] === prevChar));
                if (edgeExists) {
                    currentPathEdges.add(prevChar + '-' + char);
                }
            }
            
            if (i < p.length - 1) {
                htmlPath += ' → ';
            }
        }
        
        pathDisplay.innerHTML = htmlPath;
    }

    wordInput.addEventListener('input', (e) => {
        evaluateTraversal(e.target.value);
        drawGraph();
    });

    window.addEventListener('resize', resizeCanvas);
    
    // Slight delay to allow DOM to size canvas container
    setTimeout(() => {
        resizeCanvas();
        wordInput.value = 'p@ssw0rd';
        evaluateTraversal('p@ssw0rd');
        drawGraph();
    }, 100);

});

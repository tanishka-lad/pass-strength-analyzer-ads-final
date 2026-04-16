class AttackGraph {
    constructor() {
        this.adjacencyList = new Map();
        this._buildKeyboardGraph();
    }

    _addSubstitution(from, to, cost) {
        if (!this.adjacencyList.has(from)) this.adjacencyList.set(from, []);
        if (!this.adjacencyList.has(to)) this.adjacencyList.set(to, []);
        
        this.adjacencyList.get(from).push({ target: to, cost: cost });
        this.adjacencyList.get(to).push({ target: from, cost: cost });
    }

    _buildKeyboardGraph() {
        // Leet Speak
        this._addSubstitution('a', '@', 1.5);
        this._addSubstitution('a', '4', 1.8);
        this._addSubstitution('s', '$', 1.5);
        this._addSubstitution('s', '5', 1.8);
        this._addSubstitution('o', '0', 1.2);
        this._addSubstitution('i', '1', 1.2);
        this._addSubstitution('i', '!', 1.5);
        this._addSubstitution('e', '3', 1.5);
        this._addSubstitution('t', '7', 1.8);
        
        // Spatial
        this._addSubstitution('q', 'w', 2.0);
        this._addSubstitution('w', 'e', 2.0);
        this._addSubstitution('a', 's', 2.0);
        this._addSubstitution('z', 'x', 2.0);
    }

    evaluateSubstitutionCost(password) {
        let totalPenalty = 0;
        let p = password.toLowerCase();
        
        for (let i = 0; i < p.length; i++) {
            let c = p[i];
            if (this.adjacencyList.has(c)) {
                totalPenalty += 0.5; // low cost means easily traversable by attacker script
            } else {
                totalPenalty += 1.5; // Harder to traverse
            }
        }
        
        return totalPenalty;
    }

    calculateTimes(length, poolSize, graphPenalty) {
        let combinations = Math.pow(poolSize, length);
        
        if (graphPenalty < 2.0 * length) {
            combinations *= 0.001; // Rule based attack cuts space drastically
        }

        // Guesses per second
        const TARGET_ONLINE = 100; // API throttling
        const TARGET_GPU = 1e10;   // 10 Billion (e.g. RTX 4090 hashcat)
        const TARGET_ASIC = 1e14;  // 100 Trillion

        return {
            online: this._formatTime(combinations / TARGET_ONLINE),
            gpu: this._formatTime(combinations / TARGET_GPU),
            asic: this._formatTime(combinations / TARGET_ASIC)
        };
    }

    _formatTime(seconds) {
        if (seconds < 1) return "Instant";
        if (seconds < 60) return `${Math.floor(seconds)}s`;
        if (seconds < 3600) return `${Math.floor(seconds / 60)}m`;
        if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
        if (seconds < 31536000) return `${Math.floor(seconds / 86400)}d`;
        let years = seconds / 31536000;
        if (years > 1e6) return "> 1M yrs";
        return `${Math.floor(years)} yrs`;
    }
}

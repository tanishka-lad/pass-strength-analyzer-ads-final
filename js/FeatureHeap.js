class PasswordFeature {
    constructor(name, scoreImpact, feedback, isNegative) {
        this.name = name;
        this.scoreImpact = scoreImpact;
        this.feedback = feedback;
        this.isNegative = isNegative;
    }
}

class FeatureHeapAnalyzer {
    constructor() {
        this.heap = [];
    }

    // MinHeap logic for identifying weakest features
    _push(feature) {
        this.heap.push(feature);
        this._heapifyUp(this.heap.length - 1);
    }

    _heapifyUp(index) {
        while (index > 0) {
            let parentIndex = Math.floor((index - 1) / 2);
            if (this.heap[parentIndex].scoreImpact <= this.heap[index].scoreImpact) break;
            
            // Swap
            let temp = this.heap[parentIndex];
            this.heap[parentIndex] = this.heap[index];
            this.heap[index] = temp;
            
            index = parentIndex;
        }
    }

    _pop() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();
        
        const top = this.heap[0];
        this.heap[0] = this.heap.pop();
        this._heapifyDown(0);
        return top;
    }

    _heapifyDown(index) {
        let length = this.heap.length;
        while (true) {
            let leftChild = 2 * index + 1;
            let rightChild = 2 * index + 2;
            let smallest = index;

            if (leftChild < length && this.heap[leftChild].scoreImpact < this.heap[smallest].scoreImpact) {
                smallest = leftChild;
            }
            if (rightChild < length && this.heap[rightChild].scoreImpact < this.heap[smallest].scoreImpact) {
                smallest = rightChild;
            }
            if (smallest === index) break;

            // Swap
            let temp = this.heap[index];
            this.heap[index] = this.heap[smallest];
            this.heap[smallest] = temp;
            
            index = smallest;
        }
    }

    clear() {
        this.heap = [];
    }

    evaluateFeatures(password, isDictWord) {
        this.clear();
        let length = password.length;
        let hasUpper = /[A-Z]/.test(password);
        let hasLower = /[a-z]/.test(password);
        let hasNumbers = /\d/.test(password);
        let hasSymbols = /[^A-Za-z0-9]/.test(password);

        let totalScore = 50;

        if (length < 8) {
            this._push(new PasswordFeature("Length", -30, "Increase length to at least 12 characters to defend against brute force.", true));
            totalScore -= 20;
        } else if (length >= 12) {
            this._push(new PasswordFeature("Length", 20, "Excellent length! Long passwords are exponentially harder to crack.", false));
            totalScore += 25;
        } else {
            this._push(new PasswordFeature("Length", 0, "Length is acceptable, but longer is better.", false));
        }

        if (!hasUpper || !hasLower) {
            this._push(new PasswordFeature("Case Mix", -15, "Mix uppercase and lowercase letters to increase variation.", true));
            totalScore -= 10;
        } else {
            this._push(new PasswordFeature("Case Mix", 10, "Great case usage.", false));
            totalScore += 10;
        }

        if (!hasNumbers) {
            this._push(new PasswordFeature("Numbers", -10, "Add numbers to expand the search space.", true));
            totalScore -= 10;
        } else {
            this._push(new PasswordFeature("Numbers", 5, "Contains numbers.", false));
            totalScore += 5;
        }

        if (!hasSymbols) {
            this._push(new PasswordFeature("Symbols", -15, "Add special characters (e.g. !@#$) to defend against standard dictionaries.", true));
            totalScore -= 10;
        } else {
            this._push(new PasswordFeature("Symbols", 15, "Strong symbol usage.", false));
            totalScore += 15;
        }

        if (isDictWord) {
            this._push(new PasswordFeature("Dictionary Word", -40, "Avoid common dictionary words or predictable patterns.", true));
            totalScore -= 30;
        }

        totalScore = Math.max(0, Math.min(100, totalScore));

        return totalScore;
    }

    getTopWeaknesses() {
        let weaknesses = [];
        let tempHeap = [...this.heap]; 
        
        // Pop top 3 weakest (negatives)
        for (let i = 0; i < 3; i++) {
            let item = this._pop();
            if (item && item.isNegative) {
                weaknesses.push(item);
            }
        }
        
        // Restore
        this.heap = tempHeap;
        return weaknesses;
    }

    getStrengths() {
        return this.heap.filter(h => !h.isNegative && h.scoreImpact > 0);
    }
}

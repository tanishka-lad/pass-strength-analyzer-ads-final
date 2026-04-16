class AVLNode {
    constructor(password) {
        this.password = password;
        this.height = 1;
        this.left = null;
        this.right = null;
    }
}

class AVLTree {
    constructor() {
        this.root = null;
    }

    _getHeight(node) {
        if (!node) return 0;
        return node.height;
    }

    _getBalance(node) {
        if (!node) return 0;
        return this._getHeight(node.left) - this._getHeight(node.right);
    }

    _rightRotate(y) {
        let x = y.left;
        let T2 = x.right;

        x.right = y;
        y.left = T2;

        y.height = Math.max(this._getHeight(y.left), this._getHeight(y.right)) + 1;
        x.height = Math.max(this._getHeight(x.left), this._getHeight(x.right)) + 1;

        return x;
    }

    _leftRotate(x) {
        let y = x.right;
        let T2 = y.left;

        y.left = x;
        x.right = T2;

        x.height = Math.max(this._getHeight(x.left), this._getHeight(x.right)) + 1;
        y.height = Math.max(this._getHeight(y.left), this._getHeight(y.right)) + 1;

        return y;
    }

    _insertNode(node, password) {
        if (!node) return new AVLNode(password);

        if (password < node.password)
            node.left = this._insertNode(node.left, password);
        else if (password > node.password)
            node.right = this._insertNode(node.right, password);
        else
            return node;

        node.height = 1 + Math.max(this._getHeight(node.left), this._getHeight(node.right));

        let balance = this._getBalance(node);

        if (balance > 1 && password < node.left.password)
            return this._rightRotate(node);

        if (balance < -1 && password > node.right.password)
            return this._leftRotate(node);

        if (balance > 1 && password > node.left.password) {
            node.left = this._leftRotate(node.left);
            return this._rightRotate(node);
        }

        if (balance < -1 && password < node.right.password) {
            node.right = this._rightRotate(node.right);
            return this._leftRotate(node);
        }

        return node;
    }

    insert(password) {
        this.root = this._insertNode(this.root, password.toLowerCase());
    }

    _searchNode(root, key) {
        if (!root) return false;
        if (root.password === key) return true;
        if (root.password < key) return this._searchNode(root.right, key);
        return this._searchNode(root.left, key);
    }

    isWeakPassword(password) {
        return this._searchNode(this.root, password.toLowerCase());
    }

    containsWeakSubstring(password) {
        let n = password.length;
        let p = password.toLowerCase();
        if (n < 4) return this._searchNode(this.root, p);

        for (let i = 0; i < n; i++) {
            for (let len = 4; len <= n - i; len++) {
                if (this._searchNode(this.root, p.substring(i, i + len))) {
                    return true;
                }
            }
        }
        return false;
    }
}

// Initialize Global Dictionary
const dictionaryTree = new AVLTree();

// Load common passwords
const commonPasswords = [
    "password", "123456", "123456789", "12345", "12345678", "qwerty", "password123",
    "1234567", "111111", "1234567890", "1234567", "admin", "admin123", "welcome",
    "letmein", "qazwsx", "iloveyou", "sunshine", "monkey", "dragon", "starwars",
    "123123", "password1", "football", "baseball", "baseball"
];

commonPasswords.forEach(pw => dictionaryTree.insert(pw));

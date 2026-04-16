class BPTreeNode {
    constructor(isLeaf) {
        this.isLeaf = isLeaf;
        this.keys = [];
        this.children = [];
        this.next = null;
    }
}

class BPlusTree {
    constructor(order = 4) {
        this.order = order;
        this.root = new BPTreeNode(true);
    }

    insert(key) {
        key = key.toLowerCase();
        let splitRes = this.insertRecursive(this.root, key);
        if (splitRes) {
            let newRoot = new BPTreeNode(false);
            newRoot.keys = [splitRes.key];
            newRoot.children = [this.root, splitRes.node];
            this.root = newRoot;
        }
    }
    
    insertRecursive(node, key) {
        if (node.isLeaf) {
            if (!node.keys.includes(key)) {
                node.keys.push(key);
                node.keys.sort((a, b) => a.localeCompare(b));
            }
            if (node.keys.length > this.order - 1) {
                let mid = Math.floor(node.keys.length / 2);
                let sibling = new BPTreeNode(true);
                sibling.keys = node.keys.splice(mid); // splits the array
                // link leaves
                sibling.next = node.next;
                node.next = sibling;
                return { key: sibling.keys[0], node: sibling };
            }
            return null; // no split
        } else {
            let i = 0;
            while (i < node.keys.length && key >= node.keys[i]) {
                i++;
            }
            let splitRes = this.insertRecursive(node.children[i], key);
            if (splitRes) {
                // Incorporate split child into this internal node
                node.keys.splice(i, 0, splitRes.key);
                node.children.splice(i + 1, 0, splitRes.node);
                
                if (node.keys.length > this.order - 1) {
                    // Split internal node
                    let mid = Math.floor(node.keys.length / 2);
                    let sibling = new BPTreeNode(false);
                    // the middle key moves UP, not copied!
                    let upKey = node.keys[mid];
                    sibling.keys = node.keys.splice(mid + 1);
                    sibling.children = node.children.splice(mid + 1);
                    node.keys.pop(); // remove the upKey from node
                    return { key: upKey, node: sibling };
                }
            }
            return null;
        }
    }

    search(key) {
        key = key.toLowerCase();
        return this.searchNode(this.root, key);
    }

    searchNode(node, key) {
        if (!node) return false;
        let i = 0;
        while (i < node.keys.length && key >= node.keys[i]) {
            if (key === node.keys[i]) return true;
            i++;
        }
        if (node.isLeaf) return false;
        return this.searchNode(node.children[i], key);
    }
}

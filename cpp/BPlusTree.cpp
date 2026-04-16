#include <iostream>
#include <string>
#include <vector>
#include <algorithm>

using namespace std;

// B+ Tree Node
class BPTreeNode {
public:
    bool isLeaf;
    vector<string> keys;
    vector<BPTreeNode*> children;
    BPTreeNode* next;

    BPTreeNode(bool leaf) {
        isLeaf = leaf;
        next = nullptr;
    }
};

// B+ Tree Implementation
class BPlusTree {
private:
    int order;
    BPTreeNode* root;

    struct SplitResult {
        string key;
        BPTreeNode* node;
    };

    SplitResult* insertRecursive(BPTreeNode* node, string key) {
        // If it's a leaf node, we find the correct position and insert
        if (node->isLeaf) {
            // Only add if it doesn't already exist
            if (find(node->keys.begin(), node->keys.end(), key) == node->keys.end()) {
                node->keys.push_back(key);
                sort(node->keys.begin(), node->keys.end());
            }

            // Check if node has overflown
            if (node->keys.size() > order - 1) {
                int mid = node->keys.size() / 2;
                BPTreeNode* sibling = new BPTreeNode(true);

                sibling->keys.assign(node->keys.begin() + mid, node->keys.end());
                node->keys.erase(node->keys.begin() + mid, node->keys.end());
                
                // Link leaves
                sibling->next = node->next;
                node->next = sibling;
                
                SplitResult* res = new SplitResult();
                res->key = sibling->keys[0]; // For leaf, copy up the first key to parent
                res->node = sibling;
                return res;
            }
            return nullptr;
        } else {
            // Find child to traverse into
            int i = 0;
            while (i < node->keys.size() && key >= node->keys[i]) {
                i++;
            }
            SplitResult* splitRes = insertRecursive(node->children[i], key);
            
            // If child got split, process its returned key and new node
            if (splitRes != nullptr) {
                node->keys.insert(node->keys.begin() + i, splitRes->key);
                node->children.insert(node->children.begin() + i + 1, splitRes->node);
                delete splitRes;

                // Check if internal node has overflown
                if (node->keys.size() > order - 1) {
                    int mid = node->keys.size() / 2;
                    BPTreeNode* sibling = new BPTreeNode(false);
                    
                    // The middle key moves UP, not copied!
                    string upKey = node->keys[mid];
                    sibling->keys.assign(node->keys.begin() + mid + 1, node->keys.end());
                    sibling->children.assign(node->children.begin() + mid + 1, node->children.end());
                    
                    node->keys.erase(node->keys.begin() + mid, node->keys.end());
                    node->children.erase(node->children.begin() + mid + 1, node->children.end());
                    
                    SplitResult* res = new SplitResult();
                    res->key = upKey;
                    res->node = sibling;
                    return res;
                }
            }
            return nullptr;
        }
    }

    bool searchNode(BPTreeNode* node, string key) {
        if (node == nullptr) return false;
        
        int i = 0;
        while (i < node->keys.size() && key >= node->keys[i]) {
            if (key == node->keys[i]) return true;
            i++;
        }
        
        if (node->isLeaf) return false;
        
        return searchNode(node->children[i], key);
    }

public:
    BPlusTree(int order = 4) {
        // Order defines maximum number of children (M).
        // Max keys per node = M - 1.
        this->order = order;
        this->root = new BPTreeNode(true);
    }

    void insert(string key) {
        transform(key.begin(), key.end(), key.begin(), ::tolower);
        SplitResult* splitRes = insertRecursive(root, key);
        
        // Root got split, need a new root
        if (splitRes != nullptr) {
            BPTreeNode* newRoot = new BPTreeNode(false);
            newRoot->keys.push_back(splitRes->key);
            newRoot->children.push_back(root);
            newRoot->children.push_back(splitRes->node);
            root = newRoot;
            delete splitRes;
        }
    }

    bool search(string key) {
        transform(key.begin(), key.end(), key.begin(), ::tolower);
        return searchNode(root, key);
    }
};

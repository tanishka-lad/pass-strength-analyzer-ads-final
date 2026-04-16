#include <iostream>
#include <string>
#include <algorithm>

using namespace std;

// AVL Tree Node for storing common weak passwords
struct AVLNode {
    string password;
    int height;
    AVLNode* left;
    AVLNode* right;

    AVLNode(string pw) : password(pw), height(1), left(nullptr), right(nullptr) {}
};

class AVLTree {
private:
    AVLNode* root;

    int getHeight(AVLNode* N) {
        if (N == nullptr) return 0;
        return N->height;
    }

    int getBalance(AVLNode* N) {
        if (N == nullptr) return 0;
        return getHeight(N->left) - getHeight(N->right);
    }

    AVLNode* rightRotate(AVLNode* y) {
        AVLNode* x = y->left;
        AVLNode* T2 = x->right;

        // Perform rotation
        x->right = y;
        y->left = T2;

        // Update heights
        y->height = max(getHeight(y->left), getHeight(y->right)) + 1;
        x->height = max(getHeight(x->left), getHeight(x->right)) + 1;

        return x;
    }

    AVLNode* leftRotate(AVLNode* x) {
        AVLNode* y = x->right;
        AVLNode* T2 = y->left;

        // Perform rotation
        y->left = x;
        x->right = T2;

        // Update heights
        x->height = max(getHeight(x->left), getHeight(x->right)) + 1;
        y->height = max(getHeight(y->left), getHeight(y->right)) + 1;

        return y;
    }

    AVLNode* insertNode(AVLNode* node, string password) {
        if (node == nullptr) return new AVLNode(password);

        if (password < node->password)
            node->left = insertNode(node->left, password);
        else if (password > node->password)
            node->right = insertNode(node->right, password);
        else
            return node;

        node->height = 1 + max(getHeight(node->left), getHeight(node->right));

        int balance = getBalance(node);

        // Left Left Case
        if (balance > 1 && password < node->left->password)
            return rightRotate(node);

        // Right Right Case
        if (balance < -1 && password > node->right->password)
            return leftRotate(node);

        // Left Right Case
        if (balance > 1 && password > node->left->password) {
            node->left = leftRotate(node->left);
            return rightRotate(node);
        }

        // Right Left Case
        if (balance < -1 && password < node->right->password) {
            node->right = rightRotate(node->right);
            return leftRotate(node);
        }

        return node;
    }

    bool searchNode(AVLNode* root, string key) {
        if (root == nullptr) return false;
        if (root->password == key) return true;
        if (root->password < key) return searchNode(root->right, key);
        return searchNode(root->left, key);
    }

public:
    AVLTree() : root(nullptr) {}

    void insert(string password) {
        // Convert to lowercase to ensure uniformity
        transform(password.begin(), password.end(), password.begin(), ::tolower);
        root = insertNode(root, password);
    }

    bool isWeakPassword(string password) {
        transform(password.begin(), password.end(), password.begin(), ::tolower);
        return searchNode(root, password);
    }

    bool containsWeakSubstring(string password) {
        // Simple O(N^2 * log K) approach to check if any substring > length 4 is inside AVL
        transform(password.begin(), password.end(), password.begin(), ::tolower);
        int n = password.length();
        if (n < 4) return searchNode(root, password);

        for (int i = 0; i < n; i++) {
            for (int len = 4; len <= n - i; len++) {
                if (searchNode(root, password.substr(i, len))) {
                    return true;
                }
            }
        }
        return false;
    }
};

// Example Usage Context
// AVLTree dictionary;
// dictionary.insert("password123");
// dictionary.insert("admin");
// dictionary.isWeakPassword("admin");

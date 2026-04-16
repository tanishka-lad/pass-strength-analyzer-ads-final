#include <iostream>
#include <string>
#include <vector>
#include <queue>

using namespace std;

// Structure to define a password feature
struct PasswordFeature {
    string name;
    int scoreImpact;      // Impact score (-100 to +100)
    string feedback;      // Actionable feedback message

    PasswordFeature(string n, int score, string feed) : name(n), scoreImpact(score), feedback(feed) {}
};

// Comparator for Max Heap (Strongest features at top)
struct MaxScoreComp {
    bool operator()(const PasswordFeature& a, const PasswordFeature& b) const {
        return a.scoreImpact < b.scoreImpact;
    }
};

// Comparator for Min Heap (Weakest features at top)
struct MinScoreComp {
    bool operator()(const PasswordFeature& a, const PasswordFeature& b) const {
        return a.scoreImpact > b.scoreImpact;
    }
};

class FeatureHeapAnalyzer {
private:
    priority_queue<PasswordFeature, vector<PasswordFeature>, MaxScoreComp> maxHeap;
    priority_queue<PasswordFeature, vector<PasswordFeature>, MinScoreComp> minHeap;

public:
    void addFeature(string name, int score, string feedback) {
        PasswordFeature feature(name, score, feedback);
        maxHeap.push(feature);
        minHeap.push(feature);
    }

    void evaluateFeatures(int length, bool hasUpper, bool hasLower, bool hasNumbers, bool hasSymbols, bool isDictWord) {
        // Add dynamic feature evaluations
        if (length < 8) {
            addFeature("Length", -30, "Increase length to at least 12 characters to defend against brute force.");
        } else if (length >= 12) {
            addFeature("Length", +20, "Excellent length! Long passwords are exponentially harder to crack.");
        } else {
            addFeature("Length", 0, "Length is acceptable, but longer is better.");
        }

        if (!hasUpper || !hasLower) {
            addFeature("Case Mix", -15, "Mix uppercase and lowercase letters to increase variation.");
        } else {
            addFeature("Case Mix", +10, "Great case usage.");
        }

        if (!hasNumbers) {
            addFeature("Numbers", -10, "Add numbers to expand the search space.");
        } else {
            addFeature("Numbers", +5, "Contains numbers.");
        }

        if (!hasSymbols) {
            addFeature("Symbols", -15, "Add special characters (e.g. !@#$) to defend against standard dictionaries.");
        } else {
            addFeature("Symbols", +15, "Strong symbol usage.");
        }

        if (isDictWord) {
            addFeature("Dictionary Word", -40, "Avoid common dictionary words or predictable patterns.");
        }
    }

    vector<string> getTopWeaknesses(int n) {
        vector<string> weaknesses;
        priority_queue<PasswordFeature, vector<PasswordFeature>, MinScoreComp> temp = minHeap;
        while(n-- > 0 && !temp.empty()) {
            if (temp.top().scoreImpact <= 0) {
                weaknesses.push_back(temp.top().feedback);
            }
            temp.pop();
        }
        return weaknesses;
    }

    int calculateTotalEntropyScore() {
        int score = 50; // Base baseline
        priority_queue<PasswordFeature, vector<PasswordFeature>, MaxScoreComp> temp = maxHeap;
        while (!temp.empty()) {
            score += temp.top().scoreImpact;
            temp.pop();
        }
        // Bound score between 0 and 100
        if (score < 0) return 0;
        if (score > 100) return 100;
        return score;
    }
};

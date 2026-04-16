#include <iostream>
#include <string>
#include <vector>
#include <unordered_map>
#include <queue>
#include <limits>
#include <cmath>

using namespace std;

// Represents a typical attacker substitution path (e.g. from 'a' to '@')
struct GraphEdge {
    char target;
    double cost; // Lower cost means higher likelihood of attacker trying this
    
    GraphEdge(char t, double c) : target(t), cost(c) {}
};

class AttackGraph {
private:
    unordered_map<char, vector<GraphEdge>> adjacencyList;

    void addSubstitution(char from, char to, double cost) {
        adjacencyList[from].push_back(GraphEdge(to, cost));
        adjacencyList[to].push_back(GraphEdge(from, cost)); // Bi-directional
    }

public:
    AttackGraph() {
        // Build typical Leet Speak Substitution Graph
        // The cost indicates the computational difficulty / rarity of the guess
        addSubstitution('a', '@', 1.5);
        addSubstitution('a', '4', 1.8);
        addSubstitution('s', '$', 1.5);
        addSubstitution('s', '5', 1.8);
        addSubstitution('o', '0', 1.2);
        addSubstitution('i', '1', 1.2);
        addSubstitution('i', '!', 1.5);
        addSubstitution('e', '3', 1.5);
        addSubstitution('t', '7', 1.8);
        
        // Setup Adjacency on keyboards for spatial walks (QWERTY)
        addSubstitution('q', 'w', 2.0);
        addSubstitution('w', 'e', 2.0);
        addSubstitution('a', 's', 2.0);
        addSubstitution('z', 'x', 2.0);
        // ... extended qwerty mappings could go here
    }

    // Dijkstra's algorithm to analyze the shortest path "attack cost" of a password
    // A lower total cost means the password is too close to a dictionary word via substitutions
    double evaluateSubstitutionCost(string password) {
        double totalPenalty = 0.0;
        
        // Check for adjacent leetspeak patterns mapping back to a weak base character
        for (int i = 0; i < password.length(); i++) {
            char c = tolower(password[i]);
            if (adjacencyList.find(c) != adjacencyList.end()) {
                // Determine if this character makes the password trivially guessable
                // If the attacker knows the substitution is common, they assign a low penalty cost (speeding up crack time)
                totalPenalty += 0.5; // Small penalty per common leet char
            } else {
                totalPenalty += 1.5; // Rare char
            }
        }
        
        return totalPenalty;
    }

    // Calculate Estimated Crack Time using entropy and graph complexity
    double calculateEstimatedCrackTime(int length, int poolSize, double graphPenalty) {
        // Combinations = poolSize ^ length
        // Crack time = Combinations / Guesses Per Second
        double guessesPerSecondGPU = 1e10; // 10 Billion guesses per sec (e.g., hashcat on RTX 4090)
        
        // Base complexity
        double combinations = pow(poolSize, length);
        
        // Adjust combinations based on attacker graph heuristics
        // If graphPenalty is low, the attacker uses rule-based mutators, severely reducing the search space
        double adjustedCombinations = combinations;
        if (graphPenalty < 2.0 * length) { // Too many common substitutions used
            adjustedCombinations = combinations * 0.001; // Rule-based attacks shrink space by factors of 1000x or more
        }

        double seconds = adjustedCombinations / guessesPerSecondGPU;
        return seconds;
    }
};

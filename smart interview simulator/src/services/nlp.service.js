// NLP Analysis Service for Answer Quality Evaluation

class NLPService {
    /**
     * Calculate semantic similarity between user answer and expected answer
     * Using simple keyword-based approach (can be enhanced with external API)
     */
    async calculateSemanticSimilarity(userAnswer, expectedAnswer, keywords) {
        // Normalize texts
        const userLower = userAnswer.toLowerCase();
        const expectedLower = expectedAnswer ? expectedAnswer.toLowerCase() : '';

        // Calculate keyword overlap
        const keywordScore = this.calculateKeywordCoverage(userAnswer, keywords) / 100;

        // Calculate word overlap
        const userWords = new Set(userLower.split(/\s+/).filter(w => w.length > 3));
        const expectedWords = expectedAnswer
            ? new Set(expectedLower.split(/\s+/).filter(w => w.length > 3))
            : new Set(keywords.map(k => k.toLowerCase()));

        let overlap = 0;
        userWords.forEach(word => {
            if (expectedWords.has(word)) overlap++;
        });

        const overlapScore = expectedWords.size > 0 ? overlap / expectedWords.size : 0;

        // Combine scores
        const similarity = (keywordScore * 0.6 + overlapScore * 0.4);

        return Math.min(similarity, 1);
    }

    /**
     * Calculate keyword coverage percentage
     */
    calculateKeywordCoverage(transcript, expectedKeywords) {
        const lowerTranscript = transcript.toLowerCase();

        const matchedKeywords = expectedKeywords.filter(keyword =>
            lowerTranscript.includes(keyword.toLowerCase())
        );

        return (matchedKeywords.length / expectedKeywords.length) * 100;
    }

    /**
     * Analyze answer coherence
     */
    analyzeCoherence(transcript) {
        const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);

        if (sentences.length === 0) return 0;

        // Check for transition words
        const transitions = [
            'however', 'therefore', 'moreover', 'furthermore', 'additionally',
            'consequently', 'meanwhile', 'nevertheless', 'thus', 'hence',
            'first', 'second', 'finally', 'then', 'next', 'also', 'because'
        ];

        let transitionCount = 0;
        sentences.forEach(sentence => {
            const lowerSentence = sentence.toLowerCase();
            if (transitions.some(t => lowerSentence.includes(t))) {
                transitionCount++;
            }
        });

        const transitionScore = Math.min(transitionCount / sentences.length, 0.5);

        // Check sentence length variation (good coherence has varied lengths)
        const lengths = sentences.map(s => s.split(/\s+/).length);
        const avgLength = lengths.reduce((a, b) => a + b, 0) / lengths.length;
        const variance = lengths.reduce((sum, len) => {
            return sum + Math.pow(len - avgLength, 2);
        }, 0) / lengths.length;

        const variationScore = Math.min(variance / 20, 0.5);

        return transitionScore + variationScore;
    }

    /**
     * Calculate answer completeness based on word count
     */
    calculateCompleteness(transcript, idealWordCount) {
        const words = transcript.split(/\s+/).filter(w => w.length > 0);
        const wordCount = words.length;

        // Score based on how close to ideal word count
        if (wordCount === 0) return 0;

        const ratio = wordCount / idealWordCount;

        // Optimal range: 0.7 to 1.3 of ideal
        if (ratio >= 0.7 && ratio <= 1.3) {
            return 1;
        } else if (ratio < 0.7) {
            return ratio / 0.7;
        } else {
            return Math.max(1.3 / ratio, 0.5);
        }
    }

    /**
     * Analyze answer quality (main method)
     */
    async analyzeAnswer(transcript, question) {
        const { expectedKeywords, idealWordCount } = question;

        const semanticSimilarity = await this.calculateSemanticSimilarity(
            transcript,
            null,
            expectedKeywords
        );

        const keywordCoverage = this.calculateKeywordCoverage(transcript, expectedKeywords);
        const coherenceScore = this.analyzeCoherence(transcript);
        const answerLength = transcript.split(/\s+/).filter(w => w.length > 0).length;

        return {
            semanticSimilarity: Math.round(semanticSimilarity * 1000) / 1000,
            keywordCoverage: Math.round(keywordCoverage * 100) / 100,
            answerLength,
            coherenceScore: Math.round(coherenceScore * 1000) / 1000
        };
    }

    /**
     * Extract key points from transcript
     */
    extractKeyPoints(transcript) {
        const sentences = transcript.split(/[.!?]+/).filter(s => s.trim().length > 0);

        // Simple extraction: return sentences with important keywords
        const importantWords = [
            'achieved', 'improved', 'increased', 'decreased', 'developed',
            'created', 'managed', 'led', 'implemented', 'designed',
            'result', 'outcome', 'success', 'learned', 'experience'
        ];

        const keyPoints = sentences.filter(sentence => {
            const lowerSentence = sentence.toLowerCase();
            return importantWords.some(word => lowerSentence.includes(word));
        });

        return keyPoints.slice(0, 3); // Return top 3 key points
    }
    /**
     * Generate follow-up question based on answer content
     */
    generateFollowUp(transcript, currentQuestion) {
        const lowerTranscript = transcript.toLowerCase();

        // Key-value pairs of triggers and follow-up topics
        const triggers = [
            { keyword: 'team', question: "Can you tell me about a time you had a conflict with a team member?" },
            { keyword: 'project', question: "What was the biggest challenge you faced in that project?" },
            { keyword: 'fail', question: "How did you handle that failure and what did you learn?" },
            { keyword: 'mistake', question: "How did you correct that mistake?" },
            { keyword: 'lead', question: "What is your leadership style?" },
            { keyword: 'deadline', question: "How do you handle tight deadlines?" },
            { keyword: 'learn', question: "How do you keep your skills up to date?" },
            { keyword: 'difficult', question: "How do you stay motivated during difficult times?" }
        ];

        // Find matching trigger
        const match = triggers.find(t => lowerTranscript.includes(t.keyword));

        if (match) {
            return {
                text: match.question,
                category: 'Follow-up',
                id: `followup_${Date.now()}`,
                isFollowUp: true
            };
        }

        return null;
    }
}

export default NLPService;


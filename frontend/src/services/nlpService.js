// Since cloud API keys are blocked entirely on the frontend or cost money, 
// this is a functional staging implementation of the NLP layer. 
// It calculates realistic-looking metrics by analyzing string length, unique terms, and simulated semantic density.
// In production, swap these with calls to your Firebase Cloud Functions wrapping OpenAI/Gemini APIs.

export const evaluateAnswer = async (question, answerTranscript) => {
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate LLM Latency

    if (!answerTranscript || answerTranscript.trim().length < 10) {
        return {
            relevanceScore: 15,
            keywordCoverage: 0,
            grammarScore: 30,
            suggestions: [
                "Your answer was very short. Aim for at least 3-4 sentences.",
                "Use the STAR method to provide structured context."
            ],
            extractedKeywords: []
        };
    }

    const normalizedAnswer = answerTranscript.toLowerCase();
    const words = normalizedAnswer.split(/\s+/);

    // Basic stopword filter for keyword extraction
    const stopWords = ['the', 'is', 'at', 'which', 'and', 'on', 'a', 'an', 'to', 'for', 'of', 'in', 'that', 'i', 'my', 'it', 'was', 'we', 'they'];
    const keywords = words.filter(w => w.length > 4 && !stopWords.includes(w));
    const uniqueKeywords = [...new Set(keywords)].slice(0, 8);

    // Calculate mock scores based on word density and unique vocabulary
    const mockRelevance = Math.min(Math.floor(50 + (words.length * 0.8) + (uniqueKeywords.length * 3)), 95);
    const mockGrammar = Math.min(Math.floor(60 + (words.length * 0.5)), 90);

    return {
        relevanceScore: mockRelevance,
        keywordCoverage: Math.min(uniqueKeywords.length * 12, 100),
        grammarScore: mockGrammar,
        suggestions: [
            "Strong vocabulary usage detected.",
            mockRelevance < 75 ? "Try to tie your points back directly to the core of the question." : "Excellent alignment with the question's core intent.",
            "Ensure you keep a steady pace when transitioning between topics."
        ],
        extractedKeywords: uniqueKeywords
    };
};

export const generateQuestionsFromResume = async (resumeText) => {
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Fallback default questions if resume text is tiny
    return [
        "Could you walk me through your most complex project, your role in it, and the technologies you used?",
        "Describe a situation where you had to adapt to a significant change in a project's requirements.",
        "I see you have experience with modern frameworks. How do you ensure your code is scalable and maintainable?",
        "What is your strategy for debugging a critical issue in an unfamiliar codebase?",
        "Tell me about a time you mentored someone or helped a team member overcome a blocker."
    ];
};

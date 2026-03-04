// Scoring Engine - Core logic for calculating interview scores

/**
 * Calculate Face Confidence Score (0-25 points)
 * Based on eye contact, head stability, and emotional expression
 */
export function calculateFaceScore(responses) {
    if (!responses || responses.length === 0) return 0;

    let totalEyeContact = 0;
    let totalHeadStability = 0;
    let totalEmotionScore = 0;

    responses.forEach(response => {
        const { faceMetrics } = response;
        if (!faceMetrics) return;

        // Eye Contact Score (0-1) - 80% is ideal
        const eyeContactScore = Math.min(faceMetrics.eyeContactPercentage / 80, 1);

        // Head Stability Score (0-1) - lower movement is better
        const headStabilityScore = 1 - Math.min(faceMetrics.headStability / 0.5, 1);

        // Emotion Score (0-1) - weighted combination
        const emotionScore = (
            (faceMetrics.emotionDistribution.neutral || 0) * 0.4 +
            (faceMetrics.emotionDistribution.happy || 0) * 0.3 +
            (faceMetrics.emotionDistribution.confident || 0) * 0.3
        );

        totalEyeContact += eyeContactScore;
        totalHeadStability += headStabilityScore;
        totalEmotionScore += emotionScore;
    });

    const avgEyeContact = totalEyeContact / responses.length;
    const avgHeadStability = totalHeadStability / responses.length;
    const avgEmotion = totalEmotionScore / responses.length;

    // Weighted combination
    const faceScore = (
        avgEyeContact * 0.4 +
        avgHeadStability * 0.3 +
        avgEmotion * 0.3
    ) * 25;

    return Math.round(faceScore * 100) / 100;
}

/**
 * Calculate Voice Clarity Score (0-25 points)
 * Based on speaking rate, pauses, filler words, and pitch variation
 */
export function calculateVoiceScore(responses) {
    if (!responses || responses.length === 0) return 0;

    let totalSpeakingRateScore = 0;
    let totalPauseScore = 0;
    let totalFillerScore = 0;
    let totalPitchScore = 0;

    responses.forEach(response => {
        const { voiceMetrics } = response;
        if (!voiceMetrics) return;

        // Speaking Rate Score (0-1) - Ideal: 120-150 WPM
        const idealRate = 135;
        const speakingRateScore = 1 - Math.abs(voiceMetrics.speakingRate - idealRate) / idealRate;

        // Pause Score (0-1) - Penalty for excessive pauses (>20% of total time)
        const pauseRatio = voiceMetrics.pauseDuration / response.duration;
        const pauseScore = 1 - Math.max((pauseRatio - 0.15) / 0.3, 0);

        // Filler Score (0-1) - Penalty for filler words
        const fillerScore = 1 - Math.min(voiceMetrics.fillerWordCount / 10, 1);

        // Pitch Variation Score (0-1) - Moderate variation is good
        const pitchScore = 1 - Math.abs(voiceMetrics.pitchVariation - 0.3) / 0.3;

        totalSpeakingRateScore += Math.max(speakingRateScore, 0);
        totalPauseScore += Math.max(pauseScore, 0);
        totalFillerScore += Math.max(fillerScore, 0);
        totalPitchScore += Math.max(pitchScore, 0);
    });

    const avgSpeakingRate = totalSpeakingRateScore / responses.length;
    const avgPause = totalPauseScore / responses.length;
    const avgFiller = totalFillerScore / responses.length;
    const avgPitch = totalPitchScore / responses.length;

    // Weighted combination
    const voiceScore = (
        avgSpeakingRate * 0.35 +
        avgPause * 0.25 +
        avgFiller * 0.25 +
        avgPitch * 0.15
    ) * 25;

    return Math.round(voiceScore * 100) / 100;
}

/**
 * Calculate Answer Quality Score (0-40 points)
 * Based on semantic similarity, keyword coverage, completeness, and coherence
 */
export function calculateAnswerScore(responses) {
    if (!responses || responses.length === 0) return 0;

    let totalSemanticScore = 0;
    let totalKeywordScore = 0;
    let totalCompletenessScore = 0;
    let totalCoherenceScore = 0;

    responses.forEach(response => {
        const { answerMetrics } = response;
        if (!answerMetrics) return;

        totalSemanticScore += answerMetrics.semanticSimilarity || 0;
        totalKeywordScore += answerMetrics.keywordCoverage / 100 || 0;

        // Completeness Score - ideal word count varies by question
        const idealWordCount = 100;
        const completenessScore = Math.min(answerMetrics.answerLength / idealWordCount, 1);
        totalCompletenessScore += completenessScore;

        totalCoherenceScore += answerMetrics.coherenceScore || 0;
    });

    const avgSemantic = totalSemanticScore / responses.length;
    const avgKeyword = totalKeywordScore / responses.length;
    const avgCompleteness = totalCompletenessScore / responses.length;
    const avgCoherence = totalCoherenceScore / responses.length;

    // Weighted combination
    const answerScore = (
        avgSemantic * 0.4 +
        avgKeyword * 0.3 +
        avgCompleteness * 0.15 +
        avgCoherence * 0.15
    ) * 40;

    return Math.round(answerScore * 100) / 100;
}

/**
 * Calculate Body Language Score (0-10 points)
 * Based on movement and posture stability
 */
export function calculateBodyLanguageScore(responses) {
    if (!responses || responses.length === 0) return 0;

    let totalMovementScore = 0;
    let totalPostureScore = 0;

    responses.forEach(response => {
        const { faceMetrics } = response;
        if (!faceMetrics) return;

        // Movement Score (0-1) - Penalty for excessive movement
        const movementScore = 1 - Math.min(faceMetrics.headStability / 0.7, 1);

        // Posture Score - based on head stability
        const postureScore = 1 - Math.min(faceMetrics.headStability / 0.5, 1);

        totalMovementScore += Math.max(movementScore, 0);
        totalPostureScore += Math.max(postureScore, 0);
    });

    const avgMovement = totalMovementScore / responses.length;
    const avgPosture = totalPostureScore / responses.length;

    // Weighted combination
    const bodyScore = (
        avgMovement * 0.5 +
        avgPosture * 0.5
    ) * 10;

    return Math.round(bodyScore * 100) / 100;
}

/**
 * Calculate total score and breakdown
 */
export function calculateTotalScore(responses) {
    const faceConfidence = calculateFaceScore(responses);
    const voiceClarity = calculateVoiceScore(responses);
    const answerQuality = calculateAnswerScore(responses);
    const bodyLanguage = calculateBodyLanguageScore(responses);

    const totalScore = faceConfidence + voiceClarity + answerQuality + bodyLanguage;

    return {
        faceConfidence,
        voiceClarity,
        answerQuality,
        bodyLanguage,
        totalScore: Math.round(totalScore * 100) / 100,
        breakdown: {
            eyeContact: Math.round(faceConfidence * 0.4 * 100) / 100,
            emotionalStability: Math.round(faceConfidence * 0.3 * 100) / 100,
            speechClarity: Math.round(voiceClarity * 100) / 100,
            relevance: Math.round(answerQuality * 0.7 * 100) / 100,
            confidence: Math.round((faceConfidence + voiceClarity) * 0.3 * 100) / 100
        }
    };
}

/**
 * Get grade based on total score
 */
export function getGrade(totalScore) {
    if (totalScore >= 90) return { grade: 'A+', label: 'Excellent - Interview Ready' };
    if (totalScore >= 80) return { grade: 'A', label: 'Very Good - Minor improvements' };
    if (totalScore >= 75) return { grade: 'B+', label: 'Good - Practice recommended' };
    if (totalScore >= 60) return { grade: 'B', label: 'Fair - More practice needed' };
    return { grade: 'C', label: 'Needs Improvement - Significant practice required' };
}

/**
 * Generate detailed feedback based on scores
 */
export function generateFeedback(scores, responses) {
    const strengths = [];
    const improvements = [];
    const recommendations = [];

    // Face Confidence Analysis
    if (scores.faceConfidence >= 20) {
        strengths.push('Excellent eye contact and facial expressions');
    } else if (scores.faceConfidence >= 15) {
        strengths.push('Good facial engagement');
        improvements.push('Maintain more consistent eye contact');
    } else {
        improvements.push('Improve eye contact - aim for 70-80% of the time');
        recommendations.push('Practice looking directly at the camera while speaking');
    }

    // Voice Clarity Analysis
    if (scores.voiceClarity >= 20) {
        strengths.push('Clear and well-paced speech delivery');
    } else if (scores.voiceClarity >= 15) {
        improvements.push('Reduce filler words (um, uh, like)');
        recommendations.push('Practice speaking with deliberate pauses instead of fillers');
    } else {
        improvements.push('Work on speech clarity and pacing');
        recommendations.push('Record yourself speaking and identify areas for improvement');
    }

    // Answer Quality Analysis
    if (scores.answerQuality >= 32) {
        strengths.push('Highly relevant and well-structured answers');
    } else if (scores.answerQuality >= 24) {
        improvements.push('Include more specific examples and details');
        recommendations.push('Use the STAR method (Situation, Task, Action, Result) for behavioral questions');
    } else {
        improvements.push('Provide more comprehensive and relevant answers');
        recommendations.push('Research common interview questions and prepare structured responses');
    }

    // Body Language Analysis
    if (scores.bodyLanguage >= 8) {
        strengths.push('Confident and stable body language');
    } else {
        improvements.push('Minimize excessive movements and maintain good posture');
        recommendations.push('Practice sitting still with good posture during mock interviews');
    }

    // Overall recommendations
    if (scores.totalScore < 75) {
        recommendations.push('Take multiple practice interviews to build confidence');
        recommendations.push('Review your recordings to identify specific areas for improvement');
    }

    const detailedAnalysis = `
Your overall performance score is ${scores.totalScore}/100 (${getGrade(scores.totalScore).grade}).

Face Confidence: ${scores.faceConfidence}/25 - ${scores.faceConfidence >= 20 ? 'Excellent' : scores.faceConfidence >= 15 ? 'Good' : 'Needs improvement'}
Voice Clarity: ${scores.voiceClarity}/25 - ${scores.voiceClarity >= 20 ? 'Excellent' : scores.voiceClarity >= 15 ? 'Good' : 'Needs improvement'}
Answer Quality: ${scores.answerQuality}/40 - ${scores.answerQuality >= 32 ? 'Excellent' : scores.answerQuality >= 24 ? 'Good' : 'Needs improvement'}
Body Language: ${scores.bodyLanguage}/10 - ${scores.bodyLanguage >= 8 ? 'Excellent' : 'Needs improvement'}

${strengths.length > 0 ? 'Your strengths include ' + strengths.join(', ').toLowerCase() + '.' : ''}
${improvements.length > 0 ? 'Focus on improving: ' + improvements.join('; ').toLowerCase() + '.' : ''}
  `.trim();

    return {
        strengths,
        improvements,
        recommendations,
        detailedAnalysis
    };
}

import React from 'react';
import { Radar, Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale
} from 'chart.js';
import { getGrade } from '../../utils/scoringEngine';
import { CHART_COLORS } from '../../utils/constants';
import './Results.css';

ChartJS.register(
    RadialLinearScale,
    PointElement,
    LineElement,
    Filler,
    Tooltip,
    Legend,
    CategoryScale,
    LinearScale
);

const ResultsDashboard = ({ scores, feedback, responses, onNewInterview, onViewHistory }) => {
    const { grade, label } = getGrade(scores.totalScore);

    // Radar chart data
    const radarData = {
        labels: ['Face Confidence', 'Voice Clarity', 'Answer Quality', 'Body Language'],
        datasets: [
            {
                label: 'Your Score',
                data: [
                    (scores.faceConfidence / 25) * 100,
                    (scores.voiceClarity / 25) * 100,
                    (scores.answerQuality / 40) * 100,
                    (scores.bodyLanguage / 10) * 100
                ],
                backgroundColor: 'rgba(102, 126, 234, 0.2)',
                borderColor: CHART_COLORS.primary,
                borderWidth: 2,
                pointBackgroundColor: CHART_COLORS.primary,
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: CHART_COLORS.primary
            }
        ]
    };

    const radarOptions = {
        scales: {
            r: {
                beginAtZero: true,
                max: 100,
                ticks: {
                    stepSize: 20
                }
            }
        },
        plugins: {
            legend: {
                display: false
            }
        }
    };

    // Line chart for performance across questions
    const lineData = {
        labels: responses.map((_, idx) => `Q${idx + 1}`),
        datasets: [
            {
                label: 'Eye Contact %',
                data: responses.map(r => r.faceMetrics?.eyeContactPercentage || 0),
                borderColor: CHART_COLORS.success,
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                tension: 0.4
            },
            {
                label: 'Speaking Rate',
                data: responses.map(r => r.voiceMetrics?.speakingRate || 0),
                borderColor: CHART_COLORS.info,
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                tension: 0.4
            }
        ]
    };

    const lineOptions = {
        responsive: true,
        plugins: {
            legend: {
                position: 'top'
            },
            title: {
                display: true,
                text: 'Performance Across Questions'
            }
        },
        scales: {
            y: {
                beginAtZero: true
            }
        }
    };

    const getScoreColor = (score, max) => {
        const percentage = (score / max) * 100;
        if (percentage >= 80) return CHART_COLORS.success;
        if (percentage >= 60) return CHART_COLORS.warning;
        return CHART_COLORS.danger;
    };

    return (
        <div className="results-container">
            <div className="results-header">
                <h1>Interview Complete!</h1>
                <p>Here's your detailed performance analysis</p>
            </div>

            <div className="overall-score-card">
                <div className="score-circle">
                    <svg viewBox="0 0 200 200">
                        <circle
                            cx="100"
                            cy="100"
                            r="90"
                            fill="none"
                            stroke="#e5e7eb"
                            strokeWidth="12"
                        />
                        <circle
                            cx="100"
                            cy="100"
                            r="90"
                            fill="none"
                            stroke={getScoreColor(scores.totalScore, 100)}
                            strokeWidth="12"
                            strokeDasharray={`${(scores.totalScore / 100) * 565} 565`}
                            strokeLinecap="round"
                            transform="rotate(-90 100 100)"
                        />
                    </svg>
                    <div className="score-content">
                        <div className="score-value">{Math.round(scores.totalScore)}</div>
                        <div className="score-max">/100</div>
                    </div>
                </div>
                <div className="grade-info">
                    <div className="grade">{grade}</div>
                    <div className="grade-label">{label}</div>
                </div>
            </div>

            <div className="score-breakdown">
                <div className="score-item">
                    <div className="score-item-header">
                        <span>Face Confidence</span>
                        <span className="score-value-small">{scores.faceConfidence}/25</span>
                    </div>
                    <div className="score-bar">
                        <div
                            className="score-bar-fill"
                            style={{
                                width: `${(scores.faceConfidence / 25) * 100}%`,
                                backgroundColor: getScoreColor(scores.faceConfidence, 25)
                            }}
                        />
                    </div>
                </div>

                <div className="score-item">
                    <div className="score-item-header">
                        <span>Voice Clarity</span>
                        <span className="score-value-small">{scores.voiceClarity}/25</span>
                    </div>
                    <div className="score-bar">
                        <div
                            className="score-bar-fill"
                            style={{
                                width: `${(scores.voiceClarity / 25) * 100}%`,
                                backgroundColor: getScoreColor(scores.voiceClarity, 25)
                            }}
                        />
                    </div>
                </div>

                <div className="score-item">
                    <div className="score-item-header">
                        <span>Answer Quality</span>
                        <span className="score-value-small">{scores.answerQuality}/40</span>
                    </div>
                    <div className="score-bar">
                        <div
                            className="score-bar-fill"
                            style={{
                                width: `${(scores.answerQuality / 40) * 100}%`,
                                backgroundColor: getScoreColor(scores.answerQuality, 40)
                            }}
                        />
                    </div>
                </div>

                <div className="score-item">
                    <div className="score-item-header">
                        <span>Body Language</span>
                        <span className="score-value-small">{scores.bodyLanguage}/10</span>
                    </div>
                    <div className="score-bar">
                        <div
                            className="score-bar-fill"
                            style={{
                                width: `${(scores.bodyLanguage / 10) * 100}%`,
                                backgroundColor: getScoreColor(scores.bodyLanguage, 10)
                            }}
                        />
                    </div>
                </div>
            </div>

            <div className="charts-section">
                <div className="chart-card">
                    <h3>Performance Radar</h3>
                    <Radar data={radarData} options={radarOptions} />
                </div>
                <div className="chart-card">
                    <Line data={lineData} options={lineOptions} />
                </div>
            </div>

            <div className="feedback-section">
                <div className="feedback-card strengths">
                    <h3>💪 Strengths</h3>
                    <ul>
                        {feedback.strengths.map((strength, idx) => (
                            <li key={idx}>{strength}</li>
                        ))}
                    </ul>
                </div>

                <div className="feedback-card improvements">
                    <h3>📈 Areas for Improvement</h3>
                    <ul>
                        {feedback.improvements.map((improvement, idx) => (
                            <li key={idx}>{improvement}</li>
                        ))}
                    </ul>
                </div>

                <div className="feedback-card recommendations">
                    <h3>💡 Recommendations</h3>
                    <ul>
                        {feedback.recommendations.map((recommendation, idx) => (
                            <li key={idx}>{recommendation}</li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="detailed-analysis">
                <h3>Detailed Analysis</h3>
                <p>{feedback.detailedAnalysis}</p>
            </div>

            <div className="results-actions">
                <button className="btn-primary" onClick={onNewInterview}>
                    Start New Interview
                </button>
                <button className="btn-secondary" onClick={onViewHistory}>
                    View History
                </button>
            </div>
        </div>
    );
};

export default ResultsDashboard;

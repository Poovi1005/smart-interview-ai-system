import React, { useState } from 'react';
import { INTERVIEW_TYPES, INTERVIEW_QUESTIONS } from '../../utils/constants';
import './Interview.css';

const InterviewTypeSelector = ({ onSelectType }) => {
    const [selectedType, setSelectedType] = useState('');

    const handleStart = () => {
        if (selectedType) {
            onSelectType(selectedType);
        }
    };

    return (
        <div className="interview-selector-container">
            <div className="selector-content">
                <div className="selector-header">
                    <h1>Choose Your Interview Type</h1>
                    <p>Select the type of interview you want to practice</p>
                </div>

                <div className="interview-types">
                    <div
                        className={`interview-type-card ${selectedType === INTERVIEW_TYPES.HR ? 'selected' : ''}`}
                        onClick={() => setSelectedType(INTERVIEW_TYPES.HR)}
                    >
                        <div className="card-icon">👔</div>
                        <h3>HR Interview</h3>
                        <p>General questions about your background, motivation, and personality</p>
                        <div className="card-details">
                            <span>{INTERVIEW_QUESTIONS.HR.length} questions</span>
                        </div>
                    </div>

                    <div
                        className={`interview-type-card ${selectedType === INTERVIEW_TYPES.TECHNICAL ? 'selected' : ''}`}
                        onClick={() => setSelectedType(INTERVIEW_TYPES.TECHNICAL)}
                    >
                        <div className="card-icon">💻</div>
                        <h3>Technical Interview</h3>
                        <p>Technical questions about programming, databases, and development</p>
                        <div className="card-details">
                            <span>{INTERVIEW_QUESTIONS.TECHNICAL.length} questions</span>
                        </div>
                    </div>

                    <div
                        className={`interview-type-card ${selectedType === INTERVIEW_TYPES.BEHAVIORAL ? 'selected' : ''}`}
                        onClick={() => setSelectedType(INTERVIEW_TYPES.BEHAVIORAL)}
                    >
                        <div className="card-icon">🎯</div>
                        <h3>Behavioral Interview</h3>
                        <p>Situation-based questions about your past experiences and decisions</p>
                        <div className="card-details">
                            <span>{INTERVIEW_QUESTIONS.BEHAVIORAL.length} questions</span>
                        </div>
                    </div>
                </div>

                <button
                    className="btn-start-interview"
                    onClick={handleStart}
                    disabled={!selectedType}
                >
                    Start Interview
                </button>

                <div className="info-box">
                    <p>
                        <strong>📹 Camera & Microphone Required</strong><br />
                        This simulator will analyze your facial expressions, voice, and answers in real-time.
                        Please ensure you're in a quiet environment with good lighting.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default InterviewTypeSelector;

const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { getStorage } = require("firebase-admin/storage");
const { getFirestore } = require("firebase-admin/firestore");
const admin = require("firebase-admin");
const pdfParse = require("pdf-parse");
const mammoth = require("mammoth");
const { GoogleGenAI } = require("@google/genai");

// Initialize Firebase Admin
admin.initializeApp();

// Ensure the Gemini API key is available via environment variables
// In production, you would set this via Firebase Secrets or env vars
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

exports.analyzeResume = onCall({ cors: true, maxInstances: 5, timeoutSeconds: 300 }, async (request) => {
    // 1. Validate Authentication
    if (!request.auth) {
        throw new HttpsError("unauthenticated", "User must be logged in to analyze a resume.");
    }
    const uid = request.auth.uid;

    // 2. Validate Inputs
    const { filePath, fileType } = request.data;
    if (!filePath || !fileType) {
        throw new HttpsError("invalid-argument", "Missing filePath or fileType in request.");
    }

    if (!GEMINI_API_KEY) {
        throw new HttpsError("internal", "GEMINI_API_KEY is not configured on the server.");
    }

    try {
        console.log(`Starting analysis for user ${uid}, file: ${filePath}`);

        // 3. Download the file from Firebase Storage
        const bucket = getStorage().bucket();
        const fileRef = bucket.file(filePath);

        const [exists] = await fileRef.exists();
        if (!exists) {
            throw new HttpsError("not-found", "The specified resume file does not exist in Storage.");
        }

        const [fileBuffer] = await fileRef.download();
        console.log(`Successfully downloaded file. Size: ${fileBuffer.length} bytes`);

        // 4. Extract Text based on File Type
        let extractedText = "";

        if (fileType === "application/pdf" || filePath.endsWith(".pdf")) {
            const pdfData = await pdfParse(fileBuffer);
            extractedText = pdfData.text;
        } else if (
            fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
            filePath.endsWith(".docx")
        ) {
            const docxData = await mammoth.extractRawText({ buffer: fileBuffer });
            extractedText = docxData.value;
        } else {
            throw new HttpsError("invalid-argument", "Unsupported file type. Only PDF and DOCX are supported.");
        }

        if (!extractedText || extractedText.trim().length === 0) {
            throw new HttpsError("internal", "Failed to extract text from the resume. The file might be empty or scanned.");
        }
        console.log(`Extracted text successfully. Length: ${extractedText.length} characters.`);

        // 5. Interact with Gemini API
        const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

        const prompt = `
        You are an expert tech recruiter and AI Resume Analyzer. I am providing you with the extracted text from a candidate's resume.
        Analyze the resume deeply and return a structured JSON response. Do not include markdown formatting like \`\`\`json in the output, JUST raw JSON.
        
        The JSON must adhere strictly to this interface:
        {
          "skills": ["string", ...],
          "recommendedSkills": ["string", ...],
          "strengths": ["string", ...],
          "improvements": ["string", ...],
          "scores": {
            "overall": number (0-100),
            "skills": number (0-100),
            "projects": number (0-100),
            "experience": number (0-100),
            "formatting": number (0-100)
          },
          "generatedQuestions": [
            {
               "type": "Technical" | "Behavioral" | "Project",
               "question": "string"
            },
            ... (generate at least 6 questions)
          ]
        }

        Resume Text:
        """
        ${extractedText}
        """
        `;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: prompt,
            config: {
                temperature: 0.2,
                responseMimeType: "application/json"
            }
        });

        const rawJsonText = response.text;
        const analysisResult = JSON.parse(rawJsonText);
        console.log("Gemini API call successful.");

        // 6. Save directly to Firestore for the user
        const db = getFirestore();
        await db.collection("users").doc(uid).collection("resumeAnalysis").doc("latest").set({
            ...analysisResult,
            analyzedAt: admin.firestore.FieldValue.serverTimestamp(),
            originalFile: filePath
        });

        // 7. Return to Client
        return { success: true, data: analysisResult };

    } catch (error) {
        console.error("Error in analyzeResume function:", error);

        // Let user know if it's our own thrown error
        if (error instanceof HttpsError) {
            throw error;
        }

        throw new HttpsError("internal", "An error occurred while analyzing the resume: " + error.message);
    }
});

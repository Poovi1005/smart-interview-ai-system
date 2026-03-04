import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, File, X, Loader2, AlertCircle } from 'lucide-react';
import { ref, uploadBytesResumable } from 'firebase/storage';
import { storage } from '../firebase';
import { useStore } from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

export default function ResumeUpload() {
    const [dragActive, setDragActive] = useState(false);
    const [file, setFile] = useState(null);
    const [error, setError] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const inputRef = useRef(null);
    const navigate = useNavigate();
    const { user } = useStore();

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const validateFile = (selectedFile) => {
        setError('');
        if (!selectedFile) return false;

        const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
        if (!validTypes.includes(selectedFile.type)) {
            setError('Please upload a PDF or DOCX file.');
            return false;
        }

        if (selectedFile.size > 5 * 1024 * 1024) {
            setError('File size exceeds the 5MB limit.');
            return false;
        }

        return true;
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const selectedFile = e.dataTransfer.files[0];
            if (validateFile(selectedFile)) {
                setFile(selectedFile);
            }
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            if (validateFile(selectedFile)) {
                setFile(selectedFile);
            }
        }
    };

    const removeFile = () => {
        setFile(null);
        if (inputRef.current) inputRef.current.value = "";
    };

    const handleUpload = async () => {
        if (!file) return;
        if (!user) {
            setError("You must be logged in to upload a resume.");
            return;
        }

        setIsUploading(true);
        setError('');

        try {
            const fileId = Date.now().toString();
            const storageRef = ref(storage, `users/${user.uid}/resumes/${fileId}_${file.name}`);
            const uploadTask = uploadBytesResumable(storageRef, file, { contentType: file.type });

            uploadTask.on('state_changed',
                (snapshot) => {
                    const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                    setUploadProgress(progress);
                },
                (err) => {
                    console.error("Upload error:", err);
                    setError("Failed to upload file. Please try again.");
                    setIsUploading(false);
                },
                async () => {
                    const filePath = `users/${user.uid}/resumes/${fileId}_${file.name}`;
                    navigate('/resume-feedback', {
                        state: {
                            filePath,
                            fileType: file.type
                        }
                    });
                }
            );
        } catch (err) {
            console.error(err);
            setError("An unexpected error occurred.");
            setIsUploading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 w-full max-w-4xl mx-auto px-4 py-8 font-sans"
        >
            <div className="mb-10 text-center md:text-left">
                <h1 className="text-4xl md:text-5xl font-black mb-4 tracking-tight text-slate-800">
                    Upload Your Resume
                </h1>
                <p className="text-slate-500 text-xl font-medium max-w-2xl leading-relaxed">
                    We'll analyze your resume using Google Gemini, score your profile, and curate custom interview questions.
                </p>
            </div>

            <div className="bg-white rounded-[2.5rem] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-slate-100 relative overflow-hidden">
                {/* Background ambient light */}
                <div className="absolute top-0 right-0 -m-32 w-64 h-64 bg-indigo-100 rounded-full blur-[100px] pointer-events-none" />
                <div className="absolute bottom-0 left-0 -m-32 w-64 h-64 bg-sky-100 rounded-full blur-[100px] pointer-events-none" />

                {!file && (
                    <motion.form
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        onDragEnter={handleDrag}
                        onDragLeave={handleDrag}
                        onDragOver={handleDrag}
                        onDrop={handleDrop}
                        onSubmit={(e) => e.preventDefault()}
                        className={`
                            relative flex flex-col items-center justify-center p-12 text-center rounded-[2rem] border-2 border-dashed transition-all duration-300 cursor-pointer z-10 bg-slate-50/50 backdrop-blur-sm
                            ${dragActive
                                ? 'border-indigo-500 bg-indigo-50/50 shadow-[0_0_40px_rgba(99,102,241,0.1)] scale-[1.02]'
                                : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50 hover:shadow-lg'
                            }
                        `}
                        onClick={() => inputRef.current?.click()}
                    >
                        <input
                            ref={inputRef}
                            type="file"
                            className="hidden"
                            accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                            onChange={handleChange}
                        />

                        <motion.div
                            animate={dragActive ? { y: -10, scale: 1.1 } : { y: 0, scale: 1 }}
                            className="w-24 h-24 bg-white border border-slate-100 text-indigo-500 rounded-3xl flex items-center justify-center mb-8 shadow-sm"
                        >
                            <UploadCloud className="w-12 h-12" />
                        </motion.div>
                        <h3 className="text-2xl font-bold tracking-tight mb-3 text-slate-800">Drag & Drop your resume here</h3>
                        <p className="text-base text-slate-500 font-medium mb-10 max-w-xs">
                            Supports .PDF and .DOCX files up to 5MB
                        </p>
                        <div className="bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 px-10 rounded-2xl transition-all shadow-md pointer-events-none">
                            Browse Files
                        </div>
                    </motion.form>
                )}

                <AnimatePresence>
                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="mt-6 p-5 bg-red-50 border border-red-100 text-red-600 rounded-2xl flex items-center space-x-3 text-sm z-10 relative shadow-sm font-semibold"
                        >
                            <AlertCircle className="w-6 h-6 flex-shrink-0" />
                            <span>{error}</span>
                        </motion.div>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {file && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="z-10 relative"
                        >
                            <h3 className="text-sm font-black text-slate-400 mb-4 uppercase tracking-widest pl-2">Selected File</h3>

                            <div className={`p-5 rounded-[2rem] border flex items-center justify-between transition-colors bg-white shadow-sm ${isUploading ? 'border-indigo-200 shadow-indigo-500/10' : 'border-slate-200 hover:border-indigo-300'
                                }`}>
                                <div className="flex items-center space-x-5 overflow-hidden w-full">
                                    <div className="w-16 h-16 bg-gradient-to-br from-indigo-50 to-sky-50 border border-indigo-100 text-indigo-600 flex flex-shrink-0 items-center justify-center rounded-2xl shadow-inner">
                                        <File className="w-8 h-8" />
                                    </div>
                                    <div className="truncate pr-4 flex-1">
                                        <p className="font-bold text-lg truncate text-slate-800" title={file.name}>{file.name}</p>
                                        <p className="text-sm font-medium text-slate-500 mt-1">
                                            {(file.size / (1024 * 1024)).toFixed(2)} MB • <span className="uppercase">{file.name.split('.').pop()}</span>
                                        </p>
                                    </div>

                                    {!isUploading && (
                                        <button
                                            onClick={removeFile}
                                            className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors flex-shrink-0 border border-transparent hover:border-red-100"
                                        >
                                            <X className="w-6 h-6" />
                                        </button>
                                    )}
                                </div>
                            </div>

                            {isUploading && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="mt-8 space-y-4"
                                >
                                    <div className="flex justify-between text-sm font-bold px-2">
                                        <span className="flex items-center gap-2 text-indigo-600"><Loader2 className="w-5 h-5 animate-spin text-indigo-500" /> Analyzing via Gemini AI...</span>
                                        <span className="text-indigo-600">{Math.round(uploadProgress)}%</span>
                                    </div>
                                    <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden border border-slate-200 p-0.5">
                                        <div
                                            className="bg-gradient-to-r from-indigo-500 to-sky-400 h-full rounded-full transition-all duration-300 relative shadow-inner"
                                            style={{ width: `${uploadProgress}%` }}
                                        >
                                            <div className="absolute inset-0 bg-white/30 animate-[pulse_1s_ease-in-out_infinite]"></div>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {!isUploading && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    transition={{ delay: 0.1 }}
                                    className="mt-10 flex flex-col sm:flex-row gap-4"
                                >
                                    <button
                                        onClick={removeFile}
                                        className="sm:w-1/3 px-6 py-4 rounded-2xl border-2 border-slate-200 font-bold hover:bg-slate-50 text-slate-600 transition-colors shadow-sm"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleUpload}
                                        className="sm:w-2/3 px-6 py-4 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-lg shadow-indigo-500/25 transition-all active:scale-[0.98] flex items-center justify-center gap-3 text-lg"
                                    >
                                        Extract & Analyze Resume <BrainCircuit className="w-6 h-6" />
                                    </button>
                                </motion.div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
}

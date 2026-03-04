import { motion } from 'framer-motion';

export default function SpeakingWaveform({ isSpeaking, volume }) {
    const bars = Array.from({ length: 5 });

    return (
        <div className="flex items-end gap-1 h-8">
            {bars.map((_, i) => (
                <motion.div
                    key={i}
                    className="w-1.5 bg-primary-500 rounded-full"
                    animate={{
                        height: isSpeaking ? Math.max(8, (volume / 255) * 32 * (Math.random() * 1.5 + 0.5)) : 4
                    }}
                    transition={{
                        duration: 0.1,
                        repeat: isSpeaking ? Infinity : 0,
                        repeatType: 'reverse',
                    }}
                />
            ))}
        </div>
    );
}

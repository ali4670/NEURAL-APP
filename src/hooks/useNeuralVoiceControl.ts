import { useState, useCallback, useRef } from 'react';

interface VoiceControlOptions {
    onNavigate?: (page: string) => void;
    onAction?: (action: string, data: any) => void;
    language?: 'en' | 'ar';
}

export const useNeuralVoiceControl = (options: VoiceControlOptions = {}) => {
    const [isListening, setIsListening] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const mediaRecorder = useRef<MediaRecorder | null>(null);
    const chunks = useRef<BlobPart[]>([]);

    const startListening = useCallback(async () => {
        if (isListening) {
            // If already listening, stop and send
            if (mediaRecorder.current) {
                mediaRecorder.current.stop();
            }
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            mediaRecorder.current = recorder;
            chunks.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) {
                    chunks.current.push(e.data);
                }
            };

            recorder.onstart = () => {
                console.log("🎙️ Neural Recording: Started...");
                setIsListening(true);
                setError(null);
            };

            recorder.onstop = async () => {
                try {
                    console.log("🤫 Neural Recording: Stopped. Processing audio...");
                    setIsListening(false);
                    
                    const audioBlob = new Blob(chunks.current, { type: 'audio/webm' });
                    
                    if (audioBlob.size > 0) {
                        await processAudioCommand(audioBlob);
                    } else {
                        console.warn("⚠️ Neural Engine: Empty audio recording detected.");
                    }
                } catch (err) {
                    console.error("🔴 Error in recorder onstop:", err);
                } finally {
                    // Stop all tracks to release the microphone
                    if (stream) {
                        stream.getTracks().forEach(track => track.stop());
                    }
                    chunks.current = []; // Reset chunks for next session
                }
            };

            recorder.start();
        } catch (err: any) {
            console.error("❌ Mic Access Error:", err);
            setError(err.message);
            setIsListening(false);
        }
    }, [isListening, options.language]);

    const processAudioCommand = async (audioBlob: Blob) => {
        console.log("🚀 Blasting Audio to n8n... Size:", audioBlob.size, "bytes");
        
        try {
            const endpoints = [
                'https://aliahmedsabry.app.n8n.cloud/webhook-test/neural-voice-command',
                'https://aliahmedsabry.app.n8n.cloud/webhook/neural-voice-command'
            ];

            const formData = new FormData();
            formData.append('audio', audioBlob, 'voice.webm');
            formData.append('timestamp', new Date().toISOString());
            formData.append('language', options.language || 'en');

            // Fire to both endpoints in parallel, but handle the first one as primary
            const fetchPromises = endpoints.map(url => fetch(url, {
                method: 'POST',
                mode: 'cors',
                headers: {
                    'Accept': 'application/json',
                    // Note: 'Content-Type' is NOT set here because FormData sets its own boundary
                },
                body: formData
            }));

            // Use Promise.race or similar? No, let's wait for all but prioritize the production one
            const responses = await Promise.allSettled(fetchPromises);
            
            // Look for the first successful response (preferring index 1 - production)
            const successfulResponse = responses[1]?.status === 'fulfilled' && (responses[1] as PromiseFulfilledResult<Response>).value.ok
                ? (responses[1] as PromiseFulfilledResult<Response>).value
                : responses[0]?.status === 'fulfilled' && (responses[0] as PromiseFulfilledResult<Response>).value.ok
                    ? (responses[0] as PromiseFulfilledResult<Response>).value
                    : null;

            if (!successfulResponse) {
                // If we're here, all failed or returned non-ok
                const errorDetail = responses.map((r, i) => `${endpoints[i]}: ${r.status}`).join(', ');
                throw new Error(`Neural Link Failed (All Endpoints): ${errorDetail}`);
            }

            const rawResponse = await successfulResponse.text();
            console.log("📩 Neural Raw Response from n8n:", rawResponse);

            try {
                // 1. تنظيف النص من علامات الـ Markdown إذا كانت موجودة
                const cleanText = rawResponse.replace(/```json|```/g, "").trim();
                
                // 2. تحويل النص لـ Object
                const data = JSON.parse(cleanText);
                console.log("🧠 Neural Engine Intelligence:", data);

                // 3. البحث عن الـ Path بمرونة (Flexibility)
                let targetPath = data.path || 
                                 data.page || 
                                 (data.navigation && data.navigation.path) || 
                                 (data.action === 'navigate' ? (data.target || data.path) : null) ||
                                 (Array.isArray(data) && data[0]?.path);

                // 4. التنفيذ إذا وجدنا المسار مع المعالجة الذكية
                if (targetPath) {
                    let cleanPath = targetPath.toString().trim().replace(/^\//, '').toLowerCase();
                    
                    // Smart Mapping: common pages
                    const routes: Record<string, string> = {
                        'admin': 'admin',
                        'dashboard': 'dashboard',
                        'home': '',
                        'profile': 'profile',
                        'settings': 'settings',
                        'studypath': 'studypath',
                        'planner': 'ai-planner',
                        'quizzes': 'quizzes',
                        'flashcards': 'flashcards',
                        'documents': 'documents'
                    };

                    const resolvedPath = routes[cleanPath] !== undefined ? routes[cleanPath] : cleanPath;
                    const finalPath = resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`;
                    
                    console.log("🎯 Neural Success! Navigating to:", finalPath);
                    if (options.onNavigate) {
                        options.onNavigate(finalPath);
                    }
                } else {
                    console.warn("⚠️ Neural Engine: Path not found in response structure.");
                }

                // 5. الرد الصوتي (إذا وجد)
                const speechText = data.voice_response || data.message || data.msg || data.response;
                if (speechText) {
                    const utterance = new SpeechSynthesisUtterance(speechText);
                    utterance.lang = options.language === 'ar' ? 'ar-EG' : 'en-US';
                    window.speechSynthesis.speak(utterance);
                }

                if (data.action && options.onAction) {
                    options.onAction(data.action, data);
                }

            } catch (e) {
                console.error("❌ Neural JSON Parse Error. Check n8n output structure.", e);
            }
        } catch (err: any) {
            // This prevents the Uncaught (in promise) error
            console.error("🔴 Neural Logic Error:", err);
            setError(err.message);
        }
    };

    return {
        isListening,
        error,
        startListening
    };
};

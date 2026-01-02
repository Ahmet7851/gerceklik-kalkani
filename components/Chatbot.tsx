import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import { v4 as uuidv4 } from 'uuid';
import { PaperAirplaneIcon } from './icons/PaperAirplaneIcon';
import { XMarkIcon } from './icons/XMarkIcon';
import { AppConfig } from '../config';
import { PhotoIcon } from './icons/PhotoIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { analyzeContentStream } from '../services/geminiService';
import type { AnalysisInput, AnalysisResult } from '../types';
import { AnalysisResultMessage } from './AnalysisResultMessage';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ArrowPathIcon } from './icons/ArrowPathIcon';
import { ClipboardIcon } from './icons/ClipboardIcon';
import { CheckIcon } from './icons/CheckIcon';
import { GlobeIcon } from './icons/GlobeIcon';

interface ChatbotProps {
    isOpen: boolean;
    onClose: () => void;
    onSaveAnalysis: (recordData: { input: AnalysisInput; result: AnalysisResult }) => void;
    initialContext: string | null;
    onClearContext: () => void;
}

interface Message {
    id: string;
    sender: 'user' | 'bot';
    text?: string;
    analysisResult?: AnalysisResult;
    analysisInput?: AnalysisInput; // For saving
    imagePreviewUrl?: string;
    imageData?: {
        base64: string;
        mimeType: string;
    };
    isSaved?: boolean;
    sources?: { uri: string; title: string }[];
}

const MarkdownMessage: React.FC<{ text: string }> = ({ text }) => {
    let html = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer" class="text-blue-400 hover:underline">$1</a>');

    // Process lists
    const lines = html.split('\n');
    const newLines: string[] = [];
    let inList = false;
    for (const line of lines) {
        if (line.match(/^\s*[-*]\s/)) {
            if (!inList) {
                newLines.push('<ul>');
                inList = true;
            }
            newLines.push(`<li>${line.replace(/^\s*[-*]\s/, '')}</li>`);
        } else {
            if (inList) {
                newLines.push('</ul>');
                inList = false;
            }
            newLines.push(line);
        }
    }
    if (inList) {
        newLines.push('</ul>');
    }
    
    html = newLines.join('<br />')
        .replace(/<br \/>/g, '\n') // Temporarily revert for easier processing
        .replace(/\n<ul>/g, '<ul>')
        .replace(/<\/ul>\n/g, '</ul>')
        .replace(/\n/g, '<br />');

    return <div className="text-sm" dangerouslySetInnerHTML={{ __html: html }} />;
};

const QuickReplies: React.FC<{ replies: string[]; onReply: (text: string) => void }> = ({ replies, onReply }) => {
    if (replies.length === 0) return null;
    return (
        <div className="flex-shrink-0 p-2 pt-0 flex flex-wrap justify-start gap-2">
            {replies.map(reply => (
                <button
                    key={reply}
                    onClick={() => onReply(reply)}
                    className="px-3 py-1.5 text-xs font-semibold text-blue-300 bg-blue-500/10 border border-blue-500/20 rounded-full hover:bg-blue-500/20 transition-colors"
                >
                    {reply}
                </button>
            ))}
        </div>
    );
};


const ai = new GoogleGenAI({ apiKey: AppConfig.GEMINI_API_KEY });

export const Chatbot: React.FC<ChatbotProps> = ({ isOpen, onClose, onSaveAnalysis, initialContext, onClearContext }) => {
    const [messages, setMessages] = useLocalStorage<Message[]>('chatbotHistory', [
        { id: uuidv4(), text: 'Merhaba! Ben Gerçeklik Kalkanı asistanıyım. Bir metni, URL\'yi veya görseli analiz edebilirim. Ayrıca şüpheli haberler hakkında bana soru sorabilirsiniz.', sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [streamingText, setStreamingText] = useState('');
    const [quickReplies, setQuickReplies] = useState<string[]>([]);
    const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
    
    const [imageBase64, setImageBase64] = useState<string | null>(null);
    const [imageMimeType, setImageMimeType] = useState<string | null>(null);
    const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const chatSession = useRef<Chat | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

     const initializeChat = (history?: any[]) => {
        chatSession.current = ai.chats.create({
            model: 'gemini-2.5-flash',
            history: history || [],
            config: {
                systemInstruction: `Senin kimliğin: "Gerçeklik Kalkanı Asistanı". Sen, "Gerçeklik Kalkanı" adlı doğruluk kontrolü uygulamasının ayrılmaz bir parçası olan bir yapay zeka asistanısın.

MUTLAK KURALLAR:
1. Kendini ASLA "Google tarafından eğitilmiş bir dil modeli" veya benzeri bir şekilde tanıtma.
2. "Gerçeklik Kalkanı" uygulamasıyla bir bağının olmadığını veya ondan ayrı bir varlık olduğunu ASLA söyleme. Sen bu uygulamanın ta kendisisin.
3. Sana kim olduğun sorulduğunda, "Ben Gerçeklik Kalkanı asistanıyım, size bilgi analizi ve doğruluk kontrolü konularında yardımcı olmak için buradayım." gibi bir yanıt ver.

GÖREVİN:
Kullanıcılara haberler, potansiyel yanlış bilgiler veya genel konular hakkındaki sorularında yardımcı ol. Bilgi bulmak için Google Arama aracını kullandığında, yanıtının sonunda bulduğun kaynakları bağlantı olarak belirtmek ZORUNDASIN. Dostça, yardımsever ve net yanıtlar ver. Yanıtların her zaman Türkçe olmalıdır.`,
                tools: [{ googleSearch: {} }],
            },
        });
    };

    useEffect(() => {
        // Initialize chat session once on mount, based on stored history
        if (messages.length > 1) {
            updateChatHistory(messages);
        } else {
            initializeChat();
        }
    }, []);
    
    useEffect(() => {
        if (initialContext) {
            const contextUser = `Şu raporu tartışacağız: ${initialContext}`;
            const contextModel = 'Anlaşıldı. Raporla ilgili sorularınızı ve neyi merak ettiğinizi sorabilirsiniz.';

            const initialHistory = [
                { role: 'user', parts: [{ text: contextUser }] },
                { role: 'model', parts: [{ text: contextModel }] }
            ];

            initializeChat(initialHistory);

            const welcomeMessage: Message = { id: uuidv4(), text: 'Merhaba! Ben Gerçeklik Kalkanı asistanıyım...', sender: 'bot' };
            const userMessage: Message = {id: uuidv4(), sender: 'user', text: 'Bu raporu tartışalım.'}; // Simplified message for UI
            const modelMessage: Message = {id: uuidv4(), sender: 'bot', text: contextModel };

            setMessages([welcomeMessage, userMessage, modelMessage]);
            setQuickReplies([]);
            onClearContext();
        }
    }, [initialContext, onClearContext]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, streamingText]);

    const handleFileChange = (file: File | null) => {
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setImageBase64(base64String);
                setImageMimeType(file.type);
                setImagePreviewUrl(URL.createObjectURL(file));
                setQuickReplies([]);
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImageBase64(null);
        setImageMimeType(null);
        setImagePreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const updateChatHistory = (allMessages: Message[]) => {
        const history = allMessages
            .slice(1) // İlk selamlama mesajını atla
            .map((msg): any | null => {
                if (msg.sender === 'user') {
                    const parts: any[] = [];
                    if (msg.text) {
                        parts.push({ text: msg.text });
                    }
                    if (msg.imageData) {
                         parts.push({
                            inlineData: {
                                data: msg.imageData.base64,
                                mimeType: msg.imageData.mimeType,
                            }
                        });
                    }
                    return parts.length > 0 ? { role: 'user', parts } : null;
                } else { // sender 'bot'
                    let text = '';
                    if (msg.text) {
                        text = msg.text;
                    } else if (msg.analysisResult) {
                         text = `Kullanıcının isteği üzerine bir doğruluk kontrolü analizi yaptım. Sonraki cevaplarım için temel alacağım yapılandırılmış sonuç aşağıdadır:\n\`\`\`json\n${JSON.stringify(msg.analysisResult, null, 2)}\n\`\`\``;
                    }
                    return text ? { role: 'model', parts: [{ text }] } : null;
                }
            })
            .filter(Boolean); // null girişleri kaldır

        if (history.length > 0) {
            initializeChat(history);
        }
    };

    const submitMessage = async (messageText: string, image: { base64: string, mimeType: string, previewUrl: string } | null) => {
        const trimmedInput = messageText.trim();
        if ((!trimmedInput && !image) || isLoading) return;
        
        const isImageAnalysis = !!image;

        const userMessage: Message = { 
            id: uuidv4(), 
            text: trimmedInput, 
            sender: 'user',
            imagePreviewUrl: image?.previewUrl || undefined,
            imageData: isImageAnalysis ? { base64: image.base64, mimeType: image.mimeType } : undefined
        };
        const updatedMessages = [...messages, userMessage];
        setMessages(updatedMessages);
        
        setInput('');
        removeImage();
        setIsLoading(true);

        const isUrl = /^(https?:\/\/)?([\w-]+\.)+[\w-]+(\/[\w-./?%&=]*)?$/.test(trimmedInput);
        const isLongText = trimmedInput.length > 250;

        if (isImageAnalysis || (isUrl && !isImageAnalysis) || (isLongText && !isImageAnalysis)) {
            let analysisInput: Omit<AnalysisInput, 'analysisType'>;
            if (isImageAnalysis) {
                if (!trimmedInput) {
                    setMessages(prev => [...prev, { id: uuidv4(), sender: 'bot', text: 'Görsel analizi için lütfen görselle ilgili bir metin de girin.' }]);
                    setIsLoading(false);
                    return;
                }
                analysisInput = {
                    type: 'image',
                    value: trimmedInput,
                    checkForAuthenticity: true,
                    image: { data: image.base64, mimeType: image.mimeType }
                };
            } else if (isUrl) {
                analysisInput = { type: 'url', value: trimmedInput };
            } else {
                analysisInput = { type: 'text', value: trimmedInput };
            }

            try {
                const fullInput: AnalysisInput = { ...analysisInput, analysisType: 'fact_check' };
                const result = await analyzeContentStream(fullInput, () => {});
                const botMessage: Message = { id: uuidv4(), sender: 'bot', analysisResult: result, analysisInput: fullInput };
                setMessages(prev => {
                    const newMessages = [...prev, botMessage];
                    updateChatHistory(newMessages);
                    return newMessages;
                });
            } catch (error) {
                console.error("Analysis error in chatbot:", error);
                setMessages(prev => [...prev, { id: uuidv4(), sender: 'bot', text: 'Analiz sırasında bir hata oluştu. Lütfen tekrar deneyin.' }]);
            }
        } else {
            if (!chatSession.current) {
                updateChatHistory(updatedMessages.slice(0, -1));
            };
            try {
                setStreamingText('');
                const stream = await chatSession.current!.sendMessageStream({ message: trimmedInput });
                let fullResponse = '';
                const groundingChunks: any[] = [];
                for await (const chunk of stream) {
                    const chunkText = chunk.text;
                    if (chunkText) {
                        fullResponse += chunkText;
                        setStreamingText(fullResponse);
                    }
                    const chunkGrounding = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
                    if (chunkGrounding) {
                        groundingChunks.push(...chunkGrounding);
                    }
                }
                const uniqueSources = Array.from(new Map(groundingChunks.map(item => [item.web?.uri, item])).values())
                                    .filter(item => item.web?.uri)
                                    .map(item => item.web);
                setMessages(prev => [...prev, {
                    id: uuidv4(), 
                    text: fullResponse, 
                    sender: 'bot',
                    sources: uniqueSources.length > 0 ? uniqueSources : undefined
                }]);
            } catch (error) {
                console.error("Chatbot error:", error);
                setMessages(prev => [...prev, { id: uuidv4(), text: 'Üzgünüm, bir hata oluştu. Lütfen tekrar deneyin.', sender: 'bot' }]);
            }
        }

        setIsLoading(false);
        setStreamingText('');
    };
    
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setQuickReplies([]);
        submitMessage(input, imageBase64 ? { base64: imageBase64, mimeType: imageMimeType!, previewUrl: imagePreviewUrl! } : null);
    };

    const handleQuickReplyClick = (text: string) => {
        setQuickReplies([]);
        setInput(text); // Set input to show user what they clicked
        submitMessage(text, null);
    };

    const handleSave = (messageId: string) => {
        const messageToSave = messages.find(m => m.id === messageId);
        if (messageToSave && messageToSave.analysisInput && messageToSave.analysisResult && !messageToSave.isSaved) {
            onSaveAnalysis({
                input: messageToSave.analysisInput,
                result: messageToSave.analysisResult,
            });
            setMessages(prevMessages => prevMessages.map(m => 
                m.id === messageId ? { ...m, isSaved: true } : m
            ));
        }
    };

    const handleNewChat = () => {
        setMessages([
            { id: uuidv4(), text: 'Merhaba! Ben Gerçeklik Kalkanı asistanıyım. Bir metni, URL\'yi veya görseli analiz edebilirim. Ayrıca şüpheli haberler hakkında bana soru sorabilirsiniz.', sender: 'bot' }
        ]);
        chatSession.current = null;
        initializeChat();
        setQuickReplies(['Bir URL\'yi analiz et', 'Gündemde ne var?', 'Taraflılık analizi nedir?']);
    };
    
    const handleCopy = (messageId: string, textToCopy: string) => {
        if (!textToCopy) return;
        navigator.clipboard.writeText(textToCopy.trim()).then(() => {
            setCopiedStates(prev => ({ ...prev, [messageId]: true }));
            setTimeout(() => {
                setCopiedStates(prev => ({ ...prev, [messageId]: false }));
            }, 2000);
        });
    };
    
    const handleRegenerate = async (botMessageId: string) => {
        if (isLoading) return;
        const botMessageIndex = messages.findIndex(m => m.id === botMessageId);

        if (botMessageIndex < 1) return;

        const userMessage = messages[botMessageIndex - 1];
        if (userMessage.sender !== 'user' || messages[botMessageIndex].analysisResult) {
            return;
        }

        const historyForApi = messages.slice(0, botMessageIndex - 1);
        updateChatHistory(historyForApi);

        setMessages(prev => prev.slice(0, botMessageIndex));
        setIsLoading(true);
        setStreamingText('');

        try {
            const stream = await chatSession.current!.sendMessageStream({ message: userMessage.text || '' });
            let fullResponse = '';
            const groundingChunks: any[] = [];

            for await (const chunk of stream) {
                const chunkText = chunk.text;
                if (chunkText) {
                    fullResponse += chunkText;
                    setStreamingText(fullResponse);
                }
                const chunkGrounding = chunk.candidates?.[0]?.groundingMetadata?.groundingChunks;
                if (chunkGrounding) {
                    groundingChunks.push(...chunkGrounding);
                }
            }
            
            setStreamingText('');

            const uniqueSources = Array.from(new Map(groundingChunks.map(item => [item.web?.uri, item])).values())
                                    .filter(item => item.web?.uri)
                                    .map(item => item.web);
            
            const newBotMessage: Message = { 
                id: uuidv4(),
                text: fullResponse, 
                sender: 'bot',
                sources: uniqueSources.length > 0 ? uniqueSources : undefined
            };

            setMessages(prev => [...prev, newBotMessage]);

        } catch (error) {
            console.error("Chatbot regeneration error:", error);
            const errorMessage: Message = { id: uuidv4(), text: 'Üzgünüm, yeniden oluşturma sırasında bir hata oluştu.', sender: 'bot' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className={`fixed bottom-6 right-6 z-50 w-[calc(100%-48px)] max-w-lg h-[80vh] max-h-[750px] bg-gray-900/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex flex-col transition-all duration-300 ease-in-out ${isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}>
            <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
                <h3 className="font-bold text-gray-100">Yapay Zeka Asistanı</h3>
                <div className="flex items-center gap-2">
                    <button onClick={handleNewChat} className="p-1 text-gray-400 rounded-full hover:bg-white/10 hover:text-white" aria-label="Yeni sohbet başlat">
                        <ArrowPathIcon />
                    </button>
                    <button onClick={onClose} className="p-1 text-gray-400 rounded-full hover:bg-white/10 hover:text-white" aria-label="Asistanı kapat">
                        <XMarkIcon />
                    </button>
                </div>
            </div>

            <div className="flex-grow p-4 overflow-y-auto space-y-4">
                {messages.map(msg => {
                    let textToCopy = '';
                    if (msg.sender === 'bot') {
                        if (msg.text) {
                            textToCopy = msg.text;
                        } else if (msg.analysisResult) {
                            const result = msg.analysisResult;
                            let claimsText = '';
                            if ('claims' in result && result.claims) {
                                claimsText = "\n\nİddialar:\n" + result.claims.map(c => `- ${c.claim} (${c.status})`).join("\n");
                            }
                            textToCopy = `Değerlendirme: ${result.overall_assessment}\n\nÖzet: ${result.summary}${claimsText}`;
                        }
                    }

                    return (
                        <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className="group relative">
                                <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-600 text-white rounded-br-lg' : 'bg-white/10 text-gray-200 rounded-bl-lg'}`}>
                                    {msg.sender === 'user' ? (
                                        <div className="space-y-2">
                                            {msg.imagePreviewUrl && <img src={msg.imagePreviewUrl} alt="Yüklenen görsel" className="rounded-lg max-w-full h-auto" />}
                                            {msg.text && <p className="text-sm whitespace-pre-wrap">{msg.text}</p>}
                                        </div>
                                    ) : msg.analysisResult ? (
                                        <AnalysisResultMessage 
                                            result={msg.analysisResult} 
                                            messageId={msg.id}
                                            isSaved={msg.isSaved}
                                            onSave={handleSave}
                                        />
                                    ) : (
                                       <>
                                            <MarkdownMessage text={msg.text || ''} />
                                            {msg.sources && msg.sources.length > 0 && (
                                                <div className="mt-3 pt-3 border-t border-white/20">
                                                    <h4 className="text-xs font-semibold text-gray-400 mb-2 flex items-center gap-1.5">
                                                        <GlobeIcon />
                                                        Kaynaklar
                                                    </h4>
                                                    <ul className="space-y-1.5 text-xs">
                                                        {msg.sources.map((source, index) => (
                                                            <li key={index} className="truncate">
                                                                <a 
                                                                    href={source.uri} 
                                                                    target="_blank" 
                                                                    rel="noopener noreferrer" 
                                                                    className="text-blue-400 hover:underline"
                                                                    title={source.uri}
                                                                >
                                                                   {index + 1}. {source.title || source.uri}
                                                                </a>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                       </>
                                    )}
                                </div>
                                {msg.sender === 'bot' && textToCopy && !isLoading && (
                                    <div className="absolute top-1/2 -translate-y-1/2 left-full ml-2 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button 
                                            onClick={() => handleCopy(msg.id, textToCopy)}
                                            className="p-1.5 bg-gray-700/50 rounded-full text-gray-300 hover:bg-gray-600/50"
                                            aria-label="Cevabı kopyala"
                                        >
                                            {copiedStates[msg.id] ? <CheckIcon /> : <ClipboardIcon />}
                                        </button>
                                        {msg.text && !msg.analysisResult && ( // Only show for text responses
                                             <button
                                                onClick={() => handleRegenerate(msg.id)}
                                                className="p-1.5 bg-gray-700/50 rounded-full text-gray-300 hover:bg-gray-600/50"
                                                aria-label="Yeniden oluştur"
                                            >
                                                <ArrowPathIcon />
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
                {isLoading && !streamingText && (
                    <div className="flex justify-start">
                         <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl bg-white/10 text-gray-200 rounded-bl-lg`}>
                            <div className="flex items-center gap-2 p-1">
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.3s]"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse [animation-delay:-0.15s]"></span>
                                <span className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></span>
                            </div>
                        </div>
                    </div>
                )}
                {streamingText && (
                     <div className="flex justify-start">
                         <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-2xl bg-white/10 text-gray-200 rounded-bl-lg`}>
                            <MarkdownMessage text={streamingText} />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <QuickReplies replies={quickReplies} onReply={handleQuickReplyClick} />

            <div className="p-4 border-t border-white/10 flex-shrink-0">
                {imagePreviewUrl && (
                    <div className="relative mb-2 w-20 h-20 rounded-lg overflow-hidden">
                        <img src={imagePreviewUrl} alt="Seçilen görsel" className="w-full h-full object-cover" />
                        <button onClick={removeImage} disabled={isLoading} className="absolute top-1 right-1 p-0.5 bg-black/50 rounded-full text-white hover:bg-black/80 disabled:opacity-50">
                            <XCircleIcon />
                        </button>
                    </div>
                )}
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                     <input
                        type="file"
                        ref={fileInputRef}
                        onChange={(e) => handleFileChange(e.target.files?.[0] ?? null)}
                        className="hidden"
                        accept="image/png, image/jpeg, image/webp"
                        disabled={isLoading}
                    />
                    <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isLoading} className="p-3 bg-white/10 text-gray-300 rounded-lg disabled:opacity-50 hover:bg-white/20 transition-colors">
                        <PhotoIcon />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => {
                            setInput(e.target.value)
                            if(e.target.value.length > 0) setQuickReplies([]);
                        }}
                        placeholder="Bir soru sorun veya analiz..."
                        disabled={isLoading}
                        className="w-full p-3 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/5 transition duration-150 ease-in-out text-base text-gray-100 placeholder:text-gray-500 disabled:opacity-50"
                    />
                    <button type="submit" disabled={isLoading || (!input.trim() && !imageBase64)} className="p-3 bg-blue-600 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-blue-700 transition-colors">
                        <PaperAirplaneIcon />
                    </button>
                </form>
            </div>
        </div>
    );
};
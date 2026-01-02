import React, { useState, useCallback, useRef } from 'react';
import { DocumentTextIcon } from './icons/DocumentTextIcon';
import { LinkIcon } from './icons/LinkIcon';
import { MagicIcon } from './icons/MagicIcon';
import { PhotoIcon } from './icons/PhotoIcon';
import { XCircleIcon } from './icons/XCircleIcon';
import { VideoCameraIcon } from './icons/VideoCameraIcon';
import type { AnalysisType } from '../types';

type ActiveTab = 'text' | 'url' | 'image' | 'video';

interface AnalysisFormProps {
    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
    analysisType: AnalysisType;
    setAnalysisType: (type: AnalysisType) => void;
    checkForVisualAuthenticity: boolean;
    setCheckForVisualAuthenticity: (value: boolean) => void;
    newsText: string;
    setNewsText: (text: string) => void;
    url: string;
    setUrl: (url: string) => void;
    imageFile: File | null;
    setImageFile: (file: File | null) => void;
    setImageBase64: (base64: string | null) => void;
    setImageMimeType: (mimeType: string | null) => void;
    videoFile: File | null;
    setVideoFile: (file: File | null) => void;
    setVideoBase64: (base64: string | null) => void;
    setVideoMimeType: (mimeType: string | null) => void;
    onAnalyze: () => void;
    onClear: () => void;
    isLoading: boolean;
    isAnalyzeDisabled: boolean;
}

const TabButton: React.FC<{
    label: string;
    isActive: boolean;
    onClick: () => void;
    children: React.ReactNode;
}> = ({ label, isActive, onClick, children }) => {
    return (
        <button
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={onClick}
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-lg transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-gray-800 focus-visible:ring-blue-500 ${
                isActive
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                    : 'text-gray-300 hover:bg-white/10'
            }`}
        >
            {children}
            {label}
        </button>
    );
};

const ImageUploader: React.FC<{
    imageFile: File | null;
    setImageFile: (file: File | null) => void;
    setImageBase64: (base64: string | null) => void;
    setImageMimeType: (mimeType: string | null) => void;
    disabled: boolean;
}> = ({ imageFile, setImageFile, setImageBase64, setImageMimeType, disabled }) => {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (file: File | null) => {
        if (file && file.type.startsWith('image/')) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setImageBase64(base64String);
                setImageMimeType(file.type);
                setPreviewUrl(URL.createObjectURL(file));
            };
            reader.readAsDataURL(file);
        } else {
            // Handle non-image file error if needed
            console.error("Lütfen bir resim dosyası seçin.");
        }
    };

    const onDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); if(!disabled) setIsDragging(true); };
    const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragging(false); };
    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); };
    const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if(disabled) return;
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };

    const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileChange(e.target.files[0]);
        }
    };

    const removeImage = () => {
        setImageFile(null);
        setImageBase64(null);
        setImageMimeType(null);
        setPreviewUrl(null);
        if(fileInputRef.current) fileInputRef.current.value = "";
    };

    if (previewUrl && imageFile) {
        return (
            <div className="relative">
                <img src={previewUrl} alt="Yüklenen resim önizlemesi" className="w-full h-auto max-h-64 object-contain rounded-lg"/>
                <button 
                    onClick={removeImage} 
                    className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/80 transition-colors"
                    aria-label="Resmi kaldır"
                    disabled={disabled}
                >
                    <XCircleIcon />
                </button>
            </div>
        )
    }

    return (
        <div
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors text-center ${
                isDragging ? 'border-blue-400 bg-blue-500/10' : 'border-white/20 hover:border-blue-400 hover:bg-white/5'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={onFileInputChange}
                className="hidden"
                accept="image/png, image/jpeg, image/webp"
                disabled={disabled}
            />
            <div className="flex flex-col items-center justify-center gap-2 text-gray-400">
                <PhotoIcon />
                <p className="font-semibold">Bir görsel sürükleyip bırakın veya tıklayın</p>
                <p className="text-xs">PNG, JPG, WEBP formatları desteklenmektedir.</p>
            </div>
        </div>
    );
};

const VideoUploader: React.FC<{
    videoFile: File | null;
    setVideoFile: (file: File | null) => void;
    setVideoBase64: (base64: string | null) => void;
    setVideoMimeType: (mimeType: string | null) => void;
    disabled: boolean;
}> = ({ videoFile, setVideoFile, setVideoBase64, setVideoMimeType, disabled }) => {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

    const handleFileChange = (file: File | null) => {
        if (file && file.type.startsWith('video/')) {
            setVideoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setVideoBase64(base64String);
                setVideoMimeType(file.type);
                setPreviewUrl(URL.createObjectURL(file));
            };
            reader.readAsDataURL(file);
        } else {
            console.error("Lütfen bir video dosyası seçin.");
        }
    };

    const onDragEnter = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); if(!disabled) setIsDragging(true); };
    const onDragLeave = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); setIsDragging(false); };
    const onDragOver = (e: React.DragEvent<HTMLDivElement>) => { e.preventDefault(); };
    const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if(disabled) return;
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileChange(e.dataTransfer.files[0]);
        }
    };

    const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileChange(e.target.files[0]);
        }
    };

    const removeVideo = () => {
        setVideoFile(null);
        setVideoBase64(null);
        setVideoMimeType(null);
        setPreviewUrl(null);
        if(fileInputRef.current) fileInputRef.current.value = "";
    };

    if (previewUrl && videoFile) {
        return (
            <div className="relative">
                <video src={previewUrl} controls className="w-full h-auto max-h-64 object-contain rounded-lg bg-black"/>
                <button 
                    onClick={removeVideo} 
                    className="absolute top-2 right-2 p-1 bg-black/50 rounded-full text-white hover:bg-black/80 transition-colors"
                    aria-label="Videoyu kaldır"
                    disabled={disabled}
                >
                    <XCircleIcon />
                </button>
            </div>
        )
    }

    return (
        <div
            onDragEnter={onDragEnter}
            onDragLeave={onDragLeave}
            onDragOver={onDragOver}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`w-full p-6 border-2 border-dashed rounded-lg cursor-pointer transition-colors text-center ${
                isDragging ? 'border-blue-400 bg-blue-500/10' : 'border-white/20 hover:border-blue-400 hover:bg-white/5'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
            <input
                type="file"
                ref={fileInputRef}
                onChange={onFileInputChange}
                className="hidden"
                accept="video/mp4,video/webm,video/quicktime"
                disabled={disabled}
            />
            <div className="flex flex-col items-center justify-center gap-2 text-gray-400">
                <VideoCameraIcon />
                <p className="font-semibold">Bir video sürükleyip bırakın veya tıklayın</p>
                <p className="text-xs">MP4, WEBM, MOV formatları desteklenmektedir.</p>
            </div>
        </div>
    );
};

export const AnalysisForm: React.FC<AnalysisFormProps> = (props) => {
    const {
        activeTab, setActiveTab,
        analysisType, setAnalysisType,
        checkForVisualAuthenticity, setCheckForVisualAuthenticity,
        newsText, setNewsText, url, setUrl, 
        imageFile, setImageFile, setImageBase64, setImageMimeType,
        videoFile, setVideoFile, setVideoBase64, setVideoMimeType,
        onAnalyze, onClear, isLoading, isAnalyzeDisabled
    } = props;

    const isClearDisabled = !newsText && !url && !imageFile && !videoFile;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2 grid grid-cols-4 gap-2 p-1 bg-black/20 rounded-xl">
                    <TabButton label="Metin" isActive={activeTab === 'text'} onClick={() => setActiveTab('text')}>
                        <DocumentTextIcon />
                    </TabButton>
                    <TabButton label="URL" isActive={activeTab === 'url'} onClick={() => setActiveTab('url')}>
                        <LinkIcon />
                    </TabButton>
                    <TabButton label="Görsel" isActive={activeTab === 'image'} onClick={() => setActiveTab('image')}>
                        <PhotoIcon />
                    </TabButton>
                     <TabButton label="Video" isActive={activeTab === 'video'} onClick={() => setActiveTab('video')}>
                        <VideoCameraIcon />
                    </TabButton>
                </div>
            </div>

            <div className="space-y-4">
                {activeTab !== 'video' && (
                    <div>
                        <label htmlFor="analysis-type" className="block text-sm font-medium text-gray-300 mb-2">Analiz Türü</label>
                        <select
                            id="analysis-type"
                            value={analysisType}
                            onChange={(e) => setAnalysisType(e.target.value as AnalysisType)}
                            disabled={isLoading}
                            className="w-full p-3 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/5 transition duration-150 ease-in-out text-base text-gray-100 placeholder:text-gray-500"
                        >
                            <option className="bg-gray-800 text-gray-100" value="fact_check">Kanıt Odaklı Doğruluk Analizi</option>
                            <option className="bg-gray-800 text-gray-100" value="bias">Taraflılık Analizi</option>
                            <option className="bg-gray-800 text-gray-100" value="propaganda">Propaganda Tespiti</option>
                        </select>
                    </div>
                )}


                {activeTab === 'text' && (
                     <textarea
                        id="news-text-only"
                        rows={10}
                        className="w-full p-4 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/5 transition duration-150 ease-in-out text-base placeholder:text-gray-500"
                        placeholder="Haber makalesinin tam metnini buraya yapıştırın..."
                        value={newsText}
                        onChange={(e) => setNewsText(e.target.value)}
                        disabled={isLoading}
                    />
                )}
                {activeTab === 'url' && (
                    <input
                        id="news-url"
                        type="url"
                        className="w-full p-4 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/5 transition duration-150 ease-in-out text-base placeholder:text-gray-500"
                        placeholder="https://ornek.com/haber-makalesi"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        disabled={isLoading}
                    />
                )}
                {activeTab === 'image' && (
                    <div className="space-y-4">
                        <ImageUploader 
                            imageFile={imageFile} 
                            setImageFile={setImageFile}
                            setImageBase64={setImageBase64}
                            setImageMimeType={setImageMimeType}
                            disabled={isLoading} 
                        />
                         {analysisType === 'fact_check' && (
                            <div className="relative flex items-start p-3 bg-white/5 rounded-lg border border-white/10">
                                <div className="flex h-6 items-center">
                                    <input
                                        id="visual-authenticity"
                                        aria-describedby="visual-authenticity-description"
                                        name="visual-authenticity"
                                        type="checkbox"
                                        checked={checkForVisualAuthenticity}
                                        onChange={(e) => setCheckForVisualAuthenticity(e.target.checked)}
                                        disabled={isLoading}
                                        className="h-4 w-4 rounded border-gray-500 text-blue-600 focus:ring-blue-600 bg-transparent"
                                    />
                                </div>
                                <div className="ml-3 text-sm leading-6">
                                    <label htmlFor="visual-authenticity" className="font-medium text-gray-200">
                                        Görsel Orijinalliği Analizi
                                    </label>
                                    <p id="visual-authenticity-description" className="text-gray-400 text-xs">
                                        Görselde manipülasyon (photoshop) veya yapay zeka tarafından üretilme izleri ara.
                                    </p>
                                </div>
                            </div>
                        )}
                        <textarea
                            id="news-text-with-image"
                            rows={6}
                            className="w-full p-4 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/5 transition duration-150 ease-in-out text-base placeholder:text-gray-500"
                            placeholder="Görselle ilgili haber metnini buraya yapıştırın..."
                            value={newsText}
                            onChange={(e) => setNewsText(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>
                )}
                {activeTab === 'video' && (
                    <div className="space-y-4">
                        <VideoUploader 
                            videoFile={videoFile} 
                            setVideoFile={setVideoFile}
                            setVideoBase64={setVideoBase64}
                            setVideoMimeType={setVideoMimeType}
                            disabled={isLoading} 
                        />
                        <textarea
                            id="video-prompt"
                            rows={4}
                            className="w-full p-4 border border-white/10 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/5 transition duration-150 ease-in-out text-base placeholder:text-gray-500"
                            placeholder="Video hakkında neyi analiz etmek istersiniz? Örneğin: 'Bu videoyu özetle.' veya 'Videodaki ana argümanlar nelerdir?'"
                            value={newsText}
                            onChange={(e) => setNewsText(e.target.value)}
                            disabled={isLoading}
                        />
                    </div>
                )}
            </div>
            
            <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                    type="button"
                    onClick={onClear}
                    disabled={isLoading || isClearDisabled}
                    className="w-full sm:w-auto px-6 py-2.5 text-sm font-semibold text-gray-300 bg-white/5 border border-white/10 rounded-md shadow-sm hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                    Temizle
                </button>
                <button
                    type="button"
                    onClick={onAnalyze}
                    disabled={isLoading || isAnalyzeDisabled}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-blue-600 border border-transparent rounded-md shadow-lg shadow-blue-500/30 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 dark:focus:ring-offset-gray-800 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                    <MagicIcon />
                    {isLoading ? 'Analiz ediliyor...' : 'Analiz Et'}
                </button>
            </div>
        </div>
    );
};

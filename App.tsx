import React, { useState, useEffect } from 'react';
import { AppState, AppStep, FileType } from './types';
import { analyzeFit, generateTryOnImage } from './services/geminiService';
import { Button } from './components/Button';
import { UploadArea } from './components/UploadArea';
import { StarRating } from './components/StarRating';
import { 
  Shirt, 
  User, 
  ArrowRight, 
  Sparkles, 
  RotateCcw, 
  Share2, 
  Download, 
  CheckCircle2,
  ChevronLeft
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>({
    step: AppStep.ONBOARDING,
    userImage: null,
    clothImage: null,
    generatedImage: null,
    analysis: null,
    isProcessing: false,
    error: null,
  });

  const handleFileSelect = (base64: string, type: FileType) => {
    setState(prev => ({
      ...prev,
      [type === FileType.USER ? 'userImage' : 'clothImage']: base64
    }));
  };

  const startAnalysis = async () => {
    if (!state.userImage || !state.clothImage) return;

    setState(prev => ({ ...prev, step: AppStep.PROCESSING, isProcessing: true, error: null }));

    try {
      // Run both analysis and image generation in parallel
      const [analysisResult, imageResult] = await Promise.all([
        analyzeFit(state.userImage, state.clothImage),
        generateTryOnImage(state.userImage, state.clothImage)
      ]);

      setState(prev => ({
        ...prev,
        analysis: analysisResult,
        generatedImage: imageResult,
        step: AppStep.RESULT,
        isProcessing: false
      }));
    } catch (err) {
      console.error(err);
      setState(prev => ({
        ...prev,
        step: AppStep.UPLOAD_CLOTH, // Go back to last step
        isProcessing: false,
        error: "분석 생성에 실패했습니다. API 키를 확인하거나 다른 사진으로 시도해주세요."
      }));
    }
  };

  const resetApp = () => {
    setState({
      step: AppStep.ONBOARDING,
      userImage: null,
      clothImage: null,
      generatedImage: null,
      analysis: null,
      isProcessing: false,
      error: null
    });
  };

  const goBack = () => {
    if (state.step > AppStep.ONBOARDING) {
        setState(prev => ({ ...prev, step: prev.step - 1 }));
    }
  };

  // --- Views ---

  const renderOnboarding = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] text-center p-6 space-y-8 animate-fade-in">
      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900">
          Fit<span className="text-blue-600">Checker</span>
        </h1>
        <p className="text-lg text-gray-500 max-w-md mx-auto">
          나만의 AI 피팅룸. 두 장의 사진으로 완벽한 핏을 확인하세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-3xl">
        {[
          { icon: User, text: "1. 전신 사진 업로드" },
          { icon: Shirt, text: "2. 의류 사진 업로드" },
          { icon: Sparkles, text: "3. 가상 피팅 결과 확인" }
        ].map((item, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center gap-3">
            <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center text-blue-600">
              <item.icon size={24} />
            </div>
            <p className="font-semibold text-gray-700">{item.text}</p>
          </div>
        ))}
      </div>

      <Button onClick={() => setState(prev => ({ ...prev, step: AppStep.UPLOAD_USER }))} className="px-12 py-4 text-lg mt-8">
        피팅 시작하기 <ArrowRight className="ml-2" size={20} />
      </Button>
    </div>
  );

  const renderUploadStep = () => {
    const isUserStep = state.step === AppStep.UPLOAD_USER;
    return (
      <div className="flex flex-col max-w-2xl mx-auto min-h-[80vh] justify-center p-6 animate-fade-in">
        <div className="mb-8 flex items-center justify-between">
           <button onClick={goBack} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
               <ChevronLeft size={24} />
           </button>
           <h2 className="text-2xl font-bold">
            {isUserStep ? "전신 사진 업로드" : "의류 사진 업로드"}
           </h2>
           <div className="w-8"></div> {/* Spacer */}
        </div>
        
        <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 mb-6">
           <UploadArea
            label={isUserStep ? "전신 사진" : "의류 사진"}
            subLabel={isUserStep ? "밝은 조명에서 촬영된 전신 사진" : "제품의 정면 사진"}
            previewImage={isUserStep ? state.userImage : state.clothImage}
            onFileSelect={(base64) => handleFileSelect(base64, isUserStep ? FileType.USER : FileType.CLOTH)}
          />
        </div>

        <div className="space-y-4">
           {isUserStep ? (
               <Button 
                fullWidth 
                disabled={!state.userImage}
                onClick={() => setState(prev => ({ ...prev, step: AppStep.UPLOAD_CLOTH }))}
               >
                 다음 단계
               </Button>
           ) : (
               <Button 
                fullWidth 
                disabled={!state.clothImage}
                onClick={startAnalysis}
               >
                 <Sparkles className="mr-2" size={18} /> 가상 피팅 시작
               </Button>
           )}
        </div>
      </div>
    );
  };

  const renderProcessing = () => (
    <div className="flex flex-col items-center justify-center min-h-[80vh] p-6 text-center animate-pulse">
      <div className="relative w-24 h-24 mb-8">
         <div className="absolute inset-0 border-4 border-gray-100 rounded-full"></div>
         <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
         <Sparkles className="absolute inset-0 m-auto text-blue-600" size={32} />
      </div>
      <h3 className="text-2xl font-bold text-gray-900 mb-2">가상 피팅 생성 중...</h3>
      <p className="text-gray-500">AI가 가상 착용 이미지를 생성하고 핏을 분석하고 있습니다.</p>
    </div>
  );

  const renderResult = () => {
    if (!state.analysis || !state.generatedImage) return null;
    
    // Data for charts
    const data = [
      { name: 'Match', value: state.analysis.overallMatch * 20, color: '#2563eb' },
      { name: 'Gap', value: 100 - (state.analysis.overallMatch * 20), color: '#e5e7eb' },
    ];

    return (
      <div className="max-w-6xl mx-auto p-4 md:p-8 animate-fade-in pb-20">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold flex items-center gap-2">
                <CheckCircle2 className="text-green-500" />
                가상 피팅 결과
            </h2>
            <div className="flex gap-2">
                <button className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full">
                    <Share2 size={20} />
                </button>
                 <button className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-full">
                    <Download size={20} />
                </button>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Main Generated Image (Hero) */}
            <div className="lg:col-span-7 space-y-4">
                <div className="bg-gray-900 rounded-3xl overflow-hidden shadow-2xl relative aspect-[3/4]">
                    <img 
                      src={state.generatedImage} 
                      alt="Virtual Try-On Result" 
                      className="w-full h-full object-cover" 
                    />
                    <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
                        <Sparkles size={16} className="text-yellow-400" /> AI 생성 이미지
                    </div>
                </div>
                
                {/* References */}
                <div className="flex gap-4 overflow-x-auto pb-2">
                    <div className="flex-none w-24 h-32 rounded-xl overflow-hidden border border-gray-200 relative group">
                        <img src={state.userImage!} alt="Original User" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                        <span className="absolute bottom-1 left-1 text-[10px] bg-black/50 text-white px-1.5 py-0.5 rounded">나 (원본)</span>
                    </div>
                     <div className="flex-none w-24 h-32 rounded-xl overflow-hidden border border-gray-200 relative group">
                        <img src={state.clothImage!} alt="Original Cloth" className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" />
                        <span className="absolute bottom-1 left-1 text-[10px] bg-black/50 text-white px-1.5 py-0.5 rounded">의류 (원본)</span>
                    </div>
                </div>
            </div>

            {/* Right: Analysis & Metrics */}
            <div className="lg:col-span-5 space-y-6">
                 <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                    <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                         AI 스타일리스트 코멘트
                    </h3>
                    <p className="text-gray-600 leading-relaxed italic border-l-4 border-blue-500 pl-4 py-1">
                        "{state.analysis.comment}"
                    </p>
                </div>

                <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col sm:flex-row items-center gap-6">
                    <div className="w-32 h-32 relative flex-none">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={55}
                                    startAngle={90}
                                    endAngle={-270}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-2xl font-bold text-blue-600">{state.analysis.overallMatch * 20}%</span>
                            <span className="text-[10px] text-gray-400 uppercase">일치도</span>
                        </div>
                    </div>
                    <div className="flex-1 w-full space-y-4">
                        <StarRating label="어깨 핏" rating={state.analysis.shoulderFit} />
                        <StarRating label="기장 / 길이감" rating={state.analysis.lengthFit} />
                        <StarRating label="전체적인 조화" rating={state.analysis.overallMatch} />
                    </div>
                </div>

                <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                     <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                        <Sparkles size={16} /> 스타일리스트 팁
                     </h3>
                     <p className="text-blue-800 text-sm">
                        {state.analysis.recommendation}
                     </p>
                </div>

                <Button variant="outline" fullWidth onClick={resetApp} className="mt-4 py-4">
                    <RotateCcw size={18} className="mr-2" /> 다른 옷 입어보기
                </Button>
            </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <header className="h-16 bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-gray-100 flex items-center justify-between px-6">
        <div className="flex items-center gap-2 font-bold text-xl cursor-pointer" onClick={resetApp}>
            Fit<span className="text-blue-600">Checker</span>
        </div>
        {state.step > AppStep.ONBOARDING && (
            <div className="text-xs font-medium px-3 py-1 bg-gray-100 rounded-full text-gray-500">
                {state.step} / 4 단계
            </div>
        )}
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto">
        {state.error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl m-6 text-center">
                {state.error}
                <button 
                  onClick={() => setState(s => ({...s, error: null}))}
                  className="ml-4 font-bold hover:underline"
                >닫기</button>
            </div>
        )}

        {state.step === AppStep.ONBOARDING && renderOnboarding()}
        {(state.step === AppStep.UPLOAD_USER || state.step === AppStep.UPLOAD_CLOTH) && renderUploadStep()}
        {state.step === AppStep.PROCESSING && renderProcessing()}
        {state.step === AppStep.RESULT && renderResult()}
      </main>
      
      <footer className="py-6 text-center text-gray-400 text-sm">
        <p>© 2025 FitChecker AI. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default App;
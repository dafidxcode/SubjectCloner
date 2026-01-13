
import React, { useState } from 'react';
import { 
  Upload, 
  Dna, 
  Sparkles, 
  Video, 
  Image as ImageIcon, 
  ChevronRight, 
  CheckCircle2, 
  Loader2,
  Copy,
  PlusCircle,
  Maximize,
  Square,
  ExternalLink,
  Download,
  AlertCircle,
  Facebook
} from 'lucide-react';
import { AnalysisStatus, CharacterProfile, GeneratedAsset } from './types';
import { analyzeCharacter, generateImageWithNanoBanana, generateVideoWithVeo3 } from './services/geminiService';

const WhatsAppIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

const App: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [profile, setProfile] = useState<CharacterProfile | null>(null);
  const [assets, setAssets] = useState<GeneratedAsset[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedRatio, setSelectedRatio] = useState<"1:1" | "9:16">("9:16");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleError = async (error: any) => {
    console.error(error);
    const msg = error.message || String(error);
    if (msg.includes("403") || msg.includes("permission")) {
      setErrorMessage("Model Berbayar Terdeteksi: Fitur video memerlukan API Key dengan penagihan (billing) aktif. Gunakan Flash Image untuk gratis.");
    } else {
      setErrorMessage(msg);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setFilePreview(reader.result as string);
      reader.readAsDataURL(selected);
      setStatus(AnalysisStatus.IDLE);
      setProfile(null);
      setErrorMessage(null);
    }
  };

  const handleAnalyze = async () => {
    if (!filePreview || !file) return;
    setStatus(AnalysisStatus.ANALYZING);
    setErrorMessage(null);
    try {
      const base64 = filePreview.split(',')[1];
      const result = await analyzeCharacter(base64, file.type);
      setProfile(result);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (error) {
      setStatus(AnalysisStatus.ERROR);
      await handleError(error);
    }
  };

  const handleGenerateImage = async () => {
    if (!profile) return;
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const url = await generateImageWithNanoBanana(profile.nanoBananaPrompt, selectedRatio);
      setAssets(prev => [{ type: 'image', url, timestamp: Date.now() }, ...prev]);
    } catch (err) {
      await handleError(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!profile) return;
    setIsGenerating(true);
    setErrorMessage(null);
    try {
      const veoRatio = selectedRatio === "1:1" ? "16:9" : "9:16";
      const url = await generateVideoWithVeo3(profile.veo3Prompt, veoRatio, filePreview!);
      setAssets(prev => [{ type: 'video', url, timestamp: Date.now() }, ...prev]);
    } catch (err) {
      await handleError(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const openInNewTab = (url: string) => {
    window.open(url, '_blank');
  };

  return (
    <div className="min-h-screen pb-28">
      {/* Header */}
      <nav className="sticky top-0 z-50 glass border-b border-white/5 px-6 py-4 flex justify-between items-center mb-8">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center neon-glow">
            <Dna className="text-white w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
            Subject Cloner
          </h1>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Left Column: Input & Settings */}
        <div className="lg:col-span-5 space-y-6">
          {errorMessage && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
              <div className="space-y-1">
                <p className="text-xs text-red-200 font-medium">{errorMessage}</p>
              </div>
            </div>
          )}

          <div className="glass rounded-3xl p-6 space-y-6">
            <div className="flex items-center gap-2 text-indigo-400">
              <Upload className="w-5 h-5" />
              <h2 className="font-semibold">Reference Source</h2>
            </div>
            
            <div className={`relative aspect-square rounded-2xl border-2 border-dashed ${filePreview ? 'border-transparent' : 'border-white/10'} overflow-hidden group transition-all`}>
              {filePreview ? (
                <>
                  <img src={filePreview} className="w-full h-full object-cover" alt="Source" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <label className="cursor-pointer bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 hover:bg-white/20 transition-all">
                      Change Source
                      <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
                    </label>
                  </div>
                </>
              ) : (
                <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all">
                  <PlusCircle className="w-12 h-12 text-white/20 mb-4" />
                  <span className="text-white/40 text-sm px-4 text-center">Upload Image or Video</span>
                  <input type="file" className="hidden" accept="image/*,video/*" onChange={handleFileChange} />
                </label>
              )}
            </div>

            <div className="space-y-3">
              <label className="text-xs font-bold text-white/40 uppercase tracking-widest px-1">Output Aspect Ratio</label>
              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setSelectedRatio("1:1")}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${selectedRatio === '1:1' ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                >
                  <Square className="w-4 h-4" />
                  <span className="text-sm font-medium">1:1 Square</span>
                </button>
                <button 
                  onClick={() => setSelectedRatio("9:16")}
                  className={`flex items-center justify-center gap-2 py-3 rounded-xl border transition-all ${selectedRatio === '9:16' ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                >
                  <Maximize className="w-4 h-4" />
                  <span className="text-sm font-medium">9:16 Portrait</span>
                </button>
              </div>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={!filePreview || status === AnalysisStatus.ANALYZING}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg"
            >
              {status === AnalysisStatus.ANALYZING ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Sequencing...</>
              ) : (
                <><Sparkles className="w-5 h-5" /> Extract DNA</>
              )}
            </button>
          </div>

          {profile && (
            <div className="glass rounded-3xl p-6 space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="flex items-center gap-2 text-indigo-400">
                <CheckCircle2 className="w-5 h-5" />
                <h2 className="font-semibold text-sm">DNA Extraction Complete</h2>
              </div>
              <div className="space-y-4 text-sm">
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-white/40 uppercase text-[10px] font-bold mb-1">Traits</p>
                  <p className="text-white/80 leading-relaxed text-xs">{profile.physicalTraits}</p>
                </div>
                <div className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <p className="text-white/40 uppercase text-[10px] font-bold mb-1">Style</p>
                  <p className="text-white/80 leading-relaxed text-xs">{profile.style}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Console */}
        <div className="lg:col-span-7 space-y-6">
          {profile ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="glass rounded-3xl p-6 border-l-4 border-l-orange-500 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <ImageIcon className="text-orange-400 w-5 h-5" />
                      <button onClick={() => copyToClipboard(profile.nanoBananaPrompt)} className="p-1 hover:bg-white/10 rounded"><Copy className="w-3 h-3 text-white/40" /></button>
                    </div>
                    <h3 className="font-bold text-sm mb-2">Flash Image Engine</h3>
                    <p className="text-[10px] text-white/50 mb-4 line-clamp-3 italic">{profile.nanoBananaPrompt}</p>
                  </div>
                  <button 
                    onClick={handleGenerateImage} 
                    disabled={isGenerating}
                    className="w-full py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 rounded-xl border border-orange-500/20 transition-all font-bold text-xs flex items-center justify-center gap-2"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Clone Image"}
                  </button>
                </div>

                <div className="glass rounded-3xl p-6 border-l-4 border-l-indigo-500 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Video className="text-indigo-400 w-5 h-5" />
                      <button onClick={() => copyToClipboard(profile.veo3Prompt)} className="p-1 hover:bg-white/10 rounded"><Copy className="w-3 h-3 text-white/40" /></button>
                    </div>
                    <h3 className="font-bold text-sm mb-2">Flash Video Engine</h3>
                    <p className="text-[10px] text-white/50 mb-4 line-clamp-3 italic">{profile.veo3Prompt}</p>
                  </div>
                  <button 
                    onClick={handleGenerateVideo} 
                    disabled={isGenerating}
                    className="w-full py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/20 transition-all font-bold text-xs flex items-center justify-center gap-2"
                  >
                    {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : "Clone Video"}
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="font-semibold text-white/60 px-2 flex items-center gap-2">Output Gallery</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {assets.map((asset) => (
                    <div key={asset.timestamp} className={`relative bg-white/5 rounded-2xl overflow-hidden group border border-white/5 ${selectedRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-square'}`}>
                      {asset.type === 'image' ? (
                        <img src={asset.url} className="w-full h-full object-cover" />
                      ) : (
                        <video src={asset.url} className="w-full h-full object-cover" controls autoPlay loop muted playsInline />
                      )}
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center gap-2">
                        <button onClick={() => openInNewTab(asset.url)} className="p-2 bg-white/10 rounded-full"><ExternalLink className="w-4 h-4" /></button>
                        <a href={asset.url} download className="p-2 bg-indigo-600 rounded-full"><Download className="w-4 h-4" /></a>
                      </div>
                    </div>
                  ))}
                  {isGenerating && (
                    <div className={`bg-white/5 border border-white/10 border-dashed rounded-2xl flex flex-col items-center justify-center gap-2 ${selectedRatio === '9:16' ? 'aspect-[9/16]' : 'aspect-square'}`}>
                      <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                      <p className="text-[10px] uppercase font-bold text-white/40">Synthesizing...</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full min-h-[400px] glass rounded-3xl flex flex-col items-center justify-center text-center p-8 border-dashed border-2 border-white/5">
              <Sparkles className="w-12 h-12 text-white/10 mb-4" />
              <p className="text-sm text-white/30">Extract DNA to start cloning.</p>
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="fixed bottom-0 inset-x-0 glass border-t border-white/5 px-6 py-4 flex items-center justify-center gap-8 z-40 bg-black/80 backdrop-blur-xl">
        <a 
          href="https://whatsapp.com/channel/0029VbC28oZ9sBHzgs0plp3b/119" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 group"
        >
          <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-white transition-all">
            <WhatsAppIcon className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-white/60 group-hover:text-white">join komunitas</span>
        </a>
        
        <div className="w-px h-4 bg-white/10"></div>

        <a 
          href="https://FB.com/dafidxcode" 
          target="_blank" 
          rel="noopener noreferrer"
          className="flex items-center gap-2 group"
        >
          <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-all">
            <Facebook className="w-5 h-5" />
          </div>
          <span className="text-sm font-medium text-white/60 group-hover:text-white">dafidxcode</span>
        </a>
      </footer>
    </div>
  );
};

export default App;

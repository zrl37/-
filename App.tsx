
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Download, 
  ChevronLeft,
  ChevronRight,
  FileText,
  Loader2,
  Image as ImageIcon,
  Package,
  ChevronDown,
  DownloadCloud
} from 'lucide-react';
import { toJpeg } from 'html-to-image';
import JSZip from 'jszip';
import { CardContent, CardStyle } from './types';
import InputPanel from './components/InputPanel';
import PreviewCanvas from './components/PreviewCanvas';
import GlobalControls from './components/GlobalControls';

const DEFAULT_STYLE: CardStyle = {
  bgColor: '#000000',
  titleColor: '#FF3D00',
  bodyColor: '#FFFFFF',
  aspectRatio: '3:4',
  chaosFactor: 40,
};

const App: React.FC = () => {
  const [cards, setCards] = useState<CardContent[]>([
    { 
      id: '1', 
      title: '好吧好吧', 
      body: '我觉得这个观点有点偏激了葡萄是紫色的 但派大星和海绵宝宝一起去抓水母了而且依古比古的毯子好像是红色的打碎后加入蒜末爆香一道老人孩子都爱吃的菜就做好了我抽象？？我不认同这个观点，鲁智深在三打白骨精时就不应该骑共享单车，因为强扭的瓜，很容易会产生契可尼效应，非常不利于红酒的发酵。我又要说了，挺好看的但是有点难看，不过也是挺好看的，可惜对我来说是比较难看，只是太好看了没体现出难看的感觉，所以相对好看来说有点难看，总体来说还是好看，美中不足就是难看了点，不过也不影响我的好看',
      bgColor: '#000000',
      aspectRatio: '3:4',
      chaosFactor: 40,
      titleColor: '#FF3D00',
      bodyColor: '#FFFFFF',
      titleSize: 90,
      bodySize: 22,
      titleRotate: -3
    }
  ]);
  
  const [activeCardId, setActiveCardId] = useState<string | null>(cards[0]?.id || null);
  const [exportMode, setExportMode] = useState<'zip' | 'single' | 'separate' | null>(null);
  const [isExportMenuOpen, setIsExportMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeIndex = useMemo(() => {
    const idx = cards.findIndex(c => c.id === activeCardId);
    return idx === -1 ? 0 : idx;
  }, [cards, activeCardId]);

  const activeCard = cards[activeIndex] || cards[0];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsExportMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleExportZip = async () => {
    if (cards.length === 0) return;
    setExportMode('zip');
    setIsExportMenuOpen(false);
    
    try {
      const zip = new JSZip();
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const element = document.getElementById(`export-card-${card.id}`);
        if (element) {
          const dataUrl = await toJpeg(element, { 
            quality: 0.95,
            pixelRatio: 3, 
            backgroundColor: card.bgColor || '#000000',
            cacheBust: true,
          });
          const base64Data = dataUrl.split(',')[1];
          zip.file(`card-${i + 1}-${card.title.replace(/<[^>]*>/g, '').slice(0, 10)}.jpg`, base64Data, { base64: true });
        }
      }
      
      const content = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(content);
      link.download = `impact-cards-batch-${new Date().getTime()}.zip`;
      link.click();
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出失败：' + (error instanceof Error ? error.message : '未知错误'));
    } finally {
      setExportMode(null);
    }
  };

  const handleExportAllSeparate = async () => {
    if (cards.length === 0) return;
    setExportMode('separate');
    setIsExportMenuOpen(false);

    try {
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const element = document.getElementById(`export-card-${card.id}`);
        if (element) {
          const dataUrl = await toJpeg(element, { 
            quality: 0.95,
            pixelRatio: 3, 
            backgroundColor: card.bgColor || '#000000',
            cacheBust: true,
          });
          
          const link = document.createElement('a');
          const safeTitle = card.title.replace(/<[^>]*>/g, '').slice(0, 15).replace(/[\\/:*?"<>|]/g, '');
          link.download = `impact-card-${i + 1}-${safeTitle || 'untitled'}.jpg`;
          link.href = dataUrl;
          link.click();
          await new Promise(resolve => setTimeout(resolve, 400));
        }
      }
    } catch (error) {
      console.error('Batch export failed:', error);
      alert('逐张导出失败，请检查浏览器“多文件下载”权限。');
    } finally {
      setExportMode(null);
    }
  };

  const handleExportCurrent = async () => {
    if (!activeCard) return;
    setExportMode('single');
    setIsExportMenuOpen(false);

    try {
      const element = document.getElementById(`export-card-${activeCard.id}`);
      if (element) {
        const dataUrl = await toJpeg(element, { 
          quality: 0.95,
          pixelRatio: 3, 
          backgroundColor: activeCard.bgColor || '#000000',
          cacheBust: true,
        });
        
        const link = document.createElement('a');
        const safeTitle = activeCard.title.replace(/<[^>]*>/g, '').slice(0, 15).replace(/[\\/:*?"<>|]/g, '');
        link.download = `impact-card-${activeIndex + 1}-${safeTitle || 'untitled'}.jpg`;
        link.href = dataUrl;
        link.click();
      }
    } catch (error) {
      console.error('Export failed:', error);
      alert('导出图片失败，请重试。');
    } finally {
      setExportMode(null);
    }
  };

  const updateCard = (id: string, updates: Partial<CardContent>) => {
    setCards(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  const updateAllCards = (updates: Partial<CardContent>) => {
    setCards(prev => prev.map(c => ({ ...c, ...updates })));
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveCardId(cards[activeIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (activeIndex < cards.length - 1) {
      setActiveCardId(cards[activeIndex + 1].id);
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-white overflow-hidden relative">
      {/* Exporting Progress Overlay */}
      {exportMode && (
        <div className="absolute inset-0 z-[1000] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center">
          <Loader2 className="w-16 h-16 text-[#FF3D00] animate-spin mb-6" />
          <h2 className="text-xl font-black uppercase tracking-[0.4em]">
            {exportMode === 'zip' ? '正在打包导出 ZIP' : exportMode === 'separate' ? '正在逐张导出 JPG' : '正在渲染当前图片'}
          </h2>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em] mt-4 text-center px-10">
            {exportMode === 'separate' ? '如浏览器提示权限请求，请点击“允许”以继续下载。' : '请勿关闭页面，系统正在渲染高清画质...'}
          </p>
        </div>
      )}

      {/* Hidden Render Targets for Exporting */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0, pointerEvents: 'none' }}>
        {cards.map(card => (
          <div key={card.id} id={`export-card-${card.id}`}>
            <PreviewCanvas card={card} isActive={false} isExport={true} onUpdateCard={() => {}} />
          </div>
        ))}
      </div>

      {/* Sidebar Left: Batch Input Only */}
      <div className="w-[400px] border-r border-white/5 flex flex-col bg-[#0a0a0a] z-20 shadow-2xl select-none">
        <div className="p-6 border-b border-white/5">
             <div className="flex items-center gap-3">
               <div className="w-10 h-10 bg-[#FF3D00]/10 rounded-xl flex items-center justify-center text-[#FF3D00]">
                 <FileText size={20} />
               </div>
               <div>
                 <h2 className="text-xs font-black uppercase tracking-[0.2em]">西西红柿卡片批量编辑器</h2>
                 <p className="text-[10px] text-gray-600 font-bold uppercase mt-1">Batch Card Creator</p>
               </div>
             </div>
        </div>

        <div className="flex-1 overflow-hidden">
          <InputPanel 
            cards={cards} 
            setCards={setCards} 
            onSelect={setActiveCardId}
            defaultStyle={DEFAULT_STYLE}
          />
        </div>
      </div>

      {/* Main View: Canvas (Carousel) */}
      <div className="flex-1 bg-[#050505] relative flex flex-col items-center justify-center overflow-hidden">
        <header className="absolute top-0 w-full max-w-5xl flex justify-between items-center p-8 z-30 select-none">
          <div className="flex items-center gap-4"></div>
          
          <div className="relative" ref={menuRef}>
            <button 
              onClick={() => setIsExportMenuOpen(!isExportMenuOpen)}
              disabled={!!exportMode || cards.length === 0}
              className="group flex items-center gap-3 px-8 py-3 bg-[#FF3D00] text-white font-black uppercase text-xs rounded-full hover:bg-[#ff5722] transition-all shadow-xl hover:shadow-[#FF3D00]/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download size={16} />
              导出内容
              <ChevronDown size={14} className={`transition-transform duration-300 ${isExportMenuOpen ? 'rotate-180' : ''}`} />
            </button>

            {isExportMenuOpen && (
              <div className="absolute right-0 mt-4 w-72 bg-black/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl z-[100] overflow-hidden animate-in fade-in slide-in-from-top-4 duration-200">
                <div className="p-2 space-y-1">
                  <button
                    onClick={handleExportCurrent}
                    className="w-full flex items-center gap-3 p-4 text-left rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
                      <ImageIcon size={18} />
                    </div>
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-widest text-white">当前页面</div>
                      <div className="text-[9px] font-bold text-gray-500 uppercase mt-0.5">下载单张高清 JPG</div>
                    </div>
                  </button>
                  <div className="h-px bg-white/5 mx-2" />
                  <button
                    onClick={handleExportAllSeparate}
                    className="w-full flex items-center gap-3 p-4 text-left rounded-xl hover:bg-white/5 transition-colors group"
                  >
                    <div className="w-10 h-10 bg-white/5 rounded-lg flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
                      <DownloadCloud size={18} />
                    </div>
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-widest text-white">批量导出 (逐张下载)</div>
                      <div className="text-[9px] font-bold text-gray-500 uppercase mt-0.5">直接保存所有图片</div>
                    </div>
                  </button>
                  <button
                    onClick={handleExportZip}
                    className="w-full flex items-center gap-3 p-4 text-left rounded-xl hover:bg-[#FF3D00]/10 transition-colors group"
                  >
                    <div className="w-10 h-10 bg-[#FF3D00]/10 rounded-lg flex items-center justify-center text-[#FF3D00]">
                      <Package size={18} />
                    </div>
                    <div>
                      <div className="text-[11px] font-black uppercase tracking-widest text-white group-hover:text-[#FF3D00] transition-colors">批量打包 (ZIP)</div>
                      <div className="text-[9px] font-bold text-gray-500 uppercase mt-0.5">压缩包导出所有卡片</div>
                    </div>
                  </button>
                </div>
              </div>
            )}
          </div>
        </header>

        <div className="flex items-center justify-center w-full h-full px-12 relative">
            <button 
                onClick={handlePrev}
                disabled={activeIndex === 0}
                className={`absolute left-8 p-4 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm border border-white/10 transition-all z-40 select-none ${activeIndex === 0 ? 'opacity-0 pointer-events-none' : 'hover:scale-110 active:scale-95'}`}
            >
                <ChevronLeft size={32} />
            </button>

            <div className="relative z-10">
                {activeCard ? (
                    <PreviewCanvas 
                        card={activeCard}
                        isActive={true}
                        onUpdateCard={updateCard}
                    />
                ) : (
                  <div className="w-[540px] aspect-[3/4] bg-white/5 rounded-2xl border border-dashed border-white/10 flex items-center justify-center text-gray-500 text-xs font-black uppercase tracking-widest select-none">
                    等待内容输入...
                  </div>
                )}
            </div>

             <button 
                onClick={handleNext}
                disabled={activeIndex === cards.length - 1}
                className={`absolute right-8 p-4 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-sm border border-white/10 transition-all z-40 select-none ${activeIndex === cards.length - 1 ? 'opacity-0 pointer-events-none' : 'hover:scale-110 active:scale-95'}`}
            >
                <ChevronRight size={32} />
            </button>
            
            <div className="absolute bottom-8 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 bg-black/50 px-4 py-2 rounded-full border border-white/5 select-none">
                Page {activeIndex + 1} / {cards.length}
            </div>
        </div>
      </div>

      <div className="w-[340px] border-l border-white/5 flex flex-col bg-[#0a0a0a] z-20 shadow-2xl overflow-y-auto select-none">
        {activeCard ? (
          <GlobalControls 
            activeCard={activeCard}
            onUpdateCard={updateCard}
            onUpdateAllCards={updateAllCards}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500 text-xs">请生成或选择页面</div>
        )}
      </div>
    </div>
  );
};

export default App;

import React, { useState, useEffect } from 'react';
import { CardContent, AspectRatio } from '../types';
import { Maximize, Wind, Layers, MousePointer2, RotateCcw, Type, Palette, Highlighter, Trash2, Info } from 'lucide-react';

interface GlobalControlsProps {
  activeCard: CardContent;
  onUpdateCard: (id: string, updates: Partial<CardContent>) => void;
  onUpdateAllCards: (updates: Partial<CardContent>) => void;
}

const PRESET_THEMES = [
  // --- 保留的高对比度/冲击力系列 ---
  { bg: '#000000', title: '#FF3D00', body: '#FFFFFF', name: '经典红黑' },
  { bg: '#000000', title: '#CCFF00', body: '#FFFFFF', name: '酸性视觉' },
  { bg: '#050505', title: '#FF007A', body: '#00F0FF', name: '午夜赛博' },
  { bg: '#000000', title: '#00A3FF', body: '#FFFFFF', name: '科技深蓝' },
  
  // --- 保留的极简与清新系列 ---
  { bg: '#FFFFFF', title: '#000000', body: '#333333', name: '纯净极简' },
  { bg: '#E0F2F1', title: '#00897B', body: '#263238', name: '薄荷盐' },
  { bg: '#F0F9FF', title: '#0EA5E9', body: '#0F172A', name: '海盐苏打' },
  { bg: '#FFF5F7', title: '#F472B6', body: '#4A5568', name: '和风樱花' },
];

const ControlGroup: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="space-y-3">
    <label className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">{label}</label>
    {children}
  </div>
);

const GlobalControls: React.FC<GlobalControlsProps> = ({ activeCard, onUpdateCard, onUpdateAllCards }) => {
  const [isGlobalMode, setIsGlobalMode] = useState(false);
  const [selectionFontSize, setSelectionFontSize] = useState<number>(24);

  // 监听选区变化，自动获取当前选中文字的字号
  useEffect(() => {
    const handleSelectionChange = () => {
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
        // 确保是在我们的编辑器内
        const activeEl = document.activeElement;
        if (activeEl?.getAttribute('contenteditable') === 'true') {
           const node = selection.anchorNode?.parentElement;
           if (node) {
             const computed = window.getComputedStyle(node).fontSize;
             const size = parseFloat(computed);
             if (!isNaN(size)) {
               setSelectionFontSize(Math.round(size));
             }
           }
        }
      }
    };
    
    document.addEventListener('selectionchange', handleSelectionChange);
    document.addEventListener('click', handleSelectionChange);
    document.addEventListener('keyup', handleSelectionChange);
    
    return () => {
      document.removeEventListener('selectionchange', handleSelectionChange);
      document.removeEventListener('click', handleSelectionChange);
      document.removeEventListener('keyup', handleSelectionChange);
    };
  }, []);

  const updateActive = (updates: Partial<CardContent>) => {
    if (isGlobalMode) {
      onUpdateAllCards(updates);
    } else {
      onUpdateCard(activeCard.id, updates);
    }
  };

  const handleReset = () => {
    const resetValues = {
      titleSize: undefined,
      bodySize: undefined,
      titlePos: undefined,
      bodyPos: undefined,
      titleRotate: undefined,
      titleWidth: undefined,
      titleHeight: undefined,
      bodyWidth: undefined,
      bodyHeight: undefined,
      chaosFactor: 40
    };
    updateActive(resetValues);
  };

  const applySelectionStyle = (command: string, value?: string) => {
    document.execCommand('styleWithCSS', false, 'true');
    
    if (command === 'fontSize' && value) {
        const selection = window.getSelection();
        if (selection && selection.rangeCount > 0 && !selection.isCollapsed) {
            const range = selection.getRangeAt(0);
            const newSize = value + 'px';
            
            const parent = selection.anchorNode?.parentElement;
            if (parent && parent.tagName === 'SPAN' && parent.style.fontSize) {
                 parent.style.fontSize = newSize;
            } else {
                 const span = document.createElement('span');
                 span.style.fontSize = newSize;
                 try {
                     range.surroundContents(span);
                 } catch (e) {
                     console.warn('Formatting via span failed, applying partial style.');
                 }
            }
        }
    } else {
        document.execCommand(command, false, value);
    }
    
    const activeEl = document.activeElement;
    if (activeEl && activeEl.getAttribute('contenteditable') === 'true') {
        activeEl.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  const handleFontSizeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setSelectionFontSize(val);
    applySelectionStyle('fontSize', String(val));
  };

  return (
    <div className={`p-6 space-y-8 overflow-y-auto transition-colors duration-300 relative h-full ${isGlobalMode ? 'bg-[#FF3D00]/5' : ''}`}>
      {/* 模式切换开关 */}
      <div className="flex items-center justify-between mb-6 pb-6 border-b border-white/5">
        <div className="flex items-center gap-2">
            {isGlobalMode ? <Layers size={14} className="text-[#FF3D00]" /> : <MousePointer2 size={14} className="text-gray-400" />}
            <span className={`text-[10px] font-bold uppercase tracking-widest ${isGlobalMode ? 'text-[#FF3D00]' : 'text-gray-400'}`}>
                {isGlobalMode ? '全局应用模式' : '单页编辑模式'}
            </span>
        </div>
        <button 
            onClick={() => setIsGlobalMode(!isGlobalMode)}
            className={`relative w-10 h-5 rounded-full transition-colors duration-200 ease-in-out ${isGlobalMode ? 'bg-[#FF3D00]' : 'bg-white/10'}`}
        >
            <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out shadow-sm ${isGlobalMode ? 'translate-x-5' : 'translate-x-0'}`} />
        </button>
      </div>

      {/* 选中文字样式控制面板 */}
      <div className="sidebar-control p-4 bg-white/5 border border-white/10 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-white uppercase tracking-widest flex items-center gap-2">
                <Type size={14} className="text-[#FF3D00]" /> 选中文字样式
            </h3>
            <div className="group relative">
                <Info size={12} className="text-gray-600" />
                <div className="absolute right-0 top-6 w-48 p-3 bg-black border border-white/20 rounded-lg text-[10px] text-gray-400 hidden group-hover:block z-[200] shadow-xl">
                    在画布中<b>双击并选中</b>一段文字后，点击下方按钮或拖动滑块即可修改样式。
                </div>
            </div>
        </div>

        <div className="space-y-3">
             <div className="flex flex-wrap gap-2">
                {['#FF3D00', '#00A3FF', '#85FF00', '#FFFFFF', '#000000', '#FF007A', '#FDF1B8'].map(c => (
                    <button 
                        key={c}
                        onMouseDown={e => e.preventDefault()}
                        onClick={() => applySelectionStyle('foreColor', c)}
                        className="w-6 h-6 rounded-full border border-white/10 hover:scale-110 transition-transform shadow-md"
                        style={{ backgroundColor: c }}
                        title="文字颜色"
                    />
                ))}
                <label className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-500 via-purple-500 to-blue-500 cursor-pointer flex items-center justify-center hover:scale-110 transition-transform relative border border-white/10">
                    <input type="color" className="opacity-0 absolute inset-0 w-full h-full cursor-pointer" onMouseDown={e => e.preventDefault()} onChange={(e) => applySelectionStyle('foreColor', e.target.value)} />
                    <Palette size={10} className="text-white pointer-events-none" />
                </label>
            </div>
            
            <div className="flex flex-col gap-3">
                <div className="flex gap-2">
                  {['#FFEA00', '#FF3D00', 'transparent'].map(c => (
                      <button 
                          key={c}
                          onMouseDown={e => e.preventDefault()}
                          onClick={() => applySelectionStyle('hiliteColor', c)}
                          className={`w-8 h-8 rounded border border-white/10 hover:scale-110 transition-transform flex items-center justify-center ${c === 'transparent' ? 'bg-white/10' : ''}`}
                          style={{ backgroundColor: c !== 'transparent' ? c : undefined }}
                          title={c === 'transparent' ? '清除高亮' : '背景高亮'}
                      >
                          {c === 'transparent' ? <Trash2 size={12} className="text-gray-500" /> : <Highlighter size={12} className="text-black/50" />}
                      </button>
                  ))}
                  
                  <div className="flex-1 flex items-center gap-2 bg-white/5 rounded px-3 border border-white/10">
                     <span className="text-[10px] text-gray-400 font-mono w-6 text-right">{selectionFontSize}</span>
                     <input 
                       type="range" min="12" max="150" step="1"
                       value={selectionFontSize}
                       onMouseDown={e => e.stopPropagation()}
                       onChange={handleFontSizeChange}
                       className="flex-1 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                     />
                  </div>
                </div>
            </div>
        </div>
      </div>

      {/* 主题预设 */}
      <div>
        <label className="text-[10px] text-gray-500 font-bold uppercase block mb-3">快捷主题配色</label>
        <div className="grid grid-cols-4 gap-3 mb-6">
          {PRESET_THEMES.map((theme, i) => (
            <button
              key={i}
              title={theme.name}
              onClick={() => updateActive({ bgColor: theme.bg, titleColor: theme.title, bodyColor: theme.body })}
              className="group relative w-10 h-10 rounded-xl border border-white/10 transition-all hover:scale-110 flex items-center justify-center overflow-hidden shadow-lg active:scale-95"
              style={{ backgroundColor: theme.bg }}
            >
              <div className="w-3 h-3 rounded-full shadow-sm" style={{ backgroundColor: theme.title }} />
              <div className="absolute bottom-0 right-0 w-1.5 h-1.5 rounded-tl-sm" style={{ backgroundColor: theme.body }} />
            </button>
          ))}
        </div>

        <div className="space-y-4 pt-4 border-t border-white/5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">背景颜色</span>
            <input 
              type="color" value={activeCard.bgColor || '#000000'} 
              onChange={(e) => updateActive({ bgColor: e.target.value })}
              className="w-8 h-8 bg-transparent border-none p-0 cursor-pointer rounded overflow-hidden"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">标题默认色</span>
            <input 
              type="color" value={activeCard.titleColor || '#FFFFFF'} 
              onChange={(e) => updateActive({ titleColor: e.target.value })}
              className="w-8 h-8 bg-transparent border-none p-0 cursor-pointer rounded overflow-hidden"
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">正文默认色</span>
            <input 
              type="color" value={activeCard.bodyColor || '#FFFFFF'} 
              onChange={(e) => updateActive({ bodyColor: e.target.value })}
              className="w-8 h-8 bg-transparent border-none p-0 cursor-pointer rounded overflow-hidden"
            />
          </div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Maximize size={14} /> 版式格式
        </h3>
        <label className="text-[10px] text-gray-500 font-bold uppercase block mb-3">宽高比</label>
        <div className="grid grid-cols-3 gap-2 bg-black p-1 rounded-lg border border-white/10">
          {(['1:1', '3:4', '9:16'] as AspectRatio[]).map((r) => (
            <button
              key={r}
              onClick={() => updateActive({ aspectRatio: r })}
              className={`py-1.5 text-xs font-bold rounded transition-colors ${activeCard.aspectRatio === r ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-white'}`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 flex items-center gap-2">
          <Wind size={14} /> 混乱因子
        </h3>
        <div className="space-y-2">
           <div className="flex justify-between text-[10px] text-gray-500 font-bold">
             <span>严谨</span>
             <span>狂野</span>
           </div>
           <input 
             type="range" min="0" max="200" step="5"
             value={activeCard.chaosFactor ?? 40}
             onChange={(e) => updateActive({ chaosFactor: Number(e.target.value) })}
             className={`w-full ${isGlobalMode ? 'accent-[#FF3D00]' : 'accent-white'}`}
           />
           <p className="text-[10px] text-gray-500 italic mt-2 leading-relaxed">
             控制标题的随机旋转、偏移位置和间距变化。
           </p>
        </div>
      </div>

      <div className="h-px bg-white/5 my-6" />

      <div>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
            整体调整
          </h3>
          <button onClick={handleReset} className="text-[10px] text-gray-500 hover:text-white flex items-center gap-1 transition-colors">
            <RotateCcw size={10} /> 重置{isGlobalMode ? '所有' : '当前'}布局
          </button>
        </div>

        <div className="space-y-8">
          <ControlGroup label="字体缩放 (整体)">
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-[10px] text-gray-400 mb-1 font-mono">
                    <span>标题基准</span>
                    <span>{Math.round(activeCard.titleSize || 0)}px</span>
                  </div>
                  <input type="range" min="10" max="250" value={activeCard.titleSize || 85}
                    onChange={(e) => updateActive({ titleSize: Number(e.target.value) })}
                    className={`w-full ${isGlobalMode ? 'accent-[#FF3D00]' : 'accent-white'}`} />
                </div>
                <div>
                  <div className="flex justify-between text-[10px] text-gray-400 mb-1 font-mono">
                    <span>正文基准</span>
                    <span>{Math.round(activeCard.bodySize || 0)}px</span>
                  </div>
                  <input type="range" min="8" max="150" value={activeCard.bodySize || 35}
                    onChange={(e) => updateActive({ bodySize: Number(e.target.value) })}
                    className={`w-full ${isGlobalMode ? 'accent-[#FF3D00]' : 'accent-white'}`} />
                </div>
              </div>
          </ControlGroup>

          <ControlGroup label="旋转角度">
              <div className="flex justify-between text-[10px] text-gray-400 mb-1 font-mono">
                <span>标题角度</span>
                <span>{Math.round(activeCard.titleRotate || 0)}°</span>
              </div>
              <input type="range" min="-45" max="45" value={activeCard.titleRotate || 0}
                onChange={(e) => updateActive({ titleRotate: Number(e.target.value) })}
                className={`w-full ${isGlobalMode ? 'accent-[#FF3D00]' : 'accent-white'}`} />
          </ControlGroup>
        </div>
      </div>
    </div>
  );
};

export default GlobalControls;
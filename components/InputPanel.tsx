
import React, { useState, useEffect } from 'react';
import { CardContent, CardStyle } from '../types';
import { FileText, Sparkles, Info } from 'lucide-react';

interface InputPanelProps {
  cards: CardContent[];
  setCards: React.Dispatch<React.SetStateAction<CardContent[]>>;
  onSelect: (id: string) => void;
  defaultStyle: CardStyle;
}

const InputPanel: React.FC<InputPanelProps> = ({ cards, setCards, onSelect, defaultStyle }) => {
  const [batchText, setBatchText] = useState('');

  useEffect(() => {
    if (cards.length > 0 && batchText === '') {
      const text = cards.map(c => `${c.title.replace(/<[^>]*>/g, '')}\n${c.body.replace(/<[^>]*>/g, '')}`).join('\n\n');
      setBatchText(text);
    }
  }, []);

  const generateCards = () => {
    const blocks = batchText.split(/\n\s*\n/).filter(block => block.trim() !== '');
    
    const newCards: CardContent[] = blocks.map((block, idx) => {
      const lines = block.split('\n').filter(l => l.trim() !== '');
      const title = lines[0]?.trim() || '无标题';
      const firstLineIdx = block.indexOf(title) + title.length;
      const body = block.substring(firstLineIdx).trim().replace(/\n/g, '<br/>');
      
      const existing = cards[idx];
      
      return {
        id: existing?.id || `card-${idx}-${Date.now()}`,
        title: existing?.title && existing.title.includes('<') ? existing.title : title,
        body: existing?.body && existing.body.includes('<') ? existing.body : body,
        bgColor: existing?.bgColor || defaultStyle.bgColor,
        aspectRatio: existing?.aspectRatio || defaultStyle.aspectRatio,
        chaosFactor: existing?.chaosFactor || defaultStyle.chaosFactor,
        titleColor: existing?.titleColor || defaultStyle.titleColor,
        bodyColor: existing?.bodyColor || defaultStyle.bodyColor,
        ...(existing ? {
            titleSize: existing.titleSize,
            bodySize: existing.bodySize,
            titlePos: existing.titlePos,
            bodyPos: existing.bodyPos,
            titleRotate: existing.titleRotate,
            titleWidth: existing.titleWidth,
            titleHeight: existing.titleHeight,
            bodyWidth: existing.bodyWidth,
            bodyHeight: existing.bodyHeight,
        } : {})
      };
    });
    setCards(newCards);
    if (newCards.length > 0) {
        onSelect(newCards[0].id);
    }
  };

  return (
    <div className="p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex items-center gap-2 text-gray-400 uppercase text-[10px] font-black tracking-[0.2em]">
              <Info size={12} className="text-[#FF3D00]" /> 内容输入
          </div>
          <span className="text-[10px] font-bold text-gray-600">
              当前识别: {batchText.split(/\n\s*\n/).filter(b => b.trim()).length} 页
          </span>
      </div>
      
      <div className="relative flex-1 mb-4">
          <textarea
            value={batchText}
            onChange={(e) => setBatchText(e.target.value)}
            placeholder="在此粘贴总体内容...&#10;&#10;输入第一行标题&#10;回车后输入正文内容&#10;&#10;空一行即可分割到下一页"
            className="w-full h-full bg-[#080808] border border-white/5 rounded-2xl p-6 text-sm font-medium focus:border-[#FF3D00]/50 focus:ring-4 focus:ring-[#FF3D00]/5 outline-none resize-none placeholder:text-gray-800 leading-relaxed text-gray-300 transition-all scrollbar-hide"
          />
      </div>

      <button 
          onClick={generateCards}
          className="w-full py-5 bg-[#FF3D00] hover:bg-[#ff5722] text-white font-black uppercase text-xs rounded-2xl shadow-xl shadow-[#FF3D00]/20 flex items-center justify-center gap-2 transition-all active:scale-95 mb-4"
      >
          <Sparkles size={16} /> 生成所有卡片
      </button>

      <div className="p-5 bg-white/5 border border-white/5 rounded-2xl space-y-3">
        <p className="text-[10px] text-white font-black uppercase tracking-widest flex items-center gap-2">
          操作指南
        </p>
        <ul className="text-[10px] text-gray-500 space-y-2 font-medium leading-relaxed">
          <li className="flex items-start gap-2">
              <span className="text-[#FF3D00] mt-0.5">●</span>
              <span>粘贴长文本，通过连续两次回车（空行）来分割卡片页面。</span>
          </li>
          <li className="flex items-start gap-2">
              <span className="text-[#FF3D00] mt-0.5">●</span>
              <span>在画布中双击文字进入编辑模式，<b>选中文字</b>即可调出格式工具栏。</span>
          </li>
          <li className="flex items-start gap-2">
              <span className="text-[#FF3D00] mt-0.5">●</span>
              <span>支持对局部文字进行颜色、背景高亮和字体大小的精细调整。</span>
          </li>
        </ul>
      </div>
    </div>
  );
};

export default InputPanel;

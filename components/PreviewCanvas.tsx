
import React, { useRef, useState, useEffect } from 'react';
import { CardContent } from '../types';

interface PreviewCanvasProps {
  card: CardContent;
  isActive: boolean;
  isExport?: boolean;
  onUpdateCard: (id: string, updates: Partial<CardContent>) => void;
}

type HandleType = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const PreviewCanvas: React.FC<PreviewCanvasProps> = ({ card, isActive, isExport = false, onUpdateCard }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef<string | null>(null);

  const [activeElement, setActiveElement] = useState<'title' | 'body' | null>(null);
  const [editingElement, setEditingElement] = useState<'title' | 'body' | null>(null);
  const [dragMode, setDragMode] = useState<'move' | HandleType | null>(null);

  const aspectClasses = {
    '1:1': 'aspect-square',
    '3:4': 'aspect-[3/4]',
    '9:16': 'aspect-[9/16]'
  };

  const factor = card.chaosFactor ?? 40;
  const bgColor = card.bgColor || '#000000';
  const aspectRatio = card.aspectRatio || '3:4';
  const titleColor = card.titleColor || card.localTitleColor || '#FF3D00';
  const bodyColor = card.bodyColor || card.localBodyColor || '#FFFFFF';

  const getNormalizedChaos = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    return ((Math.abs(hash) % 1000) / 500) - 1;
  };

  const autoTitleSize = Math.max(12, 72 - Math.floor(card.title.replace(/<[^>]*>/g, '').length * 1.5));
  const autoBodySize = Math.max(12, 32 - Math.floor(card.body.replace(/<[^>]*>/g, '').length * 0.1));
  const sizeJitter = (s: string) => 1 + (getNormalizedChaos(s) * (factor / 200) * 0.3);
  const titleSize = card.titleSize || (autoTitleSize * sizeJitter(card.id + 'tsz'));
  const bodySize = card.bodySize || (autoBodySize * sizeJitter(card.id + 'bsz'));

  const titleX = card.titlePos?.x ?? (getNormalizedChaos(card.id + 'tx') * factor * 1.2);
  const titleY = card.titlePos?.y ?? (getNormalizedChaos(card.id + 'ty') * factor * 1.2 - 80);
  const bodyX = card.bodyPos?.x ?? (getNormalizedChaos(card.id + 'bx') * factor * 0.6);
  const bodyY = card.bodyPos?.y ?? (getNormalizedChaos(card.id + 'by') * factor * 0.6 + 60);
  const titleRotation = card.titleRotate ?? (getNormalizedChaos(card.id + 'tr') * factor * 0.2);
  const bodyRotation = getNormalizedChaos(card.id + 'br') * factor * 0.05;
  const titleTracking = `${getNormalizedChaos(card.id + 'trk') * (factor / 100) * 0.1}em`;

  // 自适应逻辑：如果用户没有手动设置宽度/高度，则设为 undefined 触发 CSS 的 fit-content/auto
  const titleWidth = card.titleWidth;
  const titleHeight = card.titleHeight;
  const bodyWidth = card.bodyWidth;
  const bodyHeight = card.bodyHeight;

  useEffect(() => {
    if (editingElement && editRef.current && initializedRef.current !== `${card.id}-${editingElement}`) {
      const initialContent = editingElement === 'title' ? card.title : card.body;
      editRef.current.innerHTML = initialContent;
      initializedRef.current = `${card.id}-${editingElement}`;
      
      editRef.current.focus();
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editRef.current);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }

    if (!editingElement) {
      initializedRef.current = null;
    }
  }, [editingElement, card.id]);

  useEffect(() => {
    if (!dragMode || !activeElement || editingElement) return;

    const handleMouseMove = (e: MouseEvent) => {
      const isTitle = activeElement === 'title';
      const currentPos = isTitle ? { x: titleX, y: titleY } : { x: bodyX, y: bodyY };
      const currentFontSize = isTitle ? titleSize : bodySize;
      
      // 获取当前实际渲染尺寸作为调整基准
      const currentEl = document.getElementById(isTitle ? 'title-container' : 'body-container');
      const currentWidth = (isTitle ? titleWidth : bodyWidth) || currentEl?.offsetWidth || 200;
      const currentHeight = (isTitle ? titleHeight : bodyHeight) || currentEl?.offsetHeight || 100;
      
      if (dragMode === 'move') {
        const updates = isTitle 
          ? { titlePos: { x: currentPos.x + e.movementX, y: currentPos.y + e.movementY } }
          : { bodyPos: { x: currentPos.x + e.movementX, y: currentPos.y + e.movementY } };
        onUpdateCard(card.id, updates);
      } else if (['nw', 'ne', 'sw', 'se'].includes(dragMode)) {
        let delta = 0;
        if (dragMode.includes('e')) delta += e.movementX;
        if (dragMode.includes('w')) delta -= e.movementX;
        if (dragMode.includes('s')) delta += e.movementY;
        if (dragMode.includes('n')) delta -= e.movementY;

        const newSize = Math.max(8, currentFontSize + delta * 0.5);
        if (isTitle) onUpdateCard(card.id, { titleSize: newSize });
        else onUpdateCard(card.id, { bodySize: newSize });
      } else if (['e', 'w'].includes(dragMode)) {
        let delta = e.movementX;
        if (dragMode === 'w') delta = -delta;
        const newWidth = Math.max(50, currentWidth + delta * 2);
        if (isTitle) onUpdateCard(card.id, { titleWidth: newWidth });
        else onUpdateCard(card.id, { bodyWidth: newWidth });
      } else if (['n', 's'].includes(dragMode)) {
        let delta = e.movementY;
        if (dragMode === 'n') delta = -delta;
        const newHeight = Math.max(20, currentHeight + delta * 2);
        if (isTitle) onUpdateCard(card.id, { titleHeight: newHeight });
        else onUpdateCard(card.id, { bodyHeight: newHeight });
      }
    };

    const handleMouseUp = () => setDragMode(null);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragMode, activeElement, editingElement, titleX, titleY, bodyX, bodyY, titleSize, bodySize, titleWidth, bodyWidth, titleHeight, bodyHeight, card.id, onUpdateCard]);

  const renderTransformControls = (type: 'title' | 'body') => {
    if (!isActive || activeElement !== type || editingElement === type) return null;
    const handles: HandleType[] = ['nw', 'ne', 'sw', 'se', 'n', 's', 'e', 'w'];
    return (
      <div className="absolute -inset-1 border border-blue-500 pointer-events-none z-50 rounded-sm">
        {handles.map(h => (
          <div 
            key={h}
            onMouseDown={(e) => { e.stopPropagation(); setDragMode(h); }}
            className={`absolute pointer-events-auto bg-white border border-blue-500 shadow-md hover:scale-125 transition-transform z-10
              ${['nw','ne','sw','se'].includes(h) ? 'w-3 h-3' : (['n','s'].includes(h) ? 'w-6 h-1.5' : 'h-6 w-1.5')}
              ${h === 'nw' ? '-top-1.5 -left-1.5 cursor-nw-resize' : ''}
              ${h === 'ne' ? '-top-1.5 -right-1.5 cursor-ne-resize' : ''}
              ${h === 'sw' ? '-bottom-1.5 -left-1.5 cursor-sw-resize' : ''}
              ${h === 'se' ? '-bottom-1.5 -right-1.5 cursor-se-resize' : ''}
              ${h === 'n' ? '-top-1 left-1/2 -translate-x-1/2 cursor-n-resize rounded-full' : ''}
              ${h === 's' ? '-bottom-1 left-1/2 -translate-x-1/2 cursor-s-resize rounded-full' : ''}
              ${h === 'e' ? '-right-1 top-1/2 -translate-y-1/2 cursor-e-resize rounded-full' : ''}
              ${h === 'w' ? '-left-1 top-1/2 -translate-y-1/2 cursor-w-resize rounded-full' : ''}
            `}
          />
        ))}
      </div>
    );
  };

  const renderEditableText = (type: 'title' | 'body') => {
    const isEditing = editingElement === type;
    const size = type === 'title' ? titleSize : bodySize;
    const color = type === 'title' ? titleColor : bodyColor;
    
    if (isEditing) {
      return (
        <div
          ref={editRef}
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => {
             const related = e.relatedTarget as HTMLElement;
             if (related?.closest('.sidebar-control')) {
                 e.preventDefault();
                 editRef.current?.focus();
                 return;
             }
            if (editRef.current) {
              onUpdateCard(card.id, { [type]: editRef.current.innerHTML });
            }
            setEditingElement(null);
          }}
          onInput={() => {
            if (editRef.current) {
              onUpdateCard(card.id, { [type]: editRef.current.innerHTML });
            }
          }}
          style={{ 
            fontSize: `${size}px`, 
            color: color,
            width: '100%',
            height: '100%',
            background: 'transparent',
            outline: 'none',
            textAlign: 'center',
            fontFamily: 'inherit',
            fontWeight: 'inherit',
            fontStyle: 'inherit',
            textTransform: 'inherit',
            letterSpacing: 'inherit',
            lineHeight: 'inherit',
            whiteSpace: 'pre-wrap'
          }}
          className="block relative z-50 cursor-text overflow-visible select-text"
        />
      );
    }

    return (
      <div 
        className="block w-full whitespace-pre-wrap select-text"
        onDoubleClick={(e) => {
          e.stopPropagation();
          setEditingElement(type);
          setActiveElement(type);
        }}
        dangerouslySetInnerHTML={{ __html: type === 'title' ? card.title : card.body }}
      />
    );
  };

  return (
    <div 
      ref={containerRef}
      onMouseDown={(e) => {
        if (e.target === containerRef.current || (e.target as HTMLElement).classList.contains('bg-layer')) {
          setActiveElement(null);
          setEditingElement(null);
        }
      }}
      className={`relative w-[540px] transition-all duration-300 ease-out ${aspectClasses[aspectRatio]} overflow-hidden ${isExport ? '' : (isActive ? 'shadow-2xl ring-2 ring-white/30 scale-[1.02] z-30' : 'shadow-2xl opacity-50 scale-95 border border-white/10 grayscale')}`}
      style={{ backgroundColor: bgColor }}
    >
      <div className="bg-layer absolute inset-0 opacity-10 pointer-events-auto" 
        style={{ backgroundImage: `linear-gradient(${titleColor} 0.5px, transparent 0.5px), linear-gradient(90deg, ${titleColor} 0.5px, transparent 0.5px)`, backgroundSize: '40px 40px' }} 
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center p-16 text-center pointer-events-none">
        <div 
          id="title-container"
          className={`relative font-black italic uppercase leading-[0.85] flex items-center justify-center pointer-events-auto transition-all duration-300 ${isActive && activeElement === 'title' && !editingElement ? 'bg-blue-500/5' : ''} ${dragMode === 'move' && activeElement === 'title' ? 'cursor-grabbing' : (editingElement === 'title' ? 'cursor-text' : 'cursor-grab')}`}
          style={{ 
            color: titleColor, 
            fontSize: `${titleSize}px`, 
            transform: `translate(${titleX}px, ${titleY}px) rotate(${titleRotation}deg)`, 
            width: titleWidth ? `${titleWidth}px` : 'fit-content', 
            height: titleHeight ? `${titleHeight}px` : 'auto', 
            minWidth: '100px',
            maxWidth: '100%', 
            letterSpacing: titleTracking 
          }}
          onMouseDown={(e) => { 
            if (editingElement === 'title') return; 
            e.stopPropagation(); 
            setActiveElement('title'); 
            setDragMode('move'); 
          }}
        >
          {renderEditableText('title')}
          {renderTransformControls('title')}
        </div>

        <div 
          id="body-container"
          className={`relative font-semibold leading-tight flex items-center justify-center pointer-events-auto transition-all duration-300 mt-4 ${isActive && activeElement === 'body' && !editingElement ? 'bg-blue-500/5' : ''} ${dragMode === 'move' && activeElement === 'body' ? 'cursor-grabbing' : (editingElement === 'body' ? 'cursor-text' : 'cursor-grab')}`}
          style={{ 
            color: bodyColor, 
            fontSize: `${bodySize}px`, 
            transform: `translate(${bodyX}px, ${bodyY}px) rotate(${bodyRotation}deg)`, 
            width: bodyWidth ? `${bodyWidth}px` : 'fit-content', 
            height: bodyHeight ? `${bodyHeight}px` : 'auto', 
            minWidth: '100px',
            maxWidth: '100%' 
          }}
          onMouseDown={(e) => { 
            if (editingElement === 'body') return; 
            e.stopPropagation(); 
            setActiveElement('body'); 
            setDragMode('move'); 
          }}
        >
          {renderEditableText('body')}
          {renderTransformControls('body')}
        </div>
      </div>
    </div>
  );
};

export default PreviewCanvas;

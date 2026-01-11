import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Category, BlogPost } from '../types';
import { 
  X, Image as ImageIcon, Search, ChevronDown, Settings, Undo, Redo, Plus, AlignLeft,
  Type, Quote, List, Trash2, ArrowUp, ArrowDown, Bold, Italic, Link as LinkIcon,
  AlignCenter, Youtube, Video, MoreHorizontal, Layout, Minus, Move, Check, AlignRight
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

// --- BLOCK TYPES ---
type BlockType = 'paragraph' | 'heading' | 'image' | 'quote' | 'list' | 'video' | 'separator';

interface Block {
  id: string;
  type: BlockType;
  content: string;
  attributes: {
    level?: 1 | 2 | 3 | 4;
    align?: 'left' | 'center' | 'right';
    fontSize?: 'sm' | 'base' | 'lg' | 'xl' | '2xl';
    dropCap?: boolean;
    altText?: string;
    caption?: string;
    textColor?: string;
    backgroundColor?: string;
  };
}

// --- UTILS ---
const generateId = () => Math.random().toString(36).substr(2, 9);

// Markdown Parsing / Serialization
const parseMarkdownToBlocks = (md: string): Block[] => {
  if (!md) return [{ id: generateId(), type: 'paragraph', content: '', attributes: {} }];
  const lines = md.split(/\n\n+/);
  return lines.map(line => {
    const trimmed = line.trim();
    if (trimmed === '---') return { id: generateId(), type: 'separator', content: '', attributes: {} };
    if (trimmed.startsWith('#')) {
      const level = trimmed.match(/^#+/)?.[0].length as any || 2;
      return { id: generateId(), type: 'heading', content: trimmed.replace(/^#+\s+/, ''), attributes: { level } };
    }
    if (trimmed.startsWith('> ')) return { id: generateId(), type: 'quote', content: trimmed.replace(/^>\s+/, ''), attributes: {} };
    if (trimmed.match(/^[-*]\s/)) return { id: generateId(), type: 'list', content: trimmed, attributes: {} };
    const imgMatch = trimmed.match(/!\[(.*?)\]\((.*?)\)/);
    if (imgMatch) return { id: generateId(), type: 'image', content: imgMatch[2], attributes: { altText: imgMatch[1] } };
    if (trimmed.match(/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+$/)) return { id: generateId(), type: 'video', content: trimmed, attributes: {} };
    
    return { id: generateId(), type: 'paragraph', content: trimmed, attributes: {} };
  });
};

const blocksToMarkdown = (blocks: Block[]): string => {
  return blocks.map(b => {
    if (b.type === 'heading') return `${'#'.repeat(b.attributes.level || 2)} ${b.content}`;
    if (b.type === 'quote') return `> ${b.content}`;
    if (b.type === 'image') return `![${b.attributes.altText || ''}](${b.content})`;
    if (b.type === 'separator') return '---';
    if (b.type === 'list') return b.content; 
    return b.content; // Paragraph, video (url), etc.
  }).join('\n\n');
};

// --- COMPONENTS ---

const Accordion: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-700 hover:bg-gray-50 bg-white">
         {title}
         <ChevronDown size={14} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="p-4 bg-white text-sm border-t border-gray-100">{children}</div>}
    </div>
  );
};

// --- MAIN EDITOR ---

export const PostEditor: React.FC<PostEditorProps> = ({ initialPost, onClose, onSave }) => {
  // Document State
  const [docSettings, setDocSettings] = useState({
    title: '',
    category: Category.FPS,
    coverImage: '',
    excerpt: '',
    status: 'draft'
  });

  // Editor State
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlockIds, setSelectedBlockIds] = useState<string[]>([]);
  const [lastSelectedBlockId, setLastSelectedBlockId] = useState<string | null>(null);
  
  // UI State
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'document' | 'block'>('document');
  const [isInserterOpen, setIsInserterOpen] = useState(false);
  const [slashMenuLocation, setSlashMenuLocation] = useState<{ blockId: string } | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const blockRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  // Init
  useEffect(() => {
    if (initialPost) {
      setDocSettings({
        title: initialPost.title,
        category: initialPost.category,
        coverImage: initialPost.coverImage,
        excerpt: initialPost.excerpt,
        status: initialPost.status || 'draft'
      });
      setBlocks(parseMarkdownToBlocks(initialPost.content));
    } else {
      setBlocks([{ id: generateId(), type: 'paragraph', content: '', attributes: {} }]);
    }
  }, [initialPost]);

  // Focus Management
  useEffect(() => {
    if (lastSelectedBlockId && blockRefs.current[lastSelectedBlockId]) {
       // Only focus if we explicitly switched blocks to avoid fighting with user typing
    }
  }, [lastSelectedBlockId]);

  // Auto-resize
  useEffect(() => {
    blocks.forEach(b => {
      const el = blockRefs.current[b.id];
      if (el && el.tagName === 'TEXTAREA') {
        el.style.height = 'auto';
        el.style.height = el.scrollHeight + 'px';
      }
    });
  }, [blocks]);


  // --- ACTIONS ---

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => {
        if (b.id !== id) return b;
        
        // Handle Slash Command Trigger
        if (updates.content !== undefined) {
           if (updates.content === '/') {
              setSlashMenuLocation({ blockId: id });
           } else if (slashMenuLocation?.blockId === id && !updates.content.includes('/')) {
              setSlashMenuLocation(null);
           }
        }
        return { ...b, ...updates };
    }));
  };

  const updateAttributes = (id: string, attrs: any) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, attributes: { ...b.attributes, ...attrs } } : b));
  };

  const addBlock = (type: BlockType, afterId?: string, autoFocus = true) => {
    const newBlock: Block = { 
       id: generateId(), 
       type, 
       content: '', 
       attributes: type === 'heading' ? { level: 2 } : {} 
    };
    
    setBlocks(prev => {
       if (!afterId) {
          // If no ID, append to end or after currently selected
          const targetId = lastSelectedBlockId || (prev.length > 0 ? prev[prev.length - 1].id : undefined);
          if (!targetId) return [...prev, newBlock];
          
          const index = prev.findIndex(b => b.id === targetId);
          const newBlocks = [...prev];
          newBlocks.splice(index + 1, 0, newBlock);
          return newBlocks;
       }
       const index = prev.findIndex(b => b.id === afterId);
       const newBlocks = [...prev];
       newBlocks.splice(index + 1, 0, newBlock);
       return newBlocks;
    });

    setLastSelectedBlockId(newBlock.id);
    setSelectedBlockIds([newBlock.id]);
    setSidebarTab('block');
    setIsInserterOpen(false);
    setSlashMenuLocation(null);
    
    if (autoFocus) {
        setTimeout(() => blockRefs.current[newBlock.id]?.focus(), 50);
    }
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => {
       if (prev.length <= 1) return [{...prev[0], content: ''}]; 
       const index = prev.findIndex(b => b.id === id);
       const newBlocks = prev.filter(b => b.id !== id);
       
       const nextId = newBlocks[index] ? newBlocks[index].id : (newBlocks[index - 1] ? newBlocks[index - 1].id : null);
       
       if (nextId) {
         setLastSelectedBlockId(nextId);
         setSelectedBlockIds([nextId]);
         setTimeout(() => blockRefs.current[nextId]?.focus(), 10);
       }
       
       return newBlocks;
    });
  };

  const splitBlock = (id: string, cursorIndex: number) => {
      setBlocks(prev => {
          const index = prev.findIndex(b => b.id === id);
          if (index === -1) return prev;
          
          const block = prev[index];
          // If cursor is at end, just add new block
          const beforeContent = block.content.substring(0, cursorIndex);
          const afterContent = block.content.substring(cursorIndex);

          const updatedBlock = { ...block, content: beforeContent };
          const newBlock: Block = { 
              id: generateId(), 
              type: 'paragraph', // Always split into paragraph
              content: afterContent,
              attributes: {}
          };

          const newBlocks = [...prev];
          newBlocks[index] = updatedBlock;
          newBlocks.splice(index + 1, 0, newBlock);
          
          // Next tick focus
          setTimeout(() => {
              const el = blockRefs.current[newBlock.id];
              if (el && el instanceof HTMLTextAreaElement) {
                  el.focus();
                  el.setSelectionRange(0, 0);
                  setLastSelectedBlockId(newBlock.id);
                  setSelectedBlockIds([newBlock.id]);
              }
          }, 10);
          
          return newBlocks;
      });
  };

  const transformBlock = (id: string, type: BlockType) => {
    setBlocks(prev => prev.map(b => {
       if (b.id !== id) return b;
       // Strip markdown chars if transforming to plain text types
       let content = b.content.replace('/', '');
       return { ...b, type, content, attributes: type === 'heading' ? { level: 2 } : {} };
    }));
    setSlashMenuLocation(null);
    setTimeout(() => blockRefs.current[id]?.focus(), 10);
  };

  // --- KEYBOARD HANDLING ---

  const handleKeyDown = (e: KeyboardEvent, block: Block) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          const el = e.currentTarget as HTMLTextAreaElement;
          splitBlock(block.id, el.selectionStart);
      }
      if (e.key === 'Backspace') {
          const el = e.currentTarget as HTMLTextAreaElement;
          if (el.selectionStart === 0 && el.selectionEnd === 0) {
             // Merging logic
             const idx = blocks.findIndex(b => b.id === block.id);
             if (idx > 0) {
                 e.preventDefault();
                 const prev = blocks[idx-1];
                 const originalPrevLength = prev.content.length;
                 
                 // Don't delete if we are just moving cursor to prev line, unless current line is empty
                 updateBlock(prev.id, { content: prev.content + block.content });
                 removeBlock(block.id);
                 
                 setTimeout(() => {
                     const prevEl = blockRefs.current[prev.id] as HTMLTextAreaElement;
                     if (prevEl) {
                        prevEl.focus();
                        prevEl.setSelectionRange(originalPrevLength, originalPrevLength);
                     }
                 }, 10);
             }
          }
      }
      if (e.key === 'ArrowUp') {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx > 0) {
              const prevId = blocks[idx-1].id;
              // Only move focus if caret is at start or it's a dedicated navigation
              // For simplicity in this demo, always move focus on arrow up if at top line (complex to detect line)
              // Let's rely on standard textarea behavior for within-block, and only jump if at top? 
              // Actually standard behavior is hard to override correctly. 
              // Gutenberg style: Up arrow at top of block moves to prev block.
              // Simplified: Users click to move mostly, or we check selectionStart === 0
              const el = e.currentTarget as HTMLTextAreaElement;
              if (el.selectionStart === 0) {
                 e.preventDefault();
                 setLastSelectedBlockId(prevId);
                 setSelectedBlockIds([prevId]);
                 blockRefs.current[prevId]?.focus();
              }
          }
      }
      if (e.key === 'ArrowDown') {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx < blocks.length - 1) {
              const nextId = blocks[idx+1].id;
              const el = e.currentTarget as HTMLTextAreaElement;
              if (el.selectionStart === el.value.length) {
                 e.preventDefault();
                 setLastSelectedBlockId(nextId);
                 setSelectedBlockIds([nextId]);
                 blockRefs.current[nextId]?.focus();
              }
          }
      }
  };

  // --- RENDERING SUB-COMPONENTS ---

  const BlockInserter = () => (
      <div className="p-4 grid grid-cols-3 gap-3">
         {[
             { type: 'paragraph', icon: AlignLeft, label: 'Text' },
             { type: 'heading', icon: Type, label: 'Heading' },
             { type: 'image', icon: ImageIcon, label: 'Image' },
             { type: 'list', icon: List, label: 'List' },
             { type: 'quote', icon: Quote, label: 'Quote' },
             { type: 'video', icon: Video, label: 'Video' },
             { type: 'separator', icon: Minus, label: 'Separator' },
         ].map(item => (
             <button 
                key={item.type}
                onClick={() => addBlock(item.type as BlockType, lastSelectedBlockId || undefined)}
                className="flex flex-col items-center justify-center p-3 border border-gray-200 rounded hover:bg-gray-50 hover:border-blue-500 transition-all text-center h-24"
             >
                 <item.icon className="text-gray-800 mb-2" size={24} />
                 <span className="text-xs font-medium text-gray-700">{item.label}</span>
             </button>
         ))}
      </div>
  );

  const FloatingToolbar = ({ block }: { block: Block }) => (
      <div className="absolute -top-12 left-0 z-30 flex items-center bg-white border border-gray-300 shadow-xl rounded-lg p-1 animate-fade-in-up">
          <div className="flex items-center mr-1 border-r border-gray-200 pr-1">
              <button className="p-2 hover:bg-gray-100 rounded text-gray-700" title="Change block type">
                  {block.type === 'heading' ? <Type size={18}/> : 
                   block.type === 'image' ? <ImageIcon size={18}/> : 
                   block.type === 'list' ? <List size={18}/> : 
                   block.type === 'quote' ? <Quote size={18}/> : 
                   <AlignLeft size={18}/>}
              </button>
              <div className="flex flex-col">
                 <button onClick={() => {
                     const idx = blocks.findIndex(b => b.id === block.id);
                     if (idx > 0) {
                         // Swap
                         const newBlocks = [...blocks];
                         [newBlocks[idx], newBlocks[idx-1]] = [newBlocks[idx-1], newBlocks[idx]];
                         setBlocks(newBlocks);
                         setTimeout(() => blockRefs.current[block.id]?.focus(), 50);
                     }
                 }} className="p-0.5 hover:bg-gray-100 rounded"><ArrowUp size={12}/></button>
                 <button onClick={() => {
                     const idx = blocks.findIndex(b => b.id === block.id);
                     if (idx < blocks.length - 1) {
                         const newBlocks = [...blocks];
                         [newBlocks[idx], newBlocks[idx+1]] = [newBlocks[idx+1], newBlocks[idx]];
                         setBlocks(newBlocks);
                         setTimeout(() => blockRefs.current[block.id]?.focus(), 50);
                     }
                 }} className="p-0.5 hover:bg-gray-100 rounded"><ArrowDown size={12}/></button>
              </div>
          </div>

          {block.type === 'heading' && (
              <div className="flex items-center space-x-0.5 border-r border-gray-200 pr-1 mr-1">
                 {[2,3,4].map(level => (
                     <button 
                        key={level}
                        onClick={() => updateAttributes(block.id, { level })}
                        className={`w-8 h-8 flex items-center justify-center rounded text-sm font-semibold ${block.attributes.level === level ? 'bg-slate-900 text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                     >
                        H{level}
                     </button>
                 ))}
              </div>
          )}

          <div className="flex items-center space-x-0.5 border-r border-gray-200 pr-1 mr-1">
             <button onClick={() => updateAttributes(block.id, { align: 'left' })} className={`p-2 rounded ${!block.attributes.align || block.attributes.align === 'left' ? 'bg-slate-100 text-black' : 'text-gray-600 hover:bg-gray-50'}`}><AlignLeft size={18}/></button>
             <button onClick={() => updateAttributes(block.id, { align: 'center' })} className={`p-2 rounded ${block.attributes.align === 'center' ? 'bg-slate-100 text-black' : 'text-gray-600 hover:bg-gray-50'}`}><AlignCenter size={18}/></button>
             <button onClick={() => updateAttributes(block.id, { align: 'right' })} className={`p-2 rounded ${block.attributes.align === 'right' ? 'bg-slate-100 text-black' : 'text-gray-600 hover:bg-gray-50'}`}><AlignRight size={18}/></button>
          </div>

          {(block.type === 'paragraph' || block.type === 'quote') && (
            <div className="flex items-center space-x-0.5 border-r border-gray-200 pr-1 mr-1">
                <button className="p-2 hover:bg-gray-100 rounded text-gray-700 font-bold"><Bold size={18}/></button>
                <button className="p-2 hover:bg-gray-100 rounded text-gray-700 italic"><Italic size={18}/></button>
                <button className="p-2 hover:bg-gray-100 rounded text-gray-700"><LinkIcon size={18}/></button>
            </div>
          )}

          <div className="flex items-center relative group">
              <button className="p-2 hover:bg-gray-100 rounded text-gray-700"><MoreHorizontal size={18}/></button>
              <div className="absolute top-full right-0 mt-1 w-48 bg-white border border-gray-200 shadow-xl rounded-md hidden group-hover:block py-1 z-50">
                  <button onClick={() => {
                      const newBlock = { ...block, id: generateId() };
                      setBlocks(prev => [...prev, newBlock]); // Simplified duplicate
                  }} className="w-full text-left px-4 py-2 hover:bg-gray-50 text-sm flex items-center"><Layout size={14} className="mr-2"/> Duplicate</button>
                  <button onClick={() => removeBlock(block.id)} className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm flex items-center"><Trash2 size={14} className="mr-2"/> Delete</button>
              </div>
          </div>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white font-sans text-gray-900">
      
      {/* 1. TOP HEADER (Gutenberg Style) */}
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white flex-shrink-0 z-40">
          <div className="flex items-center space-x-4">
              <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-black text-white font-serif font-black text-xl rounded transition-transform hover:bg-slate-800" title="Back to Dashboard">W</button>
              
              <button 
                 onClick={() => setIsInserterOpen(!isInserterOpen)}
                 className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${isInserterOpen ? 'bg-black text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
                 title="Toggle Block Inserter"
              >
                  <Plus size={20} strokeWidth={2.5} />
              </button>
              
              <div className="flex items-center text-gray-600 space-x-1 border-l border-gray-200 pl-4">
                 <button className="p-2 hover:bg-gray-100 rounded disabled:opacity-50"><Undo size={18}/></button>
                 <button className="p-2 hover:bg-gray-100 rounded disabled:opacity-50"><Redo size={18}/></button>
                 <button className="p-2 hover:bg-gray-100 rounded"><List size={18}/></button>
              </div>
          </div>

          <div className="flex items-center space-x-3">
              <button className="text-sm font-medium text-gray-600 hover:text-blue-600 px-3 py-1.5 rounded hover:bg-gray-50">Preview</button>
              <button 
                 onClick={() => onSave({
                     id: initialPost?.id || Date.now().toString(),
                     ...docSettings,
                     content: blocksToMarkdown(blocks),
                     author: initialPost?.author || { name: 'Admin', avatar: '', role: 'Editor' },
                     date: new Date().toLocaleDateString(),
                     seo: { seoScore: 85, focusKeyword: '', metaTitle: '', metaDescription: '' }
                 })}
                 className="bg-blue-600 text-white font-semibold text-sm px-4 py-2 rounded shadow-sm hover:bg-blue-700 transition-all"
              >
                 {docSettings.status === 'published' ? 'Update' : 'Publish'}
              </button>
              <button 
                 onClick={() => setIsSidebarOpen(!isSidebarOpen)} 
                 className={`p-2 rounded ${isSidebarOpen ? 'bg-gray-100 text-black' : 'text-gray-400 hover:text-black'}`}
                 title="Settings"
              >
                  <Layout size={20} />
              </button>
          </div>
      </div>

      <div className="flex-grow flex overflow-hidden relative">
          
          {/* 2. INSERTER PANEL (Slide out) */}
          {isInserterOpen && (
              <div className="absolute top-0 left-0 bottom-0 w-80 bg-white border-r border-gray-200 z-50 shadow-xl animate-fade-in-left overflow-y-auto">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                      <h2 className="font-bold text-lg">Blocks</h2>
                      <button onClick={() => setIsInserterOpen(false)}><X size={20} className="text-gray-500 hover:text-black"/></button>
                  </div>
                  <div className="p-4 pt-0">
                      <div className="relative mt-4 mb-6">
                         <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                         <input className="w-full bg-gray-100 rounded-md py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Search blocks..." />
                      </div>
                      <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 tracking-wide">Text</h3>
                      <BlockInserter />
                  </div>
              </div>
          )}

          {/* 3. MAIN CANVAS */}
          <div 
             className="flex-grow overflow-y-auto bg-white md:bg-[#f0f0f1] flex justify-center custom-scrollbar relative" 
             onClick={() => {
                setIsInserterOpen(false);
             }}
          >
              <div 
                className="w-full max-w-[840px] bg-white min-h-screen md:my-8 md:shadow-sm px-8 md:px-16 py-16 animate-fade-in-up transition-all" 
                onClick={(e) => {
                    // Clicking background deselects blocks roughly
                    if (e.target === e.currentTarget) {
                        setLastSelectedBlockId(null);
                    }
                }}
              >
                  
                  {/* Title Field */}
                  <div className="mb-8">
                    <textarea
                        placeholder="Add title"
                        className="w-full text-4xl md:text-5xl font-black text-gray-900 placeholder-gray-300 border-none focus:ring-0 outline-none p-0 bg-transparent resize-none overflow-hidden appearance-none leading-tight"
                        value={docSettings.title}
                        onChange={(e) => {
                            setDocSettings({ ...docSettings, title: e.target.value });
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                        rows={1}
                        onFocus={() => {
                            setSidebarTab('document');
                            setLastSelectedBlockId(null);
                        }}
                    />
                  </div>

                  {/* Blocks Rendering */}
                  <div className="space-y-4 prose prose-lg max-w-none prose-p:my-0 prose-headings:my-0">
                      {blocks.map(block => {
                          const isSelected = lastSelectedBlockId === block.id;
                          
                          return (
                              <div 
                                 key={block.id} 
                                 className={`relative group ${isSelected ? 'z-20' : 'z-10'}`}
                                 onClick={(e) => {
                                     e.stopPropagation();
                                     setLastSelectedBlockId(block.id);
                                     setSelectedBlockIds([block.id]);
                                     setSidebarTab('block');
                                 }}
                              >
                                  {/* Floating Context Toolbar */}
                                  {isSelected && <FloatingToolbar block={block} />}

                                  {/* Block Wrapper */}
                                  <div className={`
                                      min-h-[2rem] relative
                                      ${block.attributes.align === 'center' ? 'text-center' : block.attributes.align === 'right' ? 'text-right' : ''}
                                  `}>
                                      {/* --- PARAGRAPH --- */}
                                      {block.type === 'paragraph' && (
                                          <div className="relative">
                                            {/* Placeholder for empty block */}
                                            {isSelected && !block.content && (
                                                <span className="absolute top-0 left-0 text-gray-400 pointer-events-none text-lg select-none">Type / to choose a block</span>
                                            )}
                                            <textarea
                                                ref={el => blockRefs.current[block.id] = el}
                                                value={block.content}
                                                onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                                onKeyDown={(e) => handleKeyDown(e, block)}
                                                className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-gray-800 p-0 m-0 overflow-hidden appearance-none leading-relaxed text-lg ${block.attributes.dropCap ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3' : ''}`}
                                                style={{ fontSize: block.attributes.fontSize === 'sm' ? '0.875rem' : block.attributes.fontSize === 'lg' ? '1.25rem' : '1.125rem' }}
                                                rows={1}
                                            />
                                          </div>
                                      )}

                                      {/* --- HEADING --- */}
                                      {block.type === 'heading' && (
                                          <textarea
                                              ref={el => blockRefs.current[block.id] = el}
                                              value={block.content}
                                              onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                              onKeyDown={(e) => handleKeyDown(e, block)}
                                              placeholder="Heading"
                                              className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent font-bold text-gray-900 p-0 m-0 overflow-hidden appearance-none leading-tight`}
                                              style={{ 
                                                  fontSize: block.attributes.level === 2 ? '2.25rem' : block.attributes.level === 3 ? '1.75rem' : '1.5rem',
                                                  marginTop: block.attributes.level === 2 ? '2.5rem' : '2rem',
                                                  marginBottom: '1rem'
                                              }}
                                              rows={1}
                                          />
                                      )}

                                      {/* --- QUOTE --- */}
                                      {block.type === 'quote' && (
                                          <div className="border-l-4 border-black pl-4 my-6">
                                              <textarea
                                                  ref={el => blockRefs.current[block.id] = el}
                                                  value={block.content}
                                                  onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                                  onKeyDown={(e) => handleKeyDown(e, block)}
                                                  placeholder="Add quote..."
                                                  className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-xl italic text-gray-700 p-0 m-0 overflow-hidden appearance-none leading-relaxed"
                                                  rows={1}
                                              />
                                              <input 
                                                  className="mt-2 text-sm text-gray-500 bg-transparent border-none focus:ring-0 w-full placeholder-gray-400" 
                                                  placeholder="Add citation..."
                                                  value={block.attributes.caption || ''}
                                                  onChange={(e) => updateAttributes(block.id, { caption: e.target.value })}
                                              />
                                          </div>
                                      )}

                                      {/* --- IMAGE --- */}
                                      {block.type === 'image' && (
                                          <div className="my-6">
                                              {block.content ? (
                                                  <div className="relative group/img">
                                                      <img src={block.content} className="max-w-full h-auto rounded-sm mx-auto shadow-sm" alt={block.attributes.altText} />
                                                      {isSelected && (
                                                          <div className="absolute top-2 right-2 flex space-x-2">
                                                              <button onClick={() => updateBlock(block.id, { content: '' })} className="bg-white text-gray-800 p-1.5 rounded shadow hover:bg-red-50 hover:text-red-500"><Trash2 size={16}/></button>
                                                          </div>
                                                      )}
                                                      <input 
                                                          className="w-full text-center text-sm text-gray-500 mt-2 border-none focus:ring-0 bg-transparent placeholder-gray-400" 
                                                          placeholder="Write caption..." 
                                                          value={block.attributes.caption || ''}
                                                          onChange={(e) => updateAttributes(block.id, { caption: e.target.value })}
                                                      />
                                                  </div>
                                              ) : (
                                                  <div className="bg-gray-100 rounded-lg p-12 text-center border-2 border-dashed border-gray-300">
                                                      <ImageIcon className="mx-auto text-gray-400 mb-4" size={40}/>
                                                      <div className="flex justify-center gap-3">
                                                          <button className="bg-black text-white px-4 py-2 rounded text-sm font-bold hover:bg-gray-800">Upload</button>
                                                          <button className="bg-transparent text-black border border-gray-300 px-4 py-2 rounded text-sm font-bold hover:bg-gray-50">Media Library</button>
                                                      </div>
                                                      <input 
                                                          className="mt-4 w-full max-w-sm mx-auto bg-white border border-gray-300 rounded px-3 py-2 text-sm"
                                                          placeholder="Or paste URL here..."
                                                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                                          autoFocus
                                                      />
                                                  </div>
                                              )}
                                          </div>
                                      )}

                                      {/* --- SEPARATOR --- */}
                                      {block.type === 'separator' && (
                                          <div className="py-8 flex items-center justify-center cursor-default group-hover:opacity-100 opacity-50 transition-opacity">
                                              <div className="w-24 h-1 bg-gray-300 rounded-full"></div>
                                          </div>
                                      )}
                                      
                                      {/* --- LIST --- */}
                                      {block.type === 'list' && (
                                         <div className="flex items-start pl-2">
                                            <span className="mr-3 mt-1.5 text-black">•</span>
                                            <textarea
                                                ref={el => blockRefs.current[block.id] = el}
                                                value={block.content.replace(/^[-*]\s/, '')}
                                                onChange={(e) => updateBlock(block.id, { content: `- ${e.target.value}` })}
                                                onKeyDown={(e) => handleKeyDown(e, block)}
                                                className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-lg p-0 m-0 overflow-hidden appearance-none leading-relaxed"
                                                rows={1}
                                            />
                                         </div>
                                      )}

                                      {/* --- VIDEO --- */}
                                      {block.type === 'video' && (
                                          <div className="my-6">
                                              {block.content ? (
                                                  <div className="aspect-video bg-black rounded flex items-center justify-center text-white relative">
                                                      <Youtube size={48} className="text-red-500"/>
                                                      <span className="ml-2 font-bold">Video Embed</span>
                                                      <div className="absolute bottom-4 left-4 right-4 bg-black/50 p-2 rounded text-xs truncate font-mono">
                                                        {block.content}
                                                      </div>
                                                  </div>
                                              ) : (
                                                  <div className="bg-gray-100 rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
                                                      <Video className="mx-auto text-gray-400 mb-2" size={32}/>
                                                      <input 
                                                          className="mt-2 w-full max-w-sm mx-auto bg-white border border-gray-300 rounded px-3 py-2 text-sm"
                                                          placeholder="Paste YouTube URL..."
                                                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                                          autoFocus
                                                      />
                                                  </div>
                                              )}
                                          </div>
                                      )}
                                  </div>

                                  {/* Slash Command Menu */}
                                  {slashMenuLocation?.blockId === block.id && (
                                      <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-gray-200 rounded shadow-xl w-64 py-2 animate-fade-in-down">
                                          <div className="px-3 pb-2 mb-2 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">Basic Blocks</div>
                                          <button onClick={() => transformBlock(block.id, 'heading')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Type size={16} className="mr-3"/> Heading</button>
                                          <button onClick={() => transformBlock(block.id, 'list')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><List size={16} className="mr-3"/> List</button>
                                          <button onClick={() => transformBlock(block.id, 'quote')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Quote size={16} className="mr-3"/> Quote</button>
                                          <div className="px-3 py-2 mt-2 border-t border-gray-100 text-xs font-bold text-gray-400 uppercase">Media</div>
                                          <button onClick={() => transformBlock(block.id, 'image')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><ImageIcon size={16} className="mr-3"/> Image</button>
                                          <button onClick={() => transformBlock(block.id, 'video')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Video size={16} className="mr-3"/> Video</button>
                                          <button onClick={() => transformBlock(block.id, 'separator')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Minus size={16} className="mr-3"/> Separator</button>
                                      </div>
                                  )}
                              </div>
                          );
                      })}
                      
                      {/* Clickable Area at bottom to add paragraph */}
                      <div className="h-32 -mx-8 cursor-text group" onClick={() => addBlock('paragraph')}>
                          <div className="mx-16 pt-4 text-gray-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity">Click to start writing...</div>
                      </div>
                  </div>
              </div>
          </div>

          {/* 4. SIDEBAR INSPECTOR (Right) */}
          {isSidebarOpen && (
              <div className="w-[300px] bg-white border-l border-gray-200 flex flex-col flex-shrink-0 z-40 shadow-xl overflow-y-auto">
                  <div className="flex border-b border-gray-200">
                      <button 
                         onClick={() => setSidebarTab('document')} 
                         className={`flex-1 py-3 text-sm font-semibold ${sidebarTab === 'document' ? 'border-b-2 border-black text-black' : 'text-gray-500 hover:text-black'}`}
                      >
                         Document
                      </button>
                      <button 
                         onClick={() => setSidebarTab('block')} 
                         className={`flex-1 py-3 text-sm font-semibold ${sidebarTab === 'block' ? 'border-b-2 border-black text-black' : 'text-gray-500 hover:text-black'}`}
                      >
                         Block
                      </button>
                  </div>
                  
                  <div className="flex-grow overflow-y-auto">
                      {sidebarTab === 'document' ? (
                          <div>
                              <Accordion title="Summary" defaultOpen>
                                  <div className="space-y-4">
                                      <div>
                                          <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Visibility</label>
                                          <select className="w-full border border-gray-300 rounded p-1.5 text-sm text-gray-700 bg-white">
                                              <option>Public</option>
                                              <option>Private</option>
                                              <option>Password Protected</option>
                                          </select>
                                      </div>
                                      <div>
                                          <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Publish</label>
                                          <div className="text-sm text-blue-600 font-medium cursor-pointer">Immediately</div>
                                      </div>
                                      <div>
                                          <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">URL Slug</label>
                                          <input 
                                             className="w-full border border-gray-300 rounded p-1.5 text-sm text-gray-600 bg-gray-50" 
                                             value={docSettings.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} 
                                             readOnly 
                                          />
                                      </div>
                                  </div>
                              </Accordion>
                              <Accordion title="Categories">
                                 <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                                    {Object.values(Category).map(cat => (
                                        <label key={cat} className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer">
                                            <input 
                                               type="checkbox" 
                                               checked={docSettings.category === cat}
                                               onChange={() => setDocSettings({...docSettings, category: cat})}
                                               className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" 
                                            />
                                            <span>{cat}</span>
                                        </label>
                                    ))}
                                 </div>
                              </Accordion>
                              <Accordion title="Featured Image">
                                  <div className="bg-gray-50 border border-gray-200 rounded p-4 text-center cursor-pointer hover:bg-gray-100 transition-colors">
                                      {docSettings.coverImage ? (
                                          <div className="relative group">
                                              <img src={docSettings.coverImage} className="w-full h-32 object-cover rounded shadow-sm" />
                                              <button 
                                                 onClick={(e) => { e.stopPropagation(); setDocSettings({...docSettings, coverImage: ''}); }}
                                                 className="absolute top-2 right-2 bg-white text-red-500 p-1 rounded shadow opacity-0 group-hover:opacity-100"
                                              >
                                                  <X size={14} />
                                              </button>
                                              <button className="mt-2 text-xs text-blue-600 font-semibold">Replace Image</button>
                                          </div>
                                      ) : (
                                          <div className="text-gray-500 text-sm py-2">
                                              <div className="bg-gray-200 w-16 h-12 mx-auto mb-2 rounded flex items-center justify-center"><ImageIcon className="text-gray-400" size={20}/></div>
                                              <div className="font-semibold text-gray-600 mb-1">Set featured image</div>
                                          </div>
                                      )}
                                      <input 
                                         className="mt-3 w-full text-xs border border-gray-300 rounded p-1.5 bg-white" 
                                         placeholder="Paste Image URL" 
                                         value={docSettings.coverImage}
                                         onChange={(e) => setDocSettings({...docSettings, coverImage: e.target.value})}
                                         onClick={(e) => e.stopPropagation()}
                                      />
                                  </div>
                              </Accordion>
                              <Accordion title="Excerpt">
                                  <textarea 
                                     className="w-full border border-gray-300 rounded p-2 text-sm text-gray-600 h-24 focus:ring-blue-500 focus:border-blue-500" 
                                     value={docSettings.excerpt}
                                     onChange={(e) => setDocSettings({...docSettings, excerpt: e.target.value})}
                                  />
                                  <div className="text-xs text-gray-400 mt-1">Write an optional excerpt for your post.</div>
                              </Accordion>
                          </div>
                      ) : (
                          <div className="p-0">
                              {lastSelectedBlockId ? (
                                  <>
                                      <div className="p-4 bg-white border-b border-gray-100">
                                         <div className="text-sm font-semibold capitalize">{blocks.find(b => b.id === lastSelectedBlockId)?.type}</div>
                                      </div>
                                      
                                      {/* Typography Controls for Text Blocks */}
                                      {(blocks.find(b => b.id === lastSelectedBlockId)?.type === 'paragraph' || blocks.find(b => b.id === lastSelectedBlockId)?.type === 'heading') && (
                                         <Accordion title="Typography" defaultOpen>
                                             <div className="space-y-4">
                                                 <div>
                                                     <label className="block text-xs font-bold text-gray-500 mb-2 uppercase">Size</label>
                                                     <div className="flex space-x-1 bg-gray-100 p-1 rounded-md">
                                                         {['sm', 'base', 'lg', 'xl'].map(size => (
                                                             <button 
                                                                key={size}
                                                                onClick={() => updateAttributes(lastSelectedBlockId, { fontSize: size })}
                                                                className={`flex-1 py-1 text-xs font-bold rounded ${blocks.find(b => b.id === lastSelectedBlockId)?.attributes.fontSize === size ? 'bg-white shadow-sm text-black' : 'text-gray-500 hover:text-black'}`}
                                                             >
                                                                 {size === 'base' ? 'M' : size.toUpperCase()}
                                                             </button>
                                                         ))}
                                                     </div>
                                                 </div>
                                                 {blocks.find(b => b.id === lastSelectedBlockId)?.type === 'paragraph' && (
                                                     <div className="flex items-center justify-between">
                                                         <label className="text-sm font-medium text-gray-700">Drop Cap</label>
                                                         <button 
                                                            onClick={() => updateAttributes(lastSelectedBlockId, { dropCap: !blocks.find(b => b.id === lastSelectedBlockId)?.attributes.dropCap })}
                                                            className={`w-10 h-5 rounded-full relative transition-colors ${blocks.find(b => b.id === lastSelectedBlockId)?.attributes.dropCap ? 'bg-blue-600' : 'bg-gray-200'}`}
                                                         >
                                                             <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${blocks.find(b => b.id === lastSelectedBlockId)?.attributes.dropCap ? 'left-5' : 'left-0.5'}`}></div>
                                                         </button>
                                                     </div>
                                                 )}
                                             </div>
                                         </Accordion>
                                      )}

                                      {/* Image Settings */}
                                      {blocks.find(b => b.id === lastSelectedBlockId)?.type === 'image' && (
                                          <Accordion title="Image Settings" defaultOpen>
                                              <div className="space-y-3">
                                                  <div>
                                                      <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">Alt Text</label>
                                                      <textarea 
                                                         className="w-full border border-gray-300 rounded p-2 text-sm text-gray-700 bg-white"
                                                         placeholder="Alternative text"
                                                         value={blocks.find(b => b.id === lastSelectedBlockId)?.attributes.altText || ''}
                                                         onChange={(e) => updateAttributes(lastSelectedBlockId, { altText: e.target.value })}
                                                         rows={3}
                                                      />
                                                      <p className="text-xs text-gray-400 mt-1">Describe the purpose of the image. Leave empty if the image is purely decorative.</p>
                                                  </div>
                                              </div>
                                          </Accordion>
                                      )}

                                      <Accordion title="Advanced">
                                          <div>
                                              <label className="block text-xs font-bold text-gray-500 mb-1 uppercase">HTML Anchor</label>
                                              <input className="w-full border border-gray-300 rounded p-1.5 text-sm bg-white" />
                                          </div>
                                      </Accordion>
                                  </>
                              ) : (
                                  <div className="p-8 text-center text-gray-500 text-sm">
                                      No block selected.
                                  </div>
                              )}
                          </div>
                      )}
                  </div>
              </div>
          )}
      </div>
    </div>
  );
};
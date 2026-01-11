import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Category, BlogPost } from '../types';
import { 
  X, Image as ImageIcon, Search, ChevronDown, Settings, Undo, Redo, Plus, AlignLeft,
  Type, Quote, List, Trash2, ArrowUp, ArrowDown, Bold, Italic, Link as LinkIcon,
  AlignCenter, Youtube, Video, MoreHorizontal, Layout, Minus, Move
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
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-3 px-4 text-xs font-bold uppercase tracking-wider text-gray-700 hover:bg-gray-50">
         {title}
         <ChevronDown size={14} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="p-4 bg-white text-sm">{children}</div>}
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
  const [slashMenuLocation, setSlashMenuLocation] = useState<{ top: number, left: number, blockId: string } | null>(null);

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
      const el = blockRefs.current[lastSelectedBlockId];
      if (document.activeElement !== el) {
        // el?.focus(); // Auto-focusing can sometimes be jarring, let's leave it to explicit actions or clicks
      }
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
           const slashMatch = updates.content.match(/\/$/); // Ends with /
           // Advanced slash logic would go here, simplified for now:
           if (updates.content === '/') {
              const el = blockRefs.current[id];
              if(el) {
                  setSlashMenuLocation({ 
                      top: el.offsetTop + 40, 
                      left: el.offsetLeft, 
                      blockId: id 
                  });
              }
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
       if (!afterId) return [...prev, newBlock];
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
        setTimeout(() => blockRefs.current[newBlock.id]?.focus(), 10);
    }
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => {
       if (prev.length <= 1) return [{...prev[0], content: ''}]; 
       const index = prev.findIndex(b => b.id === id);
       const newBlocks = prev.filter(b => b.id !== id);
       
       const nextId = newBlocks[index] ? newBlocks[index].id : newBlocks[index - 1].id;
       setLastSelectedBlockId(nextId);
       setSelectedBlockIds([nextId]);
       setTimeout(() => blockRefs.current[nextId]?.focus(), 10);
       
       return newBlocks;
    });
  };

  const splitBlock = (id: string, cursorIndex: number) => {
      setBlocks(prev => {
          const index = prev.findIndex(b => b.id === id);
          if (index === -1) return prev;
          
          const block = prev[index];
          const beforeContent = block.content.substring(0, cursorIndex);
          const afterContent = block.content.substring(cursorIndex);

          const updatedBlock = { ...block, content: beforeContent };
          const newBlock: Block = { 
              id: generateId(), 
              type: block.type === 'heading' ? 'paragraph' : block.type, // Headings split into paragraphs
              content: afterContent,
              attributes: {}
          };

          const newBlocks = [...prev];
          newBlocks[index] = updatedBlock;
          newBlocks.splice(index + 1, 0, newBlock);
          
          setTimeout(() => {
              const el = blockRefs.current[newBlock.id];
              if (el && el instanceof HTMLTextAreaElement) {
                  el.focus();
                  el.setSelectionRange(0, 0);
              }
          }, 10);
          
          return newBlocks;
      });
      // Update Selection
      // Logic handled in setTimeout above basically
  };

  const transformBlock = (id: string, type: BlockType) => {
    setBlocks(prev => prev.map(b => {
       if (b.id !== id) return b;
       // Strip markdown chars if transforming to plain text types
       let content = b.content.replace('/', '');
       return { ...b, type, content, attributes: type === 'heading' ? { level: 2 } : {} };
    }));
    setSlashMenuLocation(null);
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
             e.preventDefault();
             // Merge with previous logic could go here, for now just delete if empty or move focus
             if (block.content === '') {
                 removeBlock(block.id);
             } else {
                 // Complex merge logic: find prev block, append content, delete current
                 const idx = blocks.findIndex(b => b.id === block.id);
                 if (idx > 0) {
                     const prev = blocks[idx-1];
                     updateBlock(prev.id, { content: prev.content + block.content });
                     removeBlock(block.id);
                     setTimeout(() => {
                         // Focus prev and set cursor
                         // (simplified)
                     }, 10);
                 }
             }
          }
      }
      if (e.key === '/') {
        // Trigger handled in onChange
      }
      if (e.key === 'ArrowUp') {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx > 0) {
              e.preventDefault();
              const prevId = blocks[idx-1].id;
              setLastSelectedBlockId(prevId);
              setSelectedBlockIds([prevId]);
              blockRefs.current[prevId]?.focus();
          }
      }
      if (e.key === 'ArrowDown') {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx < blocks.length - 1) {
              e.preventDefault();
              const nextId = blocks[idx+1].id;
              setLastSelectedBlockId(nextId);
              setSelectedBlockIds([nextId]);
              blockRefs.current[nextId]?.focus();
          }
      }
  };

  // --- RENDERING SUB-COMPONENTS ---

  const BlockInserter = () => (
      <div className="p-4 grid grid-cols-2 gap-2">
         {[
             { type: 'paragraph', icon: AlignLeft, label: 'Paragraph' },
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
                className="flex flex-col items-center justify-center p-3 border border-gray-200 rounded hover:bg-gray-50 hover:border-blue-500 transition-colors"
             >
                 <item.icon className="text-gray-600 mb-2" size={24} />
                 <span className="text-xs font-medium text-gray-700">{item.label}</span>
             </button>
         ))}
      </div>
  );

  const FloatingToolbar = ({ block }: { block: Block }) => (
      <div className="absolute -top-12 left-0 z-20 flex items-center bg-white border border-gray-200 shadow-xl rounded-md px-1 py-1 animate-fade-in-up">
          <div className="flex items-center space-x-1 mr-2 border-r border-gray-200 pr-2">
              <span className="text-xs font-bold text-gray-500 uppercase px-2">{block.type}</span>
              <button className="p-1.5 hover:bg-gray-100 rounded text-gray-700"><Move size={14}/></button>
          </div>

          {block.type === 'heading' && (
              <div className="flex items-center space-x-1 border-r border-gray-200 pr-2 mr-2">
                 {[2,3,4].map(level => (
                     <button 
                        key={level}
                        onClick={() => updateAttributes(block.id, { level })}
                        className={`w-6 h-6 flex items-center justify-center rounded text-xs font-bold ${block.attributes.level === level ? 'bg-black text-white' : 'hover:bg-gray-100 text-gray-700'}`}
                     >
                        H{level}
                     </button>
                 ))}
              </div>
          )}

          <div className="flex items-center space-x-1 border-r border-gray-200 pr-2 mr-2">
             <button onClick={() => updateAttributes(block.id, { align: 'left' })} className={`p-1.5 rounded ${!block.attributes.align || block.attributes.align === 'left' ? 'bg-gray-100 text-black' : 'text-gray-600 hover:bg-gray-50'}`}><AlignLeft size={16}/></button>
             <button onClick={() => updateAttributes(block.id, { align: 'center' })} className={`p-1.5 rounded ${block.attributes.align === 'center' ? 'bg-gray-100 text-black' : 'text-gray-600 hover:bg-gray-50'}`}><AlignCenter size={16}/></button>
          </div>

          <button onClick={() => removeBlock(block.id)} className="p-1.5 hover:bg-red-50 text-red-500 rounded"><Trash2 size={16}/></button>
          <button onClick={() => setSidebarTab(sidebarTab === 'block' ? 'document' : 'block')} className="p-1.5 hover:bg-gray-100 text-gray-700 rounded ml-1"><Settings size={16}/></button>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white font-sans text-gray-900">
      
      {/* 1. TOP BAR */}
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white flex-shrink-0 z-30">
          <div className="flex items-center space-x-4">
              <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-black text-white font-serif font-black text-xl rounded-md hover:scale-105 transition-transform">W</button>
              
              <button 
                 onClick={() => setIsInserterOpen(!isInserterOpen)}
                 className={`w-9 h-9 flex items-center justify-center rounded-md transition-colors ${isInserterOpen ? 'bg-black text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                  <Plus size={20} strokeWidth={3} />
              </button>
              
              <div className="flex items-center text-gray-400 space-x-1">
                 <button className="p-2 hover:text-black"><Undo size={18}/></button>
                 <button className="p-2 hover:text-black"><Redo size={18}/></button>
                 <button className="p-2 hover:text-black"><List size={18}/></button>
              </div>
          </div>

          <div className="flex items-center space-x-3">
              <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide mr-2">{docSettings.status}</span>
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
              >
                  <Layout size={20} />
              </button>
          </div>
      </div>

      <div className="flex-grow flex overflow-hidden relative">
          
          {/* 2. INSERTER PANEL */}
          {isInserterOpen && (
              <div className="absolute top-0 left-0 bottom-0 w-80 bg-white border-r border-gray-200 z-40 shadow-2xl animate-fade-in-left overflow-y-auto">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white/95 backdrop-blur z-10">
                      <h2 className="font-bold text-lg">Blocks</h2>
                      <button onClick={() => setIsInserterOpen(false)}><X size={20} className="text-gray-500"/></button>
                  </div>
                  <div className="p-4 pt-0">
                      <div className="relative mt-4 mb-6">
                         <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                         <input className="w-full bg-gray-100 rounded-md py-2 pl-9 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Search blocks..." />
                      </div>
                      <h3 className="text-xs font-bold text-gray-500 uppercase mb-3">Text</h3>
                      <BlockInserter />
                  </div>
              </div>
          )}

          {/* 3. CANVAS */}
          <div 
             className="flex-grow overflow-y-auto bg-white md:bg-[#f0f0f1] flex justify-center custom-scrollbar" 
             onClick={() => {
                setIsInserterOpen(false);
                setLastSelectedBlockId(null);
                setSelectedBlockIds([]);
             }}
          >
              <div className="w-full max-w-[840px] bg-white min-h-screen md:my-8 md:shadow-sm px-8 md:px-16 py-16 animate-fade-in-up transition-all" onClick={(e) => e.stopPropagation()}>
                  
                  {/* Post Title */}
                  <textarea
                      placeholder="Add title"
                      className="w-full text-5xl font-black text-gray-900 placeholder-gray-300 border-none focus:ring-0 outline-none p-0 mb-12 bg-transparent resize-none overflow-hidden appearance-none leading-tight"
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

                  {/* Blocks Render */}
                  <div className="space-y-2">
                      {blocks.map(block => {
                          const isSelected = lastSelectedBlockId === block.id;
                          
                          return (
                              <div 
                                 key={block.id} 
                                 className={`relative group ${isSelected ? '' : ''}`}
                                 onClick={(e) => {
                                     e.stopPropagation();
                                     setLastSelectedBlockId(block.id);
                                     setSelectedBlockIds([block.id]);
                                     setSidebarTab('block');
                                 }}
                              >
                                  {/* Floating Toolbar */}
                                  {isSelected && <FloatingToolbar block={block} />}

                                  {/* Content Wrapper */}
                                  <div className={`
                                      min-h-[2rem] 
                                      ${block.attributes.align === 'center' ? 'text-center' : block.attributes.align === 'right' ? 'text-right' : ''}
                                  `}>
                                      {/* Specific Block Renderers */}
                                      {block.type === 'paragraph' && (
                                          <textarea
                                              ref={el => blockRefs.current[block.id] = el}
                                              value={block.content}
                                              onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                              onKeyDown={(e) => handleKeyDown(e, block)}
                                              placeholder={isSelected ? "Type / to choose a block" : ""}
                                              className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-gray-800 p-0 m-0 overflow-hidden appearance-none leading-relaxed text-lg ${block.attributes.dropCap ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3' : ''}`}
                                              style={{ fontSize: block.attributes.fontSize === 'sm' ? '0.875rem' : block.attributes.fontSize === 'lg' ? '1.25rem' : '1.125rem' }}
                                              rows={1}
                                          />
                                      )}

                                      {block.type === 'heading' && (
                                          <textarea
                                              ref={el => blockRefs.current[block.id] = el}
                                              value={block.content}
                                              onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                              onKeyDown={(e) => handleKeyDown(e, block)}
                                              placeholder="Heading"
                                              className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent font-bold text-gray-900 p-0 m-0 overflow-hidden appearance-none leading-tight`}
                                              style={{ 
                                                  fontSize: block.attributes.level === 2 ? '2.25rem' : block.attributes.level === 3 ? '1.875rem' : '1.5rem',
                                                  marginTop: block.attributes.level === 2 ? '2rem' : '1.5rem',
                                                  marginBottom: '1rem'
                                              }}
                                              rows={1}
                                          />
                                      )}

                                      {block.type === 'quote' && (
                                          <div className="border-l-4 border-black pl-4 my-6">
                                              <textarea
                                                  ref={el => blockRefs.current[block.id] = el}
                                                  value={block.content}
                                                  onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                                  onKeyDown={(e) => handleKeyDown(e, block)}
                                                  placeholder="Quote"
                                                  className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-xl italic text-gray-700 p-0 m-0 overflow-hidden appearance-none"
                                                  rows={1}
                                              />
                                          </div>
                                      )}

                                      {block.type === 'image' && (
                                          <div className="my-6">
                                              {block.content ? (
                                                  <>
                                                      <img src={block.content} className="max-w-full h-auto rounded-sm mx-auto shadow-sm" alt={block.attributes.altText} />
                                                      <input 
                                                          className="w-full text-center text-sm text-gray-500 mt-2 border-none focus:ring-0 bg-transparent placeholder-gray-400" 
                                                          placeholder="Write caption..." 
                                                          value={block.attributes.caption || ''}
                                                          onChange={(e) => updateAttributes(block.id, { caption: e.target.value })}
                                                      />
                                                  </>
                                              ) : (
                                                  <div className="bg-gray-100 rounded-lg p-8 text-center border-2 border-dashed border-gray-300">
                                                      <ImageIcon className="mx-auto text-gray-400 mb-2" size={32}/>
                                                      <button className="bg-black text-white px-4 py-2 rounded text-sm font-bold hover:bg-gray-800">Upload</button>
                                                  </div>
                                              )}
                                          </div>
                                      )}

                                      {block.type === 'separator' && (
                                          <div className="py-8 flex items-center justify-center cursor-default" onClick={(e) => { e.stopPropagation(); setLastSelectedBlockId(block.id); }}>
                                              <div className="w-24 h-1 bg-gray-200 rounded-full"></div>
                                          </div>
                                      )}
                                      
                                      {block.type === 'list' && (
                                         <div className="flex items-start">
                                            <span className="mr-2 mt-1">•</span>
                                            <textarea
                                                ref={el => blockRefs.current[block.id] = el}
                                                value={block.content.replace(/^[-*]\s/, '')}
                                                onChange={(e) => updateBlock(block.id, { content: `- ${e.target.value}` })}
                                                onKeyDown={(e) => handleKeyDown(e, block)}
                                                className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-lg p-0 m-0 overflow-hidden appearance-none"
                                                rows={1}
                                            />
                                         </div>
                                      )}
                                  </div>

                                  {/* Slash Menu */}
                                  {slashMenuLocation?.blockId === block.id && (
                                      <div className="absolute top-10 left-0 z-50 bg-white border border-gray-200 rounded shadow-xl w-60 py-2 animate-fade-in-down">
                                          <div className="px-3 pb-2 mb-2 border-b border-gray-100 text-xs font-bold text-gray-400 uppercase">Turn into</div>
                                          <button onClick={() => transformBlock(block.id, 'heading')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Type size={16} className="mr-3"/> Heading</button>
                                          <button onClick={() => transformBlock(block.id, 'list')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><List size={16} className="mr-3"/> List</button>
                                          <button onClick={() => transformBlock(block.id, 'quote')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Quote size={16} className="mr-3"/> Quote</button>
                                          <button onClick={() => transformBlock(block.id, 'image')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><ImageIcon size={16} className="mr-3"/> Image</button>
                                          <button onClick={() => transformBlock(block.id, 'separator')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Minus size={16} className="mr-3"/> Separator</button>
                                      </div>
                                  )}
                              </div>
                          );
                      })}
                      
                      {/* Appender */}
                      <div className="h-32 flex items-start pt-4 cursor-text" onClick={() => addBlock('paragraph')}>
                          <p className="text-gray-300 text-sm">Click to add a new block...</p>
                      </div>
                  </div>
              </div>
          </div>

          {/* 4. SIDEBAR SETTINGS */}
          {isSidebarOpen && (
              <div className="w-[300px] bg-white border-l border-gray-200 flex flex-col flex-shrink-0 z-30 shadow-xl overflow-y-auto">
                  <div className="flex border-b border-gray-200">
                      <button 
                         onClick={() => setSidebarTab('document')} 
                         className={`flex-1 py-3 text-sm font-semibold ${sidebarTab === 'document' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-black'}`}
                      >
                         Document
                      </button>
                      <button 
                         onClick={() => setSidebarTab('block')} 
                         className={`flex-1 py-3 text-sm font-semibold ${sidebarTab === 'block' ? 'border-b-2 border-blue-600 text-blue-600' : 'text-gray-600 hover:text-black'}`}
                      >
                         Block
                      </button>
                  </div>
                  
                  {sidebarTab === 'document' ? (
                      <div>
                          <Accordion title="Summary" defaultOpen>
                              <div className="space-y-4">
                                  <div>
                                      <label className="block text-xs font-bold text-gray-500 mb-1">Visibility</label>
                                      <select className="w-full border border-gray-300 rounded p-1.5 text-sm">
                                          <option>Public</option>
                                          <option>Private</option>
                                          <option>Password Protected</option>
                                      </select>
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-gray-500 mb-1">Publish</label>
                                      <div className="text-sm text-blue-600 font-medium">Immediately</div>
                                  </div>
                                  <div>
                                      <label className="block text-xs font-bold text-gray-500 mb-1">URL Slug</label>
                                      <input 
                                         className="w-full border border-gray-300 rounded p-1.5 text-sm text-gray-600 bg-gray-50" 
                                         value={docSettings.title.toLowerCase().replace(/ /g, '-')} 
                                         readOnly 
                                      />
                                  </div>
                              </div>
                          </Accordion>
                          <Accordion title="Categories">
                             <div className="space-y-2 max-h-40 overflow-y-auto">
                                {Object.values(Category).map(cat => (
                                    <label key={cat} className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer">
                                        <input 
                                           type="checkbox" 
                                           checked={docSettings.category === cat}
                                           onChange={() => setDocSettings({...docSettings, category: cat})}
                                           className="rounded text-blue-600 focus:ring-blue-500" 
                                        />
                                        <span>{cat}</span>
                                    </label>
                                ))}
                             </div>
                          </Accordion>
                          <Accordion title="Featured Image">
                              <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded p-4 text-center cursor-pointer hover:bg-gray-100 transition-colors">
                                  {docSettings.coverImage ? (
                                      <div className="relative group">
                                          <img src={docSettings.coverImage} className="w-full h-32 object-cover rounded shadow-sm" />
                                          <button 
                                             onClick={(e) => { e.stopPropagation(); setDocSettings({...docSettings, coverImage: ''}); }}
                                             className="absolute top-2 right-2 bg-white text-red-500 p-1 rounded-full shadow opacity-0 group-hover:opacity-100"
                                          >
                                              <X size={12} />
                                          </button>
                                      </div>
                                  ) : (
                                      <div className="text-gray-500 text-sm">
                                          <div className="mb-2">Click to set image</div>
                                          <ImageIcon className="mx-auto text-gray-400" size={24}/>
                                      </div>
                                  )}
                                  <input 
                                     className="mt-2 w-full text-xs border border-gray-300 rounded p-1" 
                                     placeholder="Or paste URL" 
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
                                  <div className="p-4 bg-gray-50 border-b border-gray-200">
                                     <div className="text-xs font-bold text-gray-500 uppercase mb-1">Block Type</div>
                                     <div className="text-lg font-bold capitalize">{blocks.find(b => b.id === lastSelectedBlockId)?.type}</div>
                                  </div>
                                  
                                  {blocks.find(b => b.id === lastSelectedBlockId)?.type === 'paragraph' && (
                                     <Accordion title="Typography" defaultOpen>
                                         <div className="space-y-4">
                                             <div>
                                                 <label className="block text-xs font-bold text-gray-500 mb-2">Size</label>
                                                 <div className="flex space-x-2 bg-gray-100 p-1 rounded">
                                                     {['sm', 'base', 'lg', 'xl'].map(size => (
                                                         <button 
                                                            key={size}
                                                            onClick={() => updateAttributes(lastSelectedBlockId, { fontSize: size })}
                                                            className={`flex-1 py-1 text-xs font-bold rounded ${blocks.find(b => b.id === lastSelectedBlockId)?.attributes.fontSize === size ? 'bg-white shadow text-blue-600' : 'text-gray-500'}`}
                                                         >
                                                             {size === 'base' ? 'M' : size.toUpperCase()}
                                                         </button>
                                                     ))}
                                                 </div>
                                             </div>
                                             <div className="flex items-center justify-between">
                                                 <label className="text-sm font-medium text-gray-700">Drop Cap</label>
                                                 <button 
                                                    onClick={() => updateAttributes(lastSelectedBlockId, { dropCap: !blocks.find(b => b.id === lastSelectedBlockId)?.attributes.dropCap })}
                                                    className={`w-10 h-5 rounded-full relative transition-colors ${blocks.find(b => b.id === lastSelectedBlockId)?.attributes.dropCap ? 'bg-blue-600' : 'bg-gray-300'}`}
                                                 >
                                                     <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${blocks.find(b => b.id === lastSelectedBlockId)?.attributes.dropCap ? 'left-5' : 'left-0.5'}`}></div>
                                                 </button>
                                             </div>
                                         </div>
                                     </Accordion>
                                  )}

                                  {blocks.find(b => b.id === lastSelectedBlockId)?.type === 'image' && (
                                      <Accordion title="Image Settings" defaultOpen>
                                          <div className="space-y-3">
                                              <div>
                                                  <label className="block text-xs font-bold text-gray-500 mb-1">Alt Text</label>
                                                  <textarea 
                                                     className="w-full border border-gray-300 rounded p-2 text-sm"
                                                     value={blocks.find(b => b.id === lastSelectedBlockId)?.attributes.altText || ''}
                                                     onChange={(e) => updateAttributes(lastSelectedBlockId, { altText: e.target.value })}
                                                     rows={3}
                                                  />
                                              </div>
                                          </div>
                                      </Accordion>
                                  )}

                                  <Accordion title="Advanced">
                                      <div>
                                          <label className="block text-xs font-bold text-gray-500 mb-1">HTML Anchor</label>
                                          <input className="w-full border border-gray-300 rounded p-1.5 text-sm" />
                                      </div>
                                  </Accordion>
                              </>
                          ) : (
                              <div className="p-8 text-center text-gray-500 text-sm italic">
                                  No block selected.
                              </div>
                          )}
                      </div>
                  )}
              </div>
          )}
      </div>
    </div>
  );
};
import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Category, BlogPost } from '../types';
import { 
  X, Image as ImageIcon, Search, ChevronDown, Settings, Undo, Redo, Plus, AlignLeft,
  Type, Quote, List, Trash2, ArrowUp, ArrowDown, Bold, Italic, Link as LinkIcon,
  AlignCenter, Youtube, Video, MoreHorizontal, Layout, Minus, Move, Check, AlignRight,
  Monitor, Tablet, Smartphone, Eye, ExternalLink, ChevronLeft, ChevronRight, Sparkles
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

// --- BLOCK TYPES & INTERFACES ---
type BlockType = 'paragraph' | 'heading' | 'image' | 'quote' | 'list' | 'video' | 'separator';

interface BlockAttributes {
  level?: 1 | 2 | 3 | 4 | 5 | 6;
  align?: 'left' | 'center' | 'right';
  fontSize?: 'small' | 'normal' | 'large' | 'huge';
  dropCap?: boolean;
  altText?: string;
  caption?: string;
  url?: string;
  textColor?: string;
  backgroundColor?: string;
}

interface Block {
  id: string;
  type: BlockType;
  content: string;
  attributes: BlockAttributes;
}

// --- UTILITIES ---
const generateId = () => Math.random().toString(36).substr(2, 9);

// Adapter: Markdown -> Block State
const parseMarkdownToBlocks = (md: string): Block[] => {
  if (!md) return [{ id: generateId(), type: 'paragraph', content: '', attributes: {} }];
  
  const blocks: Block[] = [];
  const lines = md.split(/\n\n+/);
  
  lines.forEach(line => {
    const trimmed = line.trim();
    if (!trimmed) return;

    if (trimmed === '---' || trimmed === '***') {
       blocks.push({ id: generateId(), type: 'separator', content: '', attributes: {} });
    } else if (trimmed.startsWith('#')) {
       const match = trimmed.match(/^(#+)\s+(.*)/);
       if (match) {
          blocks.push({ 
            id: generateId(), 
            type: 'heading', 
            content: match[2], 
            attributes: { level: match[1].length as any } 
          });
       }
    } else if (trimmed.startsWith('> ')) {
       blocks.push({ 
         id: generateId(), 
         type: 'quote', 
         content: trimmed.replace(/^>\s+/, ''), 
         attributes: {} 
       });
    } else if (trimmed.match(/^[-*]\s/)) {
       const items = trimmed.split('\n');
       items.forEach(item => {
          blocks.push({ 
             id: generateId(), 
             type: 'list', 
             content: item.replace(/^[-*]\s+/, ''), 
             attributes: {} 
          });
       });
    } else if (trimmed.match(/!\[(.*?)\]\((.*?)\)/)) {
       const match = trimmed.match(/!\[(.*?)\]\((.*?)\)/);
       if (match) {
         blocks.push({ 
           id: generateId(), 
           type: 'image', 
           content: match[2], 
           attributes: { altText: match[1] } 
         });
       }
    } else if (trimmed.match(/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+$/)) {
         blocks.push({ id: generateId(), type: 'video', content: trimmed, attributes: {} });
    } else {
       blocks.push({ id: generateId(), type: 'paragraph', content: trimmed, attributes: {} });
    }
  });

  return blocks;
};

// Adapter: Block State -> Markdown
const blocksToMarkdown = (blocks: Block[]): string => {
  return blocks.map(b => {
    switch(b.type) {
      case 'heading':
        return `${'#'.repeat(b.attributes.level || 2)} ${b.content}`;
      case 'quote':
        return `> ${b.content}`;
      case 'image':
        return `![${b.attributes.altText || ''}](${b.content})`;
      case 'separator':
        return '---';
      case 'list':
        return `- ${b.content}`;
      case 'video':
        return b.content;
      default:
        return b.content;
    }
  }).join('\n\n');
};

// --- UI COMPONENTS ---

const ToolbarButton: React.FC<{ 
  icon: React.ElementType, 
  active?: boolean, 
  onClick?: () => void,
  label?: string,
  className?: string
}> = ({ icon: Icon, active, onClick, label, className }) => (
  <button 
    onClick={onClick}
    className={`p-2 rounded hover:bg-slate-100 transition-colors ${active ? 'bg-slate-900 text-white hover:bg-slate-800' : 'text-slate-700'} ${className}`}
    title={label}
  >
    <Icon size={18} strokeWidth={2} />
  </button>
);

const Accordion: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-4 px-4 text-xs font-semibold uppercase tracking-wide text-gray-800 bg-white hover:bg-gray-50 transition-colors">
         {title}
         <ChevronDown size={14} className={`transform transition-transform duration-200 text-gray-500 ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="p-4 bg-white animate-fade-in-down">{children}</div>}
    </div>
  );
};

// --- MAIN EDITOR ---

export const PostEditor: React.FC<PostEditorProps> = ({ initialPost, onClose, onSave }) => {
  // Global Settings
  const [docSettings, setDocSettings] = useState({
    title: '',
    category: Category.FPS,
    coverImage: '',
    excerpt: '',
    status: 'draft' as 'published' | 'draft' | 'trash'
  });

  // Block State
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  
  // UI State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'document' | 'block'>('document');
  const [inserterOpen, setInserterOpen] = useState(false);
  const [slashMenu, setSlashMenu] = useState<{ blockId: string } | null>(null);

  const blockRefs = useRef<{ [key: string]: HTMLElement | null }>({});
  const canvasRef = useRef<HTMLDivElement>(null);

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
    if (selectedBlockId && blockRefs.current[selectedBlockId]) {
      // Intentionally empty
    }
  }, [selectedBlockId]);

  // --- ACTIONS ---

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => {
      if (b.id !== id) return b;
      
      if (updates.content !== undefined) {
         if (updates.content === '/') {
            setSlashMenu({ blockId: id });
         } else if (slashMenu?.blockId === id && !updates.content.includes('/')) {
            setSlashMenu(null);
         }
      }
      return { ...b, ...updates };
    }));
  };

  const updateAttributes = (id: string, attrs: Partial<BlockAttributes>) => {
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
          const targetId = selectedBlockId || (prev.length > 0 ? prev[prev.length - 1].id : undefined);
          if (!targetId) return [...prev, newBlock];
          const idx = prev.findIndex(b => b.id === targetId);
          const copy = [...prev];
          copy.splice(idx + 1, 0, newBlock);
          return copy;
       }
       const idx = prev.findIndex(b => b.id === afterId);
       const copy = [...prev];
       copy.splice(idx + 1, 0, newBlock);
       return copy;
    });

    setSelectedBlockId(newBlock.id);
    setSidebarTab('block');
    setInserterOpen(false);
    setSlashMenu(null);
    
    if (autoFocus) {
        setTimeout(() => blockRefs.current[newBlock.id]?.focus(), 50);
    }
  };

  const removeBlock = (id: string) => {
    setBlocks(prev => {
       if (prev.length <= 1) return [{...prev[0], content: ''}]; 
       const idx = prev.findIndex(b => b.id === id);
       const copy = prev.filter(b => b.id !== id);
       
       const nextId = copy[idx] ? copy[idx].id : (copy[idx - 1] ? copy[idx - 1].id : null);
       if (nextId) {
         setSelectedBlockId(nextId);
         setTimeout(() => blockRefs.current[nextId]?.focus(), 10);
       }
       return copy;
    });
  };

  const handleKeyDown = (e: KeyboardEvent, block: Block) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const el = e.currentTarget as HTMLTextAreaElement;
        const start = el.selectionStart;
        
        const before = block.content.substring(0, start);
        const after = block.content.substring(start);
        
        updateBlock(block.id, { content: before });
        
        const newBlock: Block = {
           id: generateId(),
           type: 'paragraph',
           content: after,
           attributes: {}
        };
        
        setBlocks(prev => {
           const idx = prev.findIndex(b => b.id === block.id);
           const copy = [...prev];
           copy.splice(idx + 1, 0, newBlock);
           return copy;
        });
        
        setSelectedBlockId(newBlock.id);
        setTimeout(() => {
           const nextEl = blockRefs.current[newBlock.id];
           if (nextEl) {
              (nextEl as HTMLTextAreaElement).focus();
              (nextEl as HTMLTextAreaElement).setSelectionRange(0, 0);
           }
        }, 10);
    }
    
    if (e.key === 'Backspace') {
       const el = e.currentTarget as HTMLTextAreaElement;
       if (el.selectionStart === 0 && el.selectionEnd === 0) {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx > 0) {
             e.preventDefault();
             const prevBlock = blocks[idx - 1];
             const prevLen = prevBlock.content.length;
             
             updateBlock(prevBlock.id, { content: prevBlock.content + block.content });
             removeBlock(block.id);
             
             setTimeout(() => {
                const prevEl = blockRefs.current[prevBlock.id] as HTMLTextAreaElement;
                if (prevEl) {
                   prevEl.focus();
                   prevEl.setSelectionRange(prevLen, prevLen);
                }
             }, 10);
          }
       }
    }
    
    if (e.key === 'ArrowUp') {
       const el = e.currentTarget as HTMLTextAreaElement;
       if (el.selectionStart === 0 || block.type !== 'paragraph') {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx > 0) {
             e.preventDefault();
             const prevId = blocks[idx - 1].id;
             setSelectedBlockId(prevId);
             blockRefs.current[prevId]?.focus();
          }
       }
    }

    if (e.key === 'ArrowDown') {
       const el = e.currentTarget as HTMLTextAreaElement;
       if (el.selectionStart === el.value.length || block.type !== 'paragraph') {
          const idx = blocks.findIndex(b => b.id === block.id);
          if (idx < blocks.length - 1) {
             e.preventDefault();
             const nextId = blocks[idx + 1].id;
             setSelectedBlockId(nextId);
             blockRefs.current[nextId]?.focus();
          }
       }
    }
  };

  const transformBlock = (id: string, type: BlockType) => {
    updateBlock(id, { type, content: blocks.find(b => b.id === id)?.content.replace('/', '') || '', attributes: type === 'heading' ? { level: 2 } : {} });
    setSlashMenu(null);
    setTimeout(() => blockRefs.current[id]?.focus(), 10);
  };

  // --- RENDER HELPERS ---

  const BlockInserter = () => {
    const categories = [
      { name: 'Text', items: [
        { type: 'paragraph', icon: AlignLeft, label: 'Paragraph' },
        { type: 'heading', icon: Type, label: 'Heading' },
        { type: 'list', icon: List, label: 'List' },
        { type: 'quote', icon: Quote, label: 'Quote' },
      ]},
      { name: 'Media', items: [
        { type: 'image', icon: ImageIcon, label: 'Image' },
        { type: 'video', icon: Video, label: 'Video' },
      ]},
      { name: 'Design', items: [
        { type: 'separator', icon: Minus, label: 'Separator' },
      ]}
    ];

    return (
      <div className="space-y-6 pb-20">
         {categories.map((cat) => (
           <div key={cat.name}>
             <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 tracking-wide px-1">{cat.name}</h3>
             <div className="grid grid-cols-2 gap-2">
               {cat.items.map(item => (
                 <button 
                    key={item.type}
                    onClick={() => addBlock(item.type as BlockType, selectedBlockId || undefined)}
                    className="flex flex-col items-center justify-center p-3 rounded-lg hover:bg-slate-100 transition-all text-center group bg-white border border-transparent hover:border-slate-200"
                 >
                     <item.icon className="text-slate-800 mb-2 group-hover:scale-110 transition-transform" size={24} strokeWidth={1.5} />
                     <span className="text-xs font-medium text-slate-700">{item.label}</span>
                 </button>
               ))}
             </div>
           </div>
         ))}
      </div>
    );
  };

  const FloatingToolbar = ({ block }: { block: Block }) => (
      <div className="absolute -top-14 left-0 z-30 flex items-center bg-white border border-slate-200 shadow-lg rounded-lg p-1 animate-fade-in-up select-none">
          <div className="flex items-center mr-1 border-r border-slate-200 pr-1">
              <button className="p-2 hover:bg-slate-100 rounded text-slate-700" title="Change block type">
                  {block.type === 'heading' ? <Type size={18}/> : 
                   block.type === 'image' ? <ImageIcon size={18}/> : 
                   block.type === 'list' ? <List size={18}/> : 
                   block.type === 'quote' ? <Quote size={18}/> : 
                   <AlignLeft size={18}/>}
              </button>
              <div className="flex flex-col">
                 <button className="p-0.5 hover:bg-slate-100 rounded" onClick={() => {
                     const idx = blocks.findIndex(b => b.id === block.id);
                     if (idx > 0) {
                         const copy = [...blocks];
                         [copy[idx], copy[idx-1]] = [copy[idx-1], copy[idx]];
                         setBlocks(copy);
                     }
                 }}><ArrowUp size={10}/></button>
                 <button className="p-0.5 hover:bg-slate-100 rounded" onClick={() => {
                     const idx = blocks.findIndex(b => b.id === block.id);
                     if (idx < blocks.length - 1) {
                         const copy = [...blocks];
                         [copy[idx], copy[idx+1]] = [copy[idx+1], copy[idx]];
                         setBlocks(copy);
                     }
                 }}><ArrowDown size={10}/></button>
              </div>
          </div>

          {block.type === 'heading' && (
              <div className="flex items-center space-x-0.5 border-r border-slate-200 pr-1 mr-1">
                 {[2,3,4].map(level => (
                     <button 
                        key={level}
                        onClick={() => updateAttributes(block.id, { level: level as any })}
                        className={`w-8 h-8 flex items-center justify-center rounded text-sm font-semibold ${block.attributes.level === level ? 'bg-slate-900 text-white' : 'hover:bg-slate-100 text-slate-700'}`}
                     >
                        H{level}
                     </button>
                 ))}
              </div>
          )}

          <div className="flex items-center space-x-0.5 border-r border-slate-200 pr-1 mr-1">
             <ToolbarButton icon={AlignLeft} active={block.attributes.align === 'left' || !block.attributes.align} onClick={() => updateAttributes(block.id, { align: 'left' })} />
             <ToolbarButton icon={AlignCenter} active={block.attributes.align === 'center'} onClick={() => updateAttributes(block.id, { align: 'center' })} />
             <ToolbarButton icon={AlignRight} active={block.attributes.align === 'right'} onClick={() => updateAttributes(block.id, { align: 'right' })} />
          </div>

          {(block.type === 'paragraph' || block.type === 'quote') && (
            <div className="flex items-center space-x-0.5 border-r border-slate-200 pr-1 mr-1">
                <ToolbarButton icon={Bold} />
                <ToolbarButton icon={Italic} />
                <ToolbarButton icon={LinkIcon} />
            </div>
          )}

          <div className="flex items-center relative group">
              <ToolbarButton icon={MoreHorizontal} />
              <div className="absolute top-full right-0 mt-2 w-48 bg-white border border-slate-200 shadow-xl rounded-md hidden group-hover:block py-1 z-50">
                  <button onClick={() => {
                     const newBlock = { ...block, id: generateId() };
                     setBlocks(prev => [...prev, newBlock]);
                  }} className="w-full text-left px-4 py-2 hover:bg-slate-50 text-sm flex items-center text-slate-700"><Layout size={14} className="mr-2"/> Duplicate</button>
                  <button onClick={() => removeBlock(block.id)} className="w-full text-left px-4 py-2 hover:bg-red-50 text-red-600 text-sm flex items-center"><Trash2 size={14} className="mr-2"/> Delete</button>
              </div>
          </div>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-white font-sans text-slate-900">
      
      {/* 1. TOP HEADER */}
      <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white flex-shrink-0 z-50">
          <div className="flex items-center space-x-4">
              <button onClick={onClose} className="w-9 h-9 flex items-center justify-center bg-slate-900 text-white font-serif font-black text-xl rounded hover:bg-slate-700 transition-colors">W</button>
              
              <button 
                 onClick={() => setInserterOpen(!inserterOpen)}
                 className={`w-8 h-8 flex items-center justify-center rounded transition-colors ${inserterOpen ? 'bg-slate-900 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}
              >
                  <Plus size={20} strokeWidth={2.5} />
              </button>
              
              <div className="flex items-center text-slate-400 space-x-1 border-l border-gray-200 pl-4 h-8">
                 <button className="p-1.5 hover:bg-slate-100 rounded hover:text-slate-900"><Undo size={18}/></button>
                 <button className="p-1.5 hover:bg-slate-100 rounded hover:text-slate-900"><Redo size={18}/></button>
                 <button className="p-1.5 hover:bg-slate-100 rounded hover:text-slate-900"><List size={18}/></button>
              </div>
          </div>

          <div className="flex items-center space-x-2">
              <button className="text-sm font-medium text-slate-600 hover:text-blue-600 px-3 py-1.5 rounded hover:bg-slate-50 flex items-center">
                  Preview <ExternalLink size={14} className="ml-1"/>
              </button>
              <button 
                 onClick={() => {
                   const content = blocksToMarkdown(blocks);
                   const wordCount = content.trim().split(/\s+/).length;
                   const readTime = `${Math.max(1, Math.ceil(wordCount / 200))} min read`;

                   onSave({
                     id: initialPost?.id || Date.now().toString(),
                     ...docSettings,
                     content,
                     author: initialPost?.author || { name: 'Admin', avatar: '', role: 'Editor' },
                     date: new Date().toLocaleDateString(),
                     readTime: initialPost?.readTime || readTime,
                     seo: { seoScore: 85, focusKeyword: '', metaTitle: '', metaDescription: '' }
                 });
                }}
                 className="bg-blue-600 text-white font-medium text-sm px-4 py-2 rounded hover:bg-blue-700 transition-all shadow-sm"
              >
                 {docSettings.status === 'published' ? 'Update' : 'Publish'}
              </button>
              <div className="w-px h-8 bg-gray-200 mx-2"></div>
              <button 
                 onClick={() => setSidebarOpen(!sidebarOpen)} 
                 className={`p-2 rounded ${sidebarOpen ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`}
              >
                  <Layout size={18} />
              </button>
          </div>
      </div>

      <div className="flex-grow flex overflow-hidden relative">
          
          {/* 2. INSERTER PANEL */}
          {inserterOpen && (
              <div className="absolute top-0 left-0 bottom-0 w-80 bg-white border-r border-gray-200 z-50 shadow-2xl overflow-y-auto">
                  <div className="p-4 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
                      <h2 className="font-bold text-lg text-slate-800">Blocks</h2>
                      <button onClick={() => setInserterOpen(false)}><X size={20} className="text-slate-400 hover:text-slate-900"/></button>
                  </div>
                  <div className="p-4 pt-0">
                      <div className="relative mt-4 mb-6">
                         <Search className="absolute left-3 top-2.5 text-slate-400" size={16}/>
                         <input className="w-full bg-slate-100 rounded px-3 py-2 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Search blocks..." />
                      </div>
                      <BlockInserter />
                  </div>
              </div>
          )}

          {/* 3. EDITOR CANVAS */}
          <div 
             className="flex-grow overflow-y-auto bg-[#f0f0f1] flex justify-center custom-scrollbar relative p-4 md:p-8" 
             onClick={() => {
                setInserterOpen(false);
             }}
          >
              <div 
                ref={canvasRef}
                className="w-full max-w-[840px] bg-white min-h-[80vh] shadow-sm px-8 md:px-16 py-12 md:py-16 animate-fade-in-up transition-all" 
                onClick={(e) => {
                   if (e.target === e.currentTarget) {
                      setSelectedBlockId(null);
                      setSidebarTab('document');
                   }
                }}
              >
                  {/* Post Title */}
                  <div className="mb-8">
                    <textarea
                        placeholder="Add title"
                        className="w-full text-4xl md:text-5xl font-black text-slate-900 placeholder-slate-300 border-none focus:ring-0 outline-none p-0 bg-transparent resize-none overflow-hidden appearance-none leading-tight"
                        value={docSettings.title}
                        onChange={(e) => {
                            setDocSettings({ ...docSettings, title: e.target.value });
                            e.target.style.height = 'auto';
                            e.target.style.height = e.target.scrollHeight + 'px';
                        }}
                        rows={1}
                        onFocus={() => {
                            setSidebarTab('document');
                            setSelectedBlockId(null);
                        }}
                    />
                  </div>

                  {/* Blocks Rendering */}
                  <div className="space-y-4">
                      {blocks.map(block => {
                          const isSelected = selectedBlockId === block.id;
                          
                          return (
                              <div 
                                 key={block.id} 
                                 className={`relative group ${isSelected ? 'z-20' : 'z-10'}`}
                                 onClick={(e) => {
                                     e.stopPropagation();
                                     setSelectedBlockId(block.id);
                                     setSidebarTab('block');
                                 }}
                              >
                                  {/* Floating Context Toolbar */}
                                  {isSelected && <FloatingToolbar block={block} />}

                                  {/* Content Wrapper */}
                                  <div className={`
                                      min-h-[2rem] relative
                                      ${block.attributes.align === 'center' ? 'text-center' : block.attributes.align === 'right' ? 'text-right' : ''}
                                  `}>
                                      {/* BLOCK: PARAGRAPH */}
                                      {block.type === 'paragraph' && (
                                          <div className="relative">
                                            {/* Placeholder */}
                                            {isSelected && !block.content && (
                                                <div className="absolute top-0 left-0 text-slate-300 pointer-events-none text-lg select-none flex items-center">
                                                    <span>Type / to choose a block or // to use Content AI</span>
                                                </div>
                                            )}
                                            
                                            {/* Inline Appender (Right Side) */}
                                            {isSelected && !block.content && (
                                                <button 
                                                    className="absolute right-0 top-1/2 -translate-y-1/2 p-1.5 bg-black text-white rounded hover:bg-slate-800 transition-colors z-30"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setInserterOpen(true);
                                                    }}
                                                    title="Add block"
                                                >
                                                    <Plus size={16} strokeWidth={3} />
                                                </button>
                                            )}

                                            <textarea
                                                ref={el => { blockRefs.current[block.id] = el; }}
                                                value={block.content}
                                                onChange={(e) => {
                                                    updateBlock(block.id, { content: e.target.value });
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = e.target.scrollHeight + 'px';
                                                }}
                                                onKeyDown={(e) => handleKeyDown(e, block)}
                                                className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-slate-800 p-0 m-0 overflow-hidden appearance-none leading-relaxed text-lg ${block.attributes.dropCap ? 'first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-3' : ''}`}
                                                style={{ fontSize: block.attributes.fontSize === 'small' ? '0.875rem' : block.attributes.fontSize === 'large' ? '1.25rem' : '1.125rem' }}
                                                rows={1}
                                            />
                                          </div>
                                      )}

                                      {/* BLOCK: HEADING */}
                                      {block.type === 'heading' && (
                                          <textarea
                                              ref={el => { blockRefs.current[block.id] = el; }}
                                              value={block.content}
                                              onChange={(e) => {
                                                  updateBlock(block.id, { content: e.target.value });
                                                  e.target.style.height = 'auto';
                                                  e.target.style.height = e.target.scrollHeight + 'px';
                                              }}
                                              onKeyDown={(e) => handleKeyDown(e, block)}
                                              placeholder="Heading"
                                              className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent font-bold text-slate-900 p-0 m-0 overflow-hidden appearance-none leading-tight`}
                                              style={{ 
                                                  fontSize: block.attributes.level === 2 ? '2.25rem' : block.attributes.level === 3 ? '1.75rem' : '1.5rem',
                                                  marginTop: block.attributes.level === 2 ? '2.5rem' : '2rem',
                                                  marginBottom: '1rem'
                                              }}
                                              rows={1}
                                          />
                                      )}

                                      {/* BLOCK: QUOTE */}
                                      {block.type === 'quote' && (
                                          <div className="border-l-4 border-black pl-4 my-6">
                                              <textarea
                                                  ref={el => { blockRefs.current[block.id] = el; }}
                                                  value={block.content}
                                                  onChange={(e) => {
                                                      updateBlock(block.id, { content: e.target.value });
                                                      e.target.style.height = 'auto';
                                                      e.target.style.height = e.target.scrollHeight + 'px';
                                                  }}
                                                  onKeyDown={(e) => handleKeyDown(e, block)}
                                                  placeholder="Add quote..."
                                                  className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-xl italic text-slate-700 p-0 m-0 overflow-hidden appearance-none leading-relaxed"
                                                  rows={1}
                                              />
                                              <input 
                                                  className="mt-2 text-sm text-slate-500 bg-transparent border-none focus:ring-0 w-full placeholder-slate-400" 
                                                  placeholder="Add citation..."
                                                  value={block.attributes.caption || ''}
                                                  onChange={(e) => updateAttributes(block.id, { caption: e.target.value })}
                                              />
                                          </div>
                                      )}

                                      {/* BLOCK: IMAGE */}
                                      {block.type === 'image' && (
                                          <div className="my-6">
                                              {block.content ? (
                                                  <div className="relative group/img">
                                                      <img src={block.content} className="max-w-full h-auto rounded-sm mx-auto shadow-sm" alt={block.attributes.altText} />
                                                      {isSelected && (
                                                          <div className="absolute top-2 right-2 flex space-x-2">
                                                              <button onClick={() => updateBlock(block.id, { content: '' })} className="bg-white text-slate-800 p-1.5 rounded shadow hover:bg-red-50 hover:text-red-500"><Trash2 size={16}/></button>
                                                          </div>
                                                      )}
                                                      <input 
                                                          className="w-full text-center text-sm text-slate-500 mt-2 border-none focus:ring-0 bg-transparent placeholder-slate-400" 
                                                          placeholder="Write caption..." 
                                                          value={block.attributes.caption || ''}
                                                          onChange={(e) => updateAttributes(block.id, { caption: e.target.value })}
                                                      />
                                                  </div>
                                              ) : (
                                                  <div className="bg-slate-50 rounded-lg p-12 text-center border border-slate-200">
                                                      <div className="bg-white w-16 h-12 mx-auto mb-4 rounded flex items-center justify-center shadow-sm border border-slate-100"><ImageIcon className="text-slate-400" size={24}/></div>
                                                      <div className="flex justify-center gap-3">
                                                          <button className="bg-slate-900 text-white px-4 py-2 rounded text-sm font-semibold hover:bg-slate-700">Upload</button>
                                                          <button className="bg-transparent text-slate-900 border border-slate-300 px-4 py-2 rounded text-sm font-semibold hover:bg-slate-50">Media Library</button>
                                                      </div>
                                                      <input 
                                                          className="mt-4 w-full max-w-sm mx-auto bg-white border border-slate-300 rounded px-3 py-2 text-sm"
                                                          placeholder="Or paste URL here..."
                                                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                                          autoFocus
                                                      />
                                                  </div>
                                              )}
                                          </div>
                                      )}

                                      {/* BLOCK: SEPARATOR */}
                                      {block.type === 'separator' && (
                                          <div className="py-8 flex items-center justify-center cursor-default group-hover:opacity-100 opacity-50 transition-opacity">
                                              <div className="w-24 h-px bg-slate-300"></div>
                                          </div>
                                      )}
                                      
                                      {/* BLOCK: LIST */}
                                      {block.type === 'list' && (
                                         <div className="flex items-start pl-2">
                                            <span className="mr-3 mt-1.5 text-slate-800">•</span>
                                            <textarea
                                                ref={el => { blockRefs.current[block.id] = el; }}
                                                value={block.content.replace(/^[-*]\s/, '')}
                                                onChange={(e) => {
                                                    updateBlock(block.id, { content: `- ${e.target.value}` });
                                                    e.target.style.height = 'auto';
                                                    e.target.style.height = e.target.scrollHeight + 'px';
                                                }}
                                                onKeyDown={(e) => handleKeyDown(e, block)}
                                                className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-lg p-0 m-0 overflow-hidden appearance-none leading-relaxed"
                                                rows={1}
                                            />
                                         </div>
                                      )}

                                      {/* BLOCK: VIDEO */}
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
                                                  <div className="bg-slate-50 rounded-lg p-8 text-center border border-slate-200">
                                                      <Video className="mx-auto text-slate-400 mb-2" size={32}/>
                                                      <input 
                                                          className="mt-2 w-full max-w-sm mx-auto bg-white border border-slate-300 rounded px-3 py-2 text-sm"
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
                                  {slashMenu?.blockId === block.id && (
                                      <div className="absolute top-full left-0 mt-2 z-50 bg-white border border-slate-200 rounded shadow-xl w-64 py-2 animate-fade-in-down">
                                          <div className="px-3 pb-2 mb-2 border-b border-gray-100 text-xs font-bold text-slate-400 uppercase">Basic Blocks</div>
                                          <button onClick={() => transformBlock(block.id, 'heading')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm text-slate-700"><Type size={16} className="mr-3"/> Heading</button>
                                          <button onClick={() => transformBlock(block.id, 'list')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm text-slate-700"><List size={16} className="mr-3"/> List</button>
                                          <button onClick={() => transformBlock(block.id, 'quote')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm text-slate-700"><Quote size={16} className="mr-3"/> Quote</button>
                                          <div className="px-3 py-2 mt-2 border-t border-gray-100 text-xs font-bold text-slate-400 uppercase">Media</div>
                                          <button onClick={() => transformBlock(block.id, 'image')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm text-slate-700"><ImageIcon size={16} className="mr-3"/> Image</button>
                                          <button onClick={() => transformBlock(block.id, 'video')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm text-slate-700"><Video size={16} className="mr-3"/> Video</button>
                                          <button onClick={() => transformBlock(block.id, 'separator')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm text-slate-700"><Minus size={16} className="mr-3"/> Separator</button>
                                      </div>
                                  )}
                              </div>
                          );
                      })}
                      
                      {/* Appender */}
                      <div className="h-32 -mx-8 cursor-text group" onClick={() => addBlock('paragraph')}>
                          <div className="mx-16 pt-4 text-slate-300 text-sm opacity-0 group-hover:opacity-100 transition-opacity">Click to start writing...</div>
                      </div>
                  </div>
              </div>
          </div>

          {/* 4. SETTINGS SIDEBAR */}
          {sidebarOpen && (
              <div className="w-[300px] bg-white border-l border-gray-200 flex flex-col flex-shrink-0 z-40 shadow-sm overflow-y-auto">
                  <div className="flex border-b border-gray-200">
                      <button 
                         onClick={() => setSidebarTab('document')} 
                         className={`flex-1 py-3 text-sm font-semibold ${sidebarTab === 'document' ? 'border-b-2 border-slate-900 text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                         Post
                      </button>
                      <button 
                         onClick={() => setSidebarTab('block')} 
                         className={`flex-1 py-3 text-sm font-semibold ${sidebarTab === 'block' ? 'border-b-2 border-slate-900 text-slate-900' : 'text-slate-500 hover:text-slate-800'}`}
                      >
                         Block
                      </button>
                  </div>
                  
                  <div className="flex-grow overflow-y-auto">
                      {sidebarTab === 'document' ? (
                          <div className="divide-y divide-gray-200">
                              <Accordion title="Summary" defaultOpen>
                                  <div className="space-y-4">
                                      <div>
                                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Visibility</label>
                                          <select className="w-full border border-slate-300 rounded p-1.5 text-sm text-slate-700 bg-white">
                                              <option>Public</option>
                                              <option>Private</option>
                                              <option>Password Protected</option>
                                          </select>
                                      </div>
                                      <div>
                                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Publish</label>
                                          <div className="text-sm text-blue-600 font-medium cursor-pointer">Immediately</div>
                                      </div>
                                      <div>
                                          <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">URL Slug</label>
                                          <input 
                                             className="w-full border border-slate-300 rounded p-1.5 text-sm text-slate-600 bg-slate-50" 
                                             value={docSettings.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')} 
                                             readOnly 
                                          />
                                      </div>
                                  </div>
                              </Accordion>
                              <Accordion title="Categories">
                                 <div className="space-y-2 max-h-40 overflow-y-auto">
                                    {Object.values(Category).map(cat => (
                                        <label key={cat} className="flex items-center space-x-2 text-sm text-slate-700 cursor-pointer hover:bg-slate-50 p-1 rounded">
                                            <input 
                                               type="checkbox" 
                                               checked={docSettings.category === cat}
                                               onChange={() => setDocSettings({...docSettings, category: cat})}
                                               className="rounded border-slate-300 text-blue-600 focus:ring-blue-500" 
                                            />
                                            <span>{cat}</span>
                                        </label>
                                    ))}
                                 </div>
                              </Accordion>
                              <Accordion title="Featured Image">
                                  <div className="bg-slate-50 border border-slate-200 rounded p-4 text-center cursor-pointer hover:bg-slate-100 transition-colors">
                                      {docSettings.coverImage ? (
                                          <div className="relative group">
                                              <img src={docSettings.coverImage} className="w-full h-32 object-cover rounded shadow-sm" />
                                              <button 
                                                 onClick={(e) => { e.stopPropagation(); setDocSettings({...docSettings, coverImage: ''}); }}
                                                 className="absolute top-2 right-2 bg-white text-red-500 p-1 rounded shadow opacity-0 group-hover:opacity-100"
                                              >
                                                  <X size={14} />
                                              </button>
                                              <button className="mt-2 text-xs text-blue-600 font-semibold hover:underline">Replace</button>
                                          </div>
                                      ) : (
                                          <div className="text-slate-500 text-sm py-2">
                                              <div className="bg-slate-200 w-16 h-12 mx-auto mb-2 rounded flex items-center justify-center"><ImageIcon className="text-slate-400" size={20}/></div>
                                              <div className="font-semibold text-slate-600 mb-1">Set featured image</div>
                                          </div>
                                      )}
                                      <input 
                                         className="mt-3 w-full text-xs border border-slate-300 rounded p-1.5 bg-white" 
                                         placeholder="Paste Image URL" 
                                         value={docSettings.coverImage}
                                         onChange={(e) => setDocSettings({...docSettings, coverImage: e.target.value})}
                                         onClick={(e) => e.stopPropagation()}
                                      />
                                  </div>
                              </Accordion>
                              <Accordion title="Excerpt">
                                  <textarea 
                                     className="w-full border border-slate-300 rounded p-2 text-sm text-slate-600 h-24 focus:ring-blue-500 focus:border-blue-500" 
                                     value={docSettings.excerpt}
                                     onChange={(e) => setDocSettings({...docSettings, excerpt: e.target.value})}
                                  />
                                  <div className="text-xs text-slate-400 mt-1">Write an optional excerpt for your post.</div>
                              </Accordion>
                          </div>
                      ) : (
                          <div className="divide-y divide-gray-200">
                              {selectedBlockId ? (
                                  <>
                                      <div className="p-4 bg-white">
                                         <div className="text-xs font-bold text-slate-500 uppercase mb-1">Block Type</div>
                                         <div className="text-lg font-bold capitalize text-slate-800">{blocks.find(b => b.id === selectedBlockId)?.type}</div>
                                         <div className="text-xs text-slate-400 mt-1">Configure specific settings for this block.</div>
                                      </div>
                                      
                                      {(blocks.find(b => b.id === selectedBlockId)?.type === 'paragraph' || blocks.find(b => b.id === selectedBlockId)?.type === 'heading') && (
                                         <Accordion title="Typography" defaultOpen>
                                             <div className="space-y-4">
                                                 <div>
                                                     <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Size</label>
                                                     <div className="flex space-x-1 bg-slate-100 p-1 rounded-md">
                                                         {['small', 'normal', 'large', 'huge'].map(size => (
                                                             <button 
                                                                key={size}
                                                                onClick={() => updateAttributes(selectedBlockId, { fontSize: size as any })}
                                                                className={`flex-1 py-1 text-xs font-bold rounded capitalize ${blocks.find(b => b.id === selectedBlockId)?.attributes.fontSize === size ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-900'}`}
                                                             >
                                                                 {size === 'normal' ? 'M' : size[0]}
                                                             </button>
                                                         ))}
                                                     </div>
                                                 </div>
                                                 {blocks.find(b => b.id === selectedBlockId)?.type === 'paragraph' && (
                                                     <div className="flex items-center justify-between">
                                                         <label className="text-sm font-medium text-slate-700">Drop Cap</label>
                                                         <button 
                                                            onClick={() => updateAttributes(selectedBlockId, { dropCap: !blocks.find(b => b.id === selectedBlockId)?.attributes.dropCap })}
                                                            className={`w-10 h-5 rounded-full relative transition-colors ${blocks.find(b => b.id === selectedBlockId)?.attributes.dropCap ? 'bg-slate-900' : 'bg-slate-200'}`}
                                                         >
                                                             <div className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-all ${blocks.find(b => b.id === selectedBlockId)?.attributes.dropCap ? 'left-5' : 'left-0.5'}`}></div>
                                                         </button>
                                                     </div>
                                                 )}
                                             </div>
                                         </Accordion>
                                      )}

                                      {blocks.find(b => b.id === selectedBlockId)?.type === 'image' && (
                                          <Accordion title="Image Settings" defaultOpen>
                                              <div className="space-y-3">
                                                  <div>
                                                      <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">Alt Text</label>
                                                      <textarea 
                                                         className="w-full border border-slate-300 rounded p-2 text-sm text-slate-700 bg-white"
                                                         placeholder="Alternative text"
                                                         value={blocks.find(b => b.id === selectedBlockId)?.attributes.altText || ''}
                                                         onChange={(e) => updateAttributes(selectedBlockId, { altText: e.target.value })}
                                                         rows={3}
                                                      />
                                                      <p className="text-xs text-slate-400 mt-1">Describe the purpose of the image. Leave empty if the image is purely decorative.</p>
                                                  </div>
                                              </div>
                                          </Accordion>
                                      )}
                                      
                                      {blocks.find(b => b.id === selectedBlockId)?.type === 'heading' && (
                                          <Accordion title="Heading Settings" defaultOpen>
                                              <div>
                                                  <label className="block text-xs font-bold text-slate-500 mb-2 uppercase">Level</label>
                                                  <div className="flex space-x-1">
                                                      {[1,2,3,4,5,6].map(level => (
                                                          <button 
                                                              key={level}
                                                              onClick={() => updateAttributes(selectedBlockId, { level: level as any })}
                                                              className={`w-8 h-8 flex items-center justify-center border rounded hover:bg-slate-50 ${blocks.find(b => b.id === selectedBlockId)?.attributes.level === level ? 'bg-slate-900 text-white border-slate-900' : 'text-slate-600 border-slate-200'}`}
                                                          >
                                                              H{level}
                                                          </button>
                                                      ))}
                                                  </div>
                                              </div>
                                          </Accordion>
                                      )}

                                      <Accordion title="Advanced">
                                          <div>
                                              <label className="block text-xs font-bold text-slate-500 mb-1 uppercase">HTML Anchor</label>
                                              <input className="w-full border border-slate-300 rounded p-1.5 text-sm bg-white" />
                                          </div>
                                      </Accordion>
                                  </>
                              ) : (
                                  <div className="p-8 text-center text-slate-500 text-sm">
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
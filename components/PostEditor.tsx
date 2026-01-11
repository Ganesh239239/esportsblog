import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Category, BlogPost } from '../types';
import { 
  X, Image as ImageIcon, Search, ChevronDown, Settings, Undo, Redo, Plus, AlignLeft,
  Type, Quote, List, Trash2, ArrowUp, ArrowDown, Bold, Italic, Link as LinkIcon,
  AlignCenter, Youtube, Video
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

// --- TYPES ---
type BlockType = 'paragraph' | 'heading' | 'image' | 'quote' | 'list' | 'video';

interface Block {
  id: string;
  type: BlockType;
  content: string;
  settings?: {
    level?: 2 | 3 | 4; // Headings
    align?: 'left' | 'center' | 'right';
    altText?: string; // Images
    caption?: string; // Images
  };
}

// --- UTILS ---
const generateId = () => Math.random().toString(36).substr(2, 9);

const parseMarkdownToBlocks = (md: string): Block[] => {
  if (!md) return [{ id: generateId(), type: 'paragraph', content: '' }];
  const lines = md.split(/\n\n+/);
  return lines.map(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('### ')) return { id: generateId(), type: 'heading', content: trimmed.replace(/^###\s+/, ''), settings: { level: 3 } };
    if (trimmed.startsWith('## ')) return { id: generateId(), type: 'heading', content: trimmed.replace(/^##\s+/, ''), settings: { level: 2 } };
    if (trimmed.startsWith('> ')) return { id: generateId(), type: 'quote', content: trimmed.replace(/^>\s+/, '') };
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) return { id: generateId(), type: 'list', content: trimmed };
    const imgMatch = trimmed.match(/!\[(.*?)\]\((.*?)\)/);
    if (imgMatch) return { id: generateId(), type: 'image', content: imgMatch[2], settings: { altText: imgMatch[1] } };
    // Simple detection for video embeds (youtube links on their own line)
    if (trimmed.match(/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+$/)) return { id: generateId(), type: 'video', content: trimmed };
    
    return { id: generateId(), type: 'paragraph', content: trimmed };
  });
};

const blocksToMarkdown = (blocks: Block[]): string => {
  return blocks.map(b => {
    if (b.type === 'heading') return `${'#'.repeat(b.settings?.level || 2)} ${b.content}`;
    if (b.type === 'quote') return `> ${b.content}`;
    if (b.type === 'image') return `![${b.settings?.altText || ''}](${b.content})`;
    if (b.type === 'video') return b.content; // Just the URL
    if (b.type === 'list') return b.content; 
    return b.content;
  }).join('\n\n');
};

// --- COMPONENTS ---

const AccordionItem: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean }> = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200">
      <button onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-4 px-4 text-sm font-semibold text-gray-700 hover:text-blue-600 bg-white">
         {title}
         <ChevronDown size={16} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="p-4 bg-white text-sm text-gray-600">{children}</div>}
    </div>
  );
};

// --- MAIN EDITOR ---

export const PostEditor: React.FC<PostEditorProps> = ({ initialPost, onClose, onSave }) => {
  // Global Post State
  const [formData, setFormData] = useState({
    title: '',
    category: Category.FPS,
    coverImage: '',
    excerpt: '',
    readTime: '5 min read',
    status: 'draft' as 'published' | 'draft'
  });

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);
  
  // UI State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'post' | 'block'>('post');
  const [inserterOpen, setInserterOpen] = useState(false);
  const [slashMenuBlockId, setSlashMenuBlockId] = useState<string | null>(null);

  const blockRefs = useRef<{ [key: string]: HTMLElement | null }>({});

  useEffect(() => {
    if (initialPost) {
      setFormData({
        title: initialPost.title,
        category: initialPost.category,
        coverImage: initialPost.coverImage,
        excerpt: initialPost.excerpt,
        readTime: initialPost.readTime,
        status: initialPost.status || 'draft'
      });
      setBlocks(parseMarkdownToBlocks(initialPost.content));
    } else {
      setBlocks([{ id: generateId(), type: 'paragraph', content: '' }]);
    }
  }, [initialPost]);

  // Auto-Focus active block
  useEffect(() => {
    if (activeBlockId && blockRefs.current[activeBlockId]) {
       // Only focus if not already focused (prevents cursor jumping)
       if (document.activeElement !== blockRefs.current[activeBlockId]) {
          // setTimeout(() => blockRefs.current[activeBlockId]?.focus(), 0);
       }
    }
  }, [activeBlockId]);

  // Auto-resize textareas
  const autoResizeTextarea = (element: HTMLElement | null) => {
    if (element) {
      element.style.height = 'auto';
      element.style.height = element.scrollHeight + 'px';
    }
  };

  useEffect(() => {
     blocks.forEach(block => {
        const el = blockRefs.current[block.id];
        if (el && (el.tagName === 'TEXTAREA')) {
            autoResizeTextarea(el);
        }
     });
  }, [blocks]);

  // --- BLOCK MANIPULATION ---

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    if (updates.content === '/') {
       setSlashMenuBlockId(id);
    } else if (slashMenuBlockId === id && updates.content && !updates.content.includes('/')) {
       setSlashMenuBlockId(null);
    }
  };

  const updateBlockSettings = (id: string, settings: any) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, settings: { ...b.settings, ...settings } } : b));
  };

  const addBlock = (type: BlockType, afterId?: string) => {
    const newBlock: Block = { 
       id: generateId(), 
       type, 
       content: '', 
       settings: type === 'heading' ? { level: 2 } : { align: 'left' } 
    };
    
    setBlocks(prev => {
       if (!afterId) return [...prev, newBlock];
       const index = prev.findIndex(b => b.id === afterId);
       const newBlocks = [...prev];
       newBlocks.splice(index + 1, 0, newBlock);
       return newBlocks;
    });
    setActiveBlockId(newBlock.id);
    setInserterOpen(false);
    setSlashMenuBlockId(null);
    setTimeout(() => {
        const el = blockRefs.current[newBlock.id];
        if (el) el.focus();
    }, 50);
  };

  const deleteBlock = (id: string) => {
    setBlocks(prev => {
       if (prev.length <= 1 && prev[0].id === id) return [{...prev[0], content: ''}]; // Don't delete last block
       const index = prev.findIndex(b => b.id === id);
       const newBlocks = prev.filter(b => b.id !== id);
       
       if (index > 0) setActiveBlockId(prev[index - 1].id);
       else if (newBlocks.length > 0) setActiveBlockId(newBlocks[0].id);
       
       return newBlocks;
    });
  };

  const transformBlock = (id: string, type: BlockType) => {
     setBlocks(prev => prev.map(b => {
        if (b.id !== id) return b;
        let content = b.content.replace('/', '');
        if (type === 'list' && !content.startsWith('- ')) content = `- ${content}`;
        if (type !== 'list' && content.startsWith('- ')) content = content.replace(/^- /, '');

        return { ...b, type, content, settings: type === 'heading' ? { level: 2 } : {} };
     }));
     setSlashMenuBlockId(null);
     setTimeout(() => blockRefs.current[id]?.focus(), 10);
  };

  const insertMarkdown = (blockId: string, symbol: string) => {
      const el = blockRefs.current[blockId] as HTMLTextAreaElement;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const text = el.value;
      const newContent = `${text.substring(0, start)}${symbol}${text.substring(start, end)}${symbol}${text.substring(end)}`;
      updateBlock(blockId, { content: newContent });
      setTimeout(() => {
          el.focus();
          el.setSelectionRange(start + symbol.length, end + symbol.length);
      }, 0);
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
    setBlocks(prev => {
       const index = prev.findIndex(b => b.id === id);
       if (index === -1) return prev;
       if (direction === 'up' && index === 0) return prev;
       if (direction === 'down' && index === prev.length - 1) return prev;
       const newBlocks = [...prev];
       const swapIndex = direction === 'up' ? index - 1 : index + 1;
       [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
       return newBlocks;
    });
  };

  const handleKeyDown = (e: KeyboardEvent, blockId: string) => {
     if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const currentBlock = blocks.find(b => b.id === blockId);
        if (currentBlock?.type === 'list') addBlock('list', blockId);
        else addBlock('paragraph', blockId);
     }
     if (e.key === 'Backspace') {
        const block = blocks.find(b => b.id === blockId);
        if (block && block.content === '') {
           e.preventDefault();
           deleteBlock(blockId);
        }
     }
     if (e.key === 'ArrowUp') {
        const index = blocks.findIndex(b => b.id === blockId);
        if (index > 0) setActiveBlockId(blocks[index - 1].id);
     }
     if (e.key === 'ArrowDown') {
        const index = blocks.findIndex(b => b.id === blockId);
        if (index < blocks.length - 1) setActiveBlockId(blocks[index + 1].id);
     }
  };

  // --- RENDERERS ---

  const renderBlockControls = (block: Block) => {
    if (activeBlockId !== block.id) return null;

    return (
      <div className="absolute -top-12 left-0 z-20 flex items-center bg-gray-900 text-white rounded shadow-xl py-1 px-2 animate-fade-in-up select-none">
         <span className="text-xs font-bold text-gray-400 uppercase mr-2 px-1">{block.type}</span>
         <div className="h-4 w-px bg-gray-700 mx-1"></div>
         
         <button onClick={() => moveBlock(block.id, 'up')} className="p-1 hover:bg-gray-700 rounded"><ArrowUp size={14}/></button>
         <button onClick={() => moveBlock(block.id, 'down')} className="p-1 hover:bg-gray-700 rounded"><ArrowDown size={14}/></button>
         
         <div className="h-4 w-px bg-gray-700 mx-2"></div>

         {block.type === 'heading' && (
            <>
              <button onClick={() => updateBlockSettings(block.id, { level: 2 })} className={`p-1 rounded text-xs font-bold w-6 ${block.settings?.level === 2 ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>H2</button>
              <button onClick={() => updateBlockSettings(block.id, { level: 3 })} className={`p-1 rounded text-xs font-bold w-6 ${block.settings?.level === 3 ? 'bg-gray-700' : 'hover:bg-gray-700'}`}>H3</button>
              <div className="h-4 w-px bg-gray-700 mx-2"></div>
            </>
         )}

         <button onClick={() => updateBlockSettings(block.id, { align: 'left' })} className={`p-1 rounded ${block.settings?.align === 'left' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}><AlignLeft size={14}/></button>
         <button onClick={() => updateBlockSettings(block.id, { align: 'center' })} className={`p-1 rounded ${block.settings?.align === 'center' ? 'bg-gray-700' : 'hover:bg-gray-700'}`}><AlignCenter size={14}/></button>
         
         {(block.type === 'paragraph' || block.type === 'list' || block.type === 'quote') && (
            <>
               <div className="h-4 w-px bg-gray-700 mx-2"></div>
               <button onClick={() => insertMarkdown(block.id, '**')} className="p-1 hover:bg-gray-700 rounded"><Bold size={14}/></button>
               <button onClick={() => insertMarkdown(block.id, '*')} className="p-1 hover:bg-gray-700 rounded"><Italic size={14}/></button>
               <button onClick={() => {
                  const url = prompt('Enter URL');
                  if(url) {
                      const text = block.content; 
                      updateBlock(block.id, { content: text + ` [link](${url})` })
                  }
               }} className="p-1 hover:bg-gray-700 rounded"><LinkIcon size={14}/></button>
            </>
         )}

         <div className="h-4 w-px bg-gray-700 mx-2"></div>
         <button onClick={() => deleteBlock(block.id)} className="p-1 hover:bg-red-900 text-red-400 hover:text-red-200 rounded"><Trash2 size={14}/></button>
      </div>
    );
  };

  const renderSlashMenu = (blockId: string) => (
      <div className="absolute top-8 left-0 z-30 bg-white border border-gray-200 rounded-lg shadow-2xl w-56 overflow-hidden animate-fade-in-down">
         <div className="bg-gray-50 px-3 py-2 text-xs font-bold text-gray-500 uppercase">Basic Blocks</div>
         <button onClick={() => transformBlock(blockId, 'heading')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Type size={16} className="mr-3 text-gray-400"/> Heading</button>
         <button onClick={() => transformBlock(blockId, 'paragraph')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><AlignLeft size={16} className="mr-3 text-gray-400"/> Paragraph</button>
         <button onClick={() => transformBlock(blockId, 'list')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><List size={16} className="mr-3 text-gray-400"/> List</button>
         <button onClick={() => transformBlock(blockId, 'quote')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Quote size={16} className="mr-3 text-gray-400"/> Quote</button>
         
         <div className="bg-gray-50 px-3 py-2 text-xs font-bold text-gray-500 uppercase border-t border-gray-100">Media</div>
         <button onClick={() => transformBlock(blockId, 'image')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><ImageIcon size={16} className="mr-3 text-gray-400"/> Image</button>
         <button onClick={() => transformBlock(blockId, 'video')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Youtube size={16} className="mr-3 text-gray-400"/> Video</button>
      </div>
  );

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#f0f0f1] font-sans text-gray-900">
      
      {/* HEADER */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0 z-50 shadow-sm">
         <div className="flex items-center space-x-3">
            <button onClick={onClose} className="w-8 h-8 flex items-center justify-center bg-black text-white font-serif font-bold text-xl rounded hover:bg-gray-800 transition-colors">W</button>
            <div className="h-6 w-px bg-gray-200 mx-2"></div>
            <button onClick={() => setInserterOpen(!inserterOpen)} className={`p-2 rounded transition-colors ${inserterOpen ? 'bg-gray-900 text-white' : 'bg-blue-600 text-white hover:bg-blue-700'}`}><Plus size={20}/></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-500"><Undo size={20}/></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-500"><Redo size={20}/></button>
         </div>

         <div className="flex items-center space-x-3">
            <button className="text-sm font-semibold text-gray-500 hover:text-blue-600 px-3 py-1.5 hidden sm:block">Save draft</button>
            <button className="text-sm font-semibold text-gray-500 hover:text-blue-600 px-3 py-1.5 hidden sm:block">Preview</button>
            <button onClick={() => {
                if(!formData.title) return alert("Title required");
                onSave({
                  id: initialPost?.id || Date.now().toString(),
                  ...formData,
                  content: blocksToMarkdown(blocks),
                  author: initialPost?.author || { name: 'Admin', avatar: '', role: 'Editor' },
                  date: new Date().toLocaleDateString(),
                  seo: { seoScore: 90, focusKeyword: '', metaTitle: '', metaDescription: '' }
                });
            }} className="bg-blue-600 text-white font-semibold text-sm px-4 py-2 rounded hover:bg-blue-700 transition-colors shadow-sm">
               {initialPost ? 'Update' : 'Publish'}
            </button>
            <div className="h-6 w-px bg-gray-200 mx-2"></div>
            <button onClick={() => { setSidebarTab('post'); setSidebarOpen(!sidebarOpen); }} className={`p-2 rounded ${sidebarOpen ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-600'}`}><Settings size={20}/></button>
         </div>
      </div>

      <div className="flex-grow flex overflow-hidden relative">
         
         {/* INSERTER */}
         {inserterOpen && (
            <div className="absolute top-0 left-0 bottom-0 w-80 bg-white border-r border-gray-200 z-40 shadow-xl overflow-y-auto animate-fade-in-left">
               <div className="p-4">
                  <h3 className="font-bold text-lg mb-4 flex justify-between">Add Block <X className="cursor-pointer" onClick={()=>setInserterOpen(false)}/></h3>
                  <div className="grid grid-cols-2 gap-2">
                     {['paragraph','heading','list','quote','image','video'].map((t) => (
                        <button key={t} onClick={() => addBlock(t as BlockType)} className="p-3 border rounded hover:border-blue-500 hover:text-blue-600 capitalize text-sm flex flex-col items-center justify-center gap-2">
                           {t === 'heading' ? <Type/> : t === 'image' ? <ImageIcon/> : t === 'video' ? <Youtube/> : t === 'list' ? <List/> : t === 'quote' ? <Quote/> : <AlignLeft/>}
                           {t}
                        </button>
                     ))}
                  </div>
               </div>
            </div>
         )}

         {/* CANVAS */}
         <div className="flex-grow overflow-y-auto custom-scrollbar bg-white md:bg-[#f0f0f1] flex justify-center" onClick={() => { setInserterOpen(false); }}>
            <div className="w-full max-w-3xl my-8 mx-auto bg-white min-h-[calc(100vh-100px)] md:shadow-sm px-8 md:px-16 py-16 animate-fade-in-up">
               
               <textarea
                  placeholder="Add title"
                  className="w-full text-5xl font-black text-gray-900 placeholder-gray-300 border-none focus:ring-0 outline-none p-0 mb-8 bg-transparent resize-none overflow-hidden appearance-none leading-tight"
                  value={formData.title}
                  onChange={(e) => { setFormData({...formData, title: e.target.value}); autoResizeTextarea(e.target); }}
                  rows={1}
               />

               <div className="space-y-4 prose prose-lg max-w-none">
                  {blocks.map((block) => (
                     <div key={block.id} className="relative group min-h-[2rem]">
                        {renderBlockControls(block)}
                        
                        <div onClick={(e) => { e.stopPropagation(); setActiveBlockId(block.id); setSidebarTab('block'); }}>
                           
                           {block.type === 'paragraph' && (
                              <div className={`relative ${block.settings?.align === 'center' ? 'text-center' : block.settings?.align === 'right' ? 'text-right' : ''}`}>
                                 {activeBlockId === block.id && !block.content && <span className="absolute top-0 left-0 text-gray-300 pointer-events-none">Type / to choose a block</span>}
                                 <textarea
                                    ref={el => { if(el) blockRefs.current[block.id] = el }}
                                    value={block.content}
                                    onChange={(e) => { updateBlock(block.id, { content: e.target.value }); autoResizeTextarea(e.target); }}
                                    onKeyDown={(e) => handleKeyDown(e, block.id)}
                                    className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent text-gray-800 p-0 m-0 overflow-hidden appearance-none leading-relaxed"
                                    rows={1}
                                 />
                                 {slashMenuBlockId === block.id && renderSlashMenu(block.id)}
                              </div>
                           )}

                           {block.type === 'heading' && (
                              <textarea
                                 ref={el => { if(el) blockRefs.current[block.id] = el }}
                                 value={block.content}
                                 onChange={(e) => { updateBlock(block.id, { content: e.target.value }); autoResizeTextarea(e.target); }}
                                 onKeyDown={(e) => handleKeyDown(e, block.id)}
                                 className={`w-full resize-none border-none focus:ring-0 outline-none bg-transparent font-bold text-gray-900 p-0 m-0 overflow-hidden appearance-none leading-tight ${block.settings?.level === 2 ? 'text-4xl' : 'text-2xl'}`}
                                 placeholder="Heading"
                                 rows={1}
                              />
                           )}

                           {block.type === 'quote' && (
                              <div className="border-l-4 border-black pl-4 italic text-gray-600 text-xl">
                                 <textarea
                                    ref={el => { if(el) blockRefs.current[block.id] = el }}
                                    value={block.content}
                                    onChange={(e) => { updateBlock(block.id, { content: e.target.value }); autoResizeTextarea(e.target); }}
                                    onKeyDown={(e) => handleKeyDown(e, block.id)}
                                    className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent p-0 m-0 overflow-hidden appearance-none"
                                    placeholder="Quote"
                                    rows={1}
                                 />
                              </div>
                           )}

                           {block.type === 'list' && (
                              <div className="flex items-start">
                                 <span className="mr-2 mt-1">•</span>
                                 <textarea
                                    ref={el => { if(el) blockRefs.current[block.id] = el }}
                                    value={block.content.replace(/^[-*]\s/, '')}
                                    onChange={(e) => { updateBlock(block.id, { content: `- ${e.target.value}` }); autoResizeTextarea(e.target); }}
                                    onKeyDown={(e) => handleKeyDown(e, block.id)}
                                    className="w-full resize-none border-none focus:ring-0 outline-none bg-transparent p-0 m-0 overflow-hidden appearance-none"
                                    rows={1}
                                 />
                              </div>
                           )}

                           {block.type === 'image' && (
                              <div className="border rounded bg-gray-50 p-2">
                                 {block.content ? (
                                    <img src={block.content} className="w-full h-auto rounded" alt={block.settings?.altText} />
                                 ) : (
                                    <div className="p-8 text-center bg-gray-100 rounded">
                                       <ImageIcon className="mx-auto text-gray-400 mb-2" size={32}/>
                                       <button className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-blue-700 mb-2">Upload</button>
                                       <input 
                                          className="bg-white border border-gray-300 rounded px-2 py-1 text-xs w-64 mx-auto block"
                                          placeholder="Or paste URL"
                                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                          autoFocus
                                       />
                                    </div>
                                 )}
                                 <input 
                                     className="w-full mt-2 text-center text-sm text-gray-500 bg-transparent border-none focus:ring-0" 
                                     placeholder="Write caption..."
                                     value={block.settings?.caption || ''} 
                                     onChange={(e) => updateBlockSettings(block.id, { caption: e.target.value })}
                                 />
                              </div>
                           )}

                           {block.type === 'video' && (
                              <div className="border rounded bg-gray-50 p-2">
                                  {block.content ? (
                                     <div className="aspect-video bg-black flex items-center justify-center text-white">
                                        <Youtube size={48}/> <span className="ml-2">Video Embed Placeholder</span>
                                     </div>
                                  ) : (
                                    <div className="p-8 text-center bg-gray-100 rounded">
                                       <Youtube className="mx-auto text-gray-400 mb-2" size={32}/>
                                       <input 
                                          className="bg-white border border-gray-300 rounded px-2 py-1 text-xs w-64 mx-auto block"
                                          placeholder="Paste YouTube URL"
                                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                          autoFocus
                                       />
                                    </div>
                                  )}
                              </div>
                           )}

                        </div>
                     </div>
                  ))}
               </div>

               {/* CLICK AREA TO ADD NEW BLOCK AT END */}
               <div className="h-32 -mx-8 cursor-text" onClick={() => addBlock('paragraph')}></div>
            </div>
         </div>

         {/* SIDEBAR */}
         {sidebarOpen && (
            <div className="w-[280px] bg-white border-l border-gray-200 flex flex-col flex-shrink-0 z-50">
               <div className="flex border-b border-gray-200">
                  <button onClick={() => setSidebarTab('post')} className={`flex-1 py-3 text-xs font-semibold uppercase ${sidebarTab === 'post' ? 'border-b-2 border-blue-600 text-black' : 'text-gray-500'}`}>Post</button>
                  <button onClick={() => setSidebarTab('block')} className={`flex-1 py-3 text-xs font-semibold uppercase ${sidebarTab === 'block' ? 'border-b-2 border-blue-600 text-black' : 'text-gray-500'}`}>Block</button>
               </div>
               <div className="flex-grow overflow-y-auto p-0">
                  {sidebarTab === 'post' ? (
                     <>
                        <AccordionItem title="Summary" defaultOpen>
                           <textarea className="w-full border p-2 text-sm h-24 rounded" placeholder="Excerpt" value={formData.excerpt} onChange={(e) => setFormData({...formData, excerpt: e.target.value})}/>
                        </AccordionItem>
                        <AccordionItem title="Categories">
                           <div className="space-y-2">
                              {Object.values(Category).map(cat => (
                                 <label key={cat} className="flex items-center space-x-2 text-sm"><input type="checkbox" checked={formData.category === cat} onChange={() => setFormData({...formData, category: cat})}/> <span>{cat}</span></label>
                              ))}
                           </div>
                        </AccordionItem>
                        <AccordionItem title="Featured Image">
                           <div className="border-2 border-dashed border-gray-300 rounded p-4 text-center">
                              {formData.coverImage && <img src={formData.coverImage} className="mb-2 h-24 w-full object-cover"/>}
                              <input className="w-full text-xs border p-1" placeholder="Image URL" value={formData.coverImage} onChange={(e) => setFormData({...formData, coverImage: e.target.value})} />
                           </div>
                        </AccordionItem>
                     </>
                  ) : (
                     <div className="p-4 text-sm text-gray-600">
                        {activeBlockId ? <p>Settings for {blocks.find(b => b.id === activeBlockId)?.type} block.</p> : <p>No block selected.</p>}
                     </div>
                  )}
               </div>
            </div>
         )}
      </div>
    </div>
  );
};
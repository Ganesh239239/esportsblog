import React, { useState, useEffect, useRef, KeyboardEvent } from 'react';
import { Category, BlogPost } from '../types';
import { Button } from './Button';
import { generateBlogPost } from '../services/geminiService';
import { 
  X, Wand2, Image as ImageIcon, Search, BarChart2, CheckCircle, XCircle, 
  ChevronDown, Settings, MoreVertical, Undo, Redo, Plus, AlignLeft, Info,
  Type, Quote, List, Trash2, ArrowUp, ArrowDown, Bold, Italic, Link as LinkIcon,
  AlignCenter, AlignRight, GripVertical, MoreHorizontal, FileText, Globe, Calendar
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

// --- TYPES ---
type BlockType = 'paragraph' | 'heading' | 'image' | 'quote' | 'list';

interface Block {
  id: string;
  type: BlockType;
  content: string;
  settings?: {
    level?: 2 | 3 | 4; // Headings
    align?: 'left' | 'center' | 'right';
    fontSize?: 'small' | 'normal' | 'medium' | 'large';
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
    return { id: generateId(), type: 'paragraph', content: trimmed };
  });
};

const blocksToMarkdown = (blocks: Block[]): string => {
  return blocks.map(b => {
    if (b.type === 'heading') return `${'#'.repeat(b.settings?.level || 2)} ${b.content}`;
    if (b.type === 'quote') return `> ${b.content}`;
    if (b.type === 'image') return `![${b.settings?.altText || ''}](${b.content})`;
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

  // SEO State
  const [seoScore, setSeoScore] = useState(0);

  // Refs for focus management
  const blockRefs = useRef<{ [key: string]: HTMLTextAreaElement | HTMLInputElement | null }>({});

  // Initialize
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
      if (initialPost.seo) setSeoScore(initialPost.seo.seoScore);
    } else {
      setBlocks([{ id: generateId(), type: 'paragraph', content: '' }]);
    }
  }, [initialPost]);

  // Focus active block
  useEffect(() => {
    if (activeBlockId && blockRefs.current[activeBlockId]) {
      blockRefs.current[activeBlockId]?.focus();
    }
  }, [activeBlockId]);

  // --- BLOCK ACTIONS ---

  const updateBlock = (id: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...updates } : b));
    
    // Check for Slash Command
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
       settings: type === 'heading' ? { level: 2 } : {} 
    };
    
    setBlocks(prev => {
       if (!afterId) {
          const lastId = prev.length > 0 ? prev[prev.length - 1].id : null;
          return [...prev, newBlock];
       }
       const index = prev.findIndex(b => b.id === afterId);
       const newBlocks = [...prev];
       newBlocks.splice(index + 1, 0, newBlock);
       return newBlocks;
    });
    setActiveBlockId(newBlock.id);
    setInserterOpen(false);
    setSlashMenuBlockId(null);
  };

  const deleteBlock = (id: string) => {
    setBlocks(prev => {
       const index = prev.findIndex(b => b.id === id);
       const newBlocks = prev.filter(b => b.id !== id);
       
       // Focus previous block if exists
       if (index > 0) {
          setActiveBlockId(prev[index - 1].id);
       } else if (newBlocks.length > 0) {
          setActiveBlockId(newBlocks[0].id);
       }
       
       return newBlocks;
    });
  };

  const handleKeyDown = (e: KeyboardEvent, blockId: string) => {
     if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        addBlock('paragraph', blockId);
     }
     if (e.key === 'Backspace') {
        const block = blocks.find(b => b.id === blockId);
        if (block && block.content === '') {
           e.preventDefault();
           deleteBlock(blockId);
        }
     }
     if (e.key === '/') {
        // Handled by updateBlock triggering slash menu state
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

  const transformBlock = (id: string, type: BlockType) => {
     setBlocks(prev => prev.map(b => {
        if (b.id !== id) return b;
        return {
           ...b,
           type,
           content: b.content.replace('/', ''), // remove slash if existing
           settings: type === 'heading' ? { level: 2 } : {}
        };
     }));
     setSlashMenuBlockId(null);
     // Keep focus
     setTimeout(() => blockRefs.current[id]?.focus(), 10);
  };

  const handleSave = () => {
    if (!formData.title) {
       alert('Please enter a post title.');
       return;
    }
    const newPost: BlogPost = {
       id: initialPost?.id || Date.now().toString(),
       ...formData,
       content: blocksToMarkdown(blocks),
       author: initialPost?.author || { name: 'Admin', avatar: '', role: 'Editor' }, // Mock
       date: initialPost?.date || new Date().toLocaleDateString(),
       seo: { ...initialPost?.seo, seoScore: Math.min(100, blocks.length * 10) } as any
    };
    onSave(newPost);
  };

  // --- RENDER HELPERS ---
  
  const renderBlockIcon = (type: BlockType) => {
    switch(type) {
      case 'heading': return <Type size={16}/>;
      case 'image': return <ImageIcon size={16}/>;
      case 'list': return <List size={16}/>;
      case 'quote': return <Quote size={16}/>;
      default: return <AlignLeft size={16}/>;
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#f0f0f1] font-sans text-gray-900">
      
      {/* 1. TOP TOOLBAR */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-4 flex-shrink-0 z-50">
         <div className="flex items-center space-x-2">
            <button onClick={onClose} className="p-2 hover:bg-black hover:text-white rounded text-black transition-colors" title="Back to Dashboard">
               <div className="w-6 h-6 flex items-center justify-center font-bold font-serif text-xl">W</div>
            </button>
            <div className="h-6 w-px bg-gray-200 mx-2"></div>
            <button 
               onClick={() => setInserterOpen(!inserterOpen)} 
               className={`p-2 rounded text-white transition-colors ${inserterOpen ? 'bg-gray-900' : 'bg-blue-600 hover:bg-blue-700'}`}
            >
               <Plus size={20} />
            </button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600"><Undo size={20} /></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600"><Redo size={20} /></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600"><List size={20} /></button>
         </div>

         <div className="flex items-center space-x-2">
            <button className="text-sm font-semibold text-gray-500 hover:text-blue-600 px-3 py-1.5 rounded hover:bg-gray-50">Save draft</button>
            <button className="text-sm font-semibold text-gray-500 hover:text-blue-600 px-3 py-1.5 rounded hover:bg-gray-50">Preview</button>
            <button 
               onClick={handleSave}
               className="bg-blue-600 text-white font-semibold text-sm px-4 py-2 rounded hover:bg-blue-700 transition-colors shadow-sm"
            >
               {initialPost ? 'Update' : 'Publish'}
            </button>
            <div className="h-6 w-px bg-gray-200 mx-2"></div>
            <button 
               onClick={() => { setSidebarTab('post'); setSidebarOpen(!sidebarOpen); }}
               className={`p-2 rounded ${sidebarOpen ? 'bg-gray-900 text-white' : 'hover:bg-gray-100 text-gray-600'}`}
            >
               <Settings size={20} />
            </button>
         </div>
      </div>

      <div className="flex-grow flex overflow-hidden relative">
         
         {/* INSERTER DRAWER (Floating Left) */}
         {inserterOpen && (
            <div className="absolute top-0 left-0 bottom-0 w-80 bg-white border-r border-gray-200 z-40 shadow-xl overflow-y-auto animate-fade-in-left">
               <div className="p-4">
                  <div className="relative mb-4">
                     <Search className="absolute left-3 top-2.5 text-gray-400" size={16}/>
                     <input className="w-full bg-gray-100 rounded p-2 pl-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Search blocks" />
                  </div>
                  <div className="mb-2 text-xs font-bold text-gray-500 uppercase">Text</div>
                  <div className="grid grid-cols-3 gap-2 mb-6">
                     <button onClick={() => addBlock('paragraph')} className="flex flex-col items-center justify-center p-3 hover:bg-gray-50 rounded text-gray-700 border border-transparent hover:border-gray-200">
                        <AlignLeft size={24} className="mb-2 text-gray-500"/> <span className="text-xs">Paragraph</span>
                     </button>
                     <button onClick={() => addBlock('heading')} className="flex flex-col items-center justify-center p-3 hover:bg-gray-50 rounded text-gray-700 border border-transparent hover:border-gray-200">
                        <Type size={24} className="mb-2 text-gray-500"/> <span className="text-xs">Heading</span>
                     </button>
                     <button onClick={() => addBlock('quote')} className="flex flex-col items-center justify-center p-3 hover:bg-gray-50 rounded text-gray-700 border border-transparent hover:border-gray-200">
                        <Quote size={24} className="mb-2 text-gray-500"/> <span className="text-xs">Quote</span>
                     </button>
                     <button onClick={() => addBlock('list')} className="flex flex-col items-center justify-center p-3 hover:bg-gray-50 rounded text-gray-700 border border-transparent hover:border-gray-200">
                        <List size={24} className="mb-2 text-gray-500"/> <span className="text-xs">List</span>
                     </button>
                  </div>
                  <div className="mb-2 text-xs font-bold text-gray-500 uppercase">Media</div>
                  <div className="grid grid-cols-3 gap-2">
                     <button onClick={() => addBlock('image')} className="flex flex-col items-center justify-center p-3 hover:bg-gray-50 rounded text-gray-700 border border-transparent hover:border-gray-200">
                        <ImageIcon size={24} className="mb-2 text-gray-500"/> <span className="text-xs">Image</span>
                     </button>
                  </div>
               </div>
            </div>
         )}

         {/* 2. EDITOR CANVAS */}
         <div className="flex-grow overflow-y-auto custom-scrollbar bg-[#f0f0f1] flex justify-center perspective-1000" onClick={() => setInserterOpen(false)}>
            <div className="w-full max-w-[840px] my-8 mx-4 md:mx-auto bg-white min-h-[calc(100vh-100px)] shadow-sm px-12 py-16 animate-fade-in-up transition-all">
               
               <input 
                  type="text" 
                  placeholder="Add title"
                  className="w-full text-4xl font-serif font-bold text-gray-900 placeholder-gray-400 border-none focus:ring-0 p-0 mb-8 bg-transparent"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
               />

               <div className="space-y-2">
                  {blocks.map(block => (
                     <div key={block.id} className="relative group">
                        
                        {/* BLOCK FLOATING TOOLBAR (Gutenberg Style) */}
                        {activeBlockId === block.id && (
                           <div className="absolute -top-12 left-0 bg-white shadow-lg border border-gray-200 rounded flex items-center p-1 z-20 animate-fade-in-up">
                              <button className="p-1.5 hover:bg-gray-100 rounded text-gray-700 border-r border-gray-200 mr-1" title="Change Block Type">
                                 {renderBlockIcon(block.type)}
                              </button>
                              
                              <button onClick={() => {}} className="p-1.5 hover:bg-gray-100 rounded text-gray-700"><GripVertical size={16}/></button>
                              <div className="w-px h-4 bg-gray-200 mx-1"></div>
                              
                              {/* Block Specific Toolbar Items */}
                              {block.type === 'heading' && (
                                 <div className="flex items-center">
                                    <button onClick={() => updateBlockSettings(block.id, { level: 2 })} className={`px-2 py-1 text-xs font-bold rounded ${block.settings?.level === 2 ? 'bg-gray-100' : 'hover:bg-gray-50'}`}>H2</button>
                                    <button onClick={() => updateBlockSettings(block.id, { level: 3 })} className={`px-2 py-1 text-xs font-bold rounded ${block.settings?.level === 3 ? 'bg-gray-100' : 'hover:bg-gray-50'}`}>H3</button>
                                 </div>
                              )}

                              <div className="flex items-center">
                                 <button onClick={() => updateBlockSettings(block.id, { align: 'left' })} className="p-1.5 hover:bg-gray-100 rounded text-gray-700"><AlignLeft size={16}/></button>
                                 <button onClick={() => updateBlockSettings(block.id, { align: 'center' })} className="p-1.5 hover:bg-gray-100 rounded text-gray-700"><AlignCenter size={16}/></button>
                              </div>

                              <div className="w-px h-4 bg-gray-200 mx-1"></div>
                              <button className="p-1.5 hover:bg-gray-100 rounded text-gray-700 font-bold"><Bold size={16}/></button>
                              <button className="p-1.5 hover:bg-gray-100 rounded text-gray-700 italic"><Italic size={16}/></button>
                              <button className="p-1.5 hover:bg-gray-100 rounded text-gray-700"><LinkIcon size={16}/></button>

                              <div className="w-px h-4 bg-gray-200 mx-1"></div>
                              <button onClick={() => deleteBlock(block.id)} className="p-1.5 hover:bg-red-50 rounded text-red-500"><Trash2 size={16}/></button>
                           </div>
                        )}

                        {/* BLOCK CONTENT RENDERER */}
                        <div 
                           className={`relative min-h-[1.5rem] outline-none ${activeBlockId === block.id ? '' : 'hover:bg-gray-50/50'}`}
                           onClick={(e) => { e.stopPropagation(); setActiveBlockId(block.id); setSidebarTab('block'); }}
                        >
                           {block.type === 'paragraph' && (
                              <textarea
                                 ref={el => blockRefs.current[block.id] = el}
                                 value={block.content}
                                 onChange={(e) => {
                                    updateBlock(block.id, { content: e.target.value });
                                    e.target.style.height = 'auto';
                                    e.target.style.height = e.target.scrollHeight + 'px';
                                 }}
                                 onKeyDown={(e) => handleKeyDown(e, block.id)}
                                 placeholder="Type / to choose a block"
                                 className="w-full resize-none border-none focus:ring-0 bg-transparent text-gray-800 text-lg leading-relaxed p-0 overflow-hidden"
                                 style={{ fontSize: block.settings?.fontSize === 'large' ? '1.25rem' : '1.125rem' }}
                              />
                           )}
                           
                           {block.type === 'heading' && (
                              <input
                                 ref={el => blockRefs.current[block.id] = el}
                                 value={block.content}
                                 onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                 onKeyDown={(e) => handleKeyDown(e, block.id)}
                                 className={`w-full border-none focus:ring-0 bg-transparent font-bold text-gray-900 p-0 ${block.settings?.level === 2 ? 'text-3xl mt-6 mb-3' : 'text-2xl mt-4 mb-2'}`}
                                 placeholder="Heading"
                              />
                           )}

                           {block.type === 'quote' && (
                              <div className="flex">
                                 <div className="w-1 bg-black mr-4 self-stretch"></div>
                                 <textarea
                                    ref={el => blockRefs.current[block.id] = el}
                                    value={block.content}
                                    onChange={(e) => {
                                       updateBlock(block.id, { content: e.target.value });
                                       e.target.style.height = 'auto';
                                       e.target.style.height = e.target.scrollHeight + 'px';
                                    }}
                                    onKeyDown={(e) => handleKeyDown(e, block.id)}
                                    className="w-full resize-none border-none focus:ring-0 bg-transparent text-gray-600 italic text-xl p-0 overflow-hidden"
                                    placeholder="Quote..."
                                 />
                              </div>
                           )}

                           {block.type === 'image' && (
                              <div className="bg-gray-50 rounded border border-gray-200 p-1">
                                 {block.content ? (
                                    <div className="relative">
                                       <img src={block.content} className="max-w-full h-auto mx-auto rounded" />
                                       <div className="text-center mt-2 text-xs text-gray-500">{block.settings?.caption || 'Write caption...'}</div>
                                    </div>
                                 ) : (
                                    <div className="p-8 text-center bg-gray-100 rounded">
                                       <ImageIcon className="mx-auto text-gray-400 mb-2" size={32}/>
                                       <div className="mb-2">
                                          <button className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-semibold hover:bg-blue-700">Upload</button>
                                       </div>
                                       <input 
                                          ref={el => blockRefs.current[block.id] = el}
                                          className="bg-white border border-gray-300 rounded px-2 py-1 text-xs w-64 mx-auto block"
                                          placeholder="Or paste URL"
                                          onChange={(e) => updateBlock(block.id, { content: e.target.value })}
                                          onKeyDown={(e) => handleKeyDown(e, block.id)}
                                          autoFocus
                                       />
                                    </div>
                                 )}
                              </div>
                           )}

                           {block.type === 'list' && (
                              <div className="flex items-start">
                                 <span className="mr-2 mt-1.5 text-black">•</span>
                                 <textarea
                                    ref={el => blockRefs.current[block.id] = el}
                                    value={block.content.replace(/^[-*]\s/, '')}
                                    onChange={(e) => {
                                       updateBlock(block.id, { content: `- ${e.target.value}` });
                                       e.target.style.height = 'auto';
                                       e.target.style.height = e.target.scrollHeight + 'px';
                                    }}
                                    onKeyDown={(e) => handleKeyDown(e, block.id)}
                                    className="w-full resize-none border-none focus:ring-0 bg-transparent text-gray-800 text-lg leading-relaxed p-0 overflow-hidden"
                                 />
                              </div>
                           )}

                           {/* SLASH COMMAND MENU */}
                           {slashMenuBlockId === block.id && (
                              <div className="absolute top-8 left-0 z-30 bg-white border border-gray-200 rounded-lg shadow-xl w-64 animate-fade-in-down">
                                 <div className="p-2 text-xs font-bold text-gray-500 uppercase bg-gray-50 rounded-t-lg">Turn into</div>
                                 <button onClick={() => transformBlock(block.id, 'heading')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Type size={16} className="mr-2"/> Heading</button>
                                 <button onClick={() => transformBlock(block.id, 'list')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><List size={16} className="mr-2"/> List</button>
                                 <button onClick={() => transformBlock(block.id, 'quote')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><Quote size={16} className="mr-2"/> Quote</button>
                                 <button onClick={() => transformBlock(block.id, 'image')} className="w-full text-left px-4 py-2 hover:bg-blue-50 hover:text-blue-600 flex items-center text-sm"><ImageIcon size={16} className="mr-2"/> Image</button>
                              </div>
                           )}
                        </div>
                     </div>
                  ))}
               </div>
               
               {/* Bottom Space to Click */}
               <div className="h-32 cursor-text" onClick={() => addBlock('paragraph')}></div>
            </div>
         </div>

         {/* 3. SETTINGS SIDEBAR */}
         {sidebarOpen && (
            <div className="w-[280px] bg-white border-l border-gray-200 flex flex-col flex-shrink-0 z-50 shadow-xl overflow-hidden">
               <div className="flex border-b border-gray-200">
                  <button 
                     onClick={() => setSidebarTab('post')} 
                     className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wide ${sidebarTab === 'post' ? 'border-b-2 border-blue-600 text-black' : 'text-gray-500 hover:text-black'}`}
                  >
                     Post
                  </button>
                  <button 
                     onClick={() => setSidebarTab('block')} 
                     className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wide ${sidebarTab === 'block' ? 'border-b-2 border-blue-600 text-black' : 'text-gray-500 hover:text-black'}`}
                  >
                     Block
                  </button>
               </div>

               <div className="flex-grow overflow-y-auto custom-scrollbar">
                  {sidebarTab === 'post' ? (
                     <>
                        <AccordionItem title="Summary" defaultOpen={true}>
                           <div className="space-y-4">
                              <div className="flex justify-between items-center text-sm">
                                 <span className="text-gray-600">Visibility</span>
                                 <span className="text-blue-600 font-semibold cursor-pointer">Public</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                 <span className="text-gray-600">Publish</span>
                                 <span className="text-blue-600 font-semibold cursor-pointer">Immediately</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                 <span className="text-gray-600">Template</span>
                                 <span className="text-blue-600 font-semibold cursor-pointer">Default</span>
                              </div>
                              <div className="flex justify-between items-center text-sm">
                                 <span className="text-gray-600">URL</span>
                                 <span className="text-gray-500 truncate max-w-[100px]">{formData.title.toLowerCase().replace(/ /g, '-')}</span>
                              </div>
                           </div>
                        </AccordionItem>
                        <AccordionItem title="Categories">
                           <div className="space-y-2">
                              {Object.values(Category).map(cat => (
                                 <label key={cat} className="flex items-center space-x-2 text-sm text-gray-700 cursor-pointer">
                                    <input type="checkbox" checked={formData.category === cat} onChange={() => setFormData({...formData, category: cat})} className="rounded text-blue-600 focus:ring-blue-500"/>
                                    <span>{cat}</span>
                                 </label>
                              ))}
                           </div>
                        </AccordionItem>
                        <AccordionItem title="Featured Image">
                           <div className="bg-gray-100 border border-gray-300 border-dashed rounded p-4 text-center">
                              {formData.coverImage ? (
                                 <div className="relative group">
                                    <img src={formData.coverImage} className="w-full h-32 object-cover rounded" />
                                    <button onClick={() => setFormData({...formData, coverImage: ''})} className="absolute top-1 right-1 bg-white text-red-500 p-1 rounded shadow-sm opacity-0 group-hover:opacity-100"><X size={14}/></button>
                                 </div>
                              ) : (
                                 <button className="text-gray-500 text-sm hover:text-blue-600">Set featured image</button>
                              )}
                              <input className="mt-2 w-full text-xs border border-gray-300 rounded p-1" placeholder="Image URL" value={formData.coverImage} onChange={(e) => setFormData({...formData, coverImage: e.target.value})} />
                           </div>
                        </AccordionItem>
                        <AccordionItem title="Excerpt">
                           <textarea className="w-full border border-gray-300 rounded p-2 text-sm text-gray-600 h-24" value={formData.excerpt} onChange={(e) => setFormData({...formData, excerpt: e.target.value})} />
                           <p className="text-xs text-gray-400 mt-1">Write an optional excerpt.</p>
                        </AccordionItem>
                     </>
                  ) : (
                     <>
                        {/* BLOCK SETTINGS TAB */}
                        {activeBlockId && blocks.find(b => b.id === activeBlockId) ? (
                           <div className="p-4">
                              <div className="text-xs font-bold text-gray-500 uppercase mb-4">
                                 {blocks.find(b => b.id === activeBlockId)?.type} Settings
                              </div>
                              
                              {blocks.find(b => b.id === activeBlockId)?.type === 'paragraph' && (
                                 <div className="space-y-4">
                                    <div>
                                       <label className="text-sm font-semibold text-gray-700 block mb-2">Typography</label>
                                       <select 
                                          className="w-full border border-gray-300 rounded p-2 text-sm"
                                          onChange={(e) => updateBlockSettings(activeBlockId!, { fontSize: e.target.value })}
                                       >
                                          <option value="small">Small</option>
                                          <option value="normal">Normal</option>
                                          <option value="medium">Medium</option>
                                          <option value="large">Large</option>
                                       </select>
                                    </div>
                                    <div>
                                       <label className="text-sm font-semibold text-gray-700 block mb-2">Drop Cap</label>
                                       <div className="flex items-center">
                                          <div className="w-10 h-6 bg-gray-200 rounded-full relative cursor-pointer transition-colors hover:bg-gray-300">
                                             <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                                          </div>
                                       </div>
                                    </div>
                                 </div>
                              )}

                              {blocks.find(b => b.id === activeBlockId)?.type === 'image' && (
                                 <div className="space-y-4">
                                    <div>
                                       <label className="text-sm font-semibold text-gray-700 block mb-2">Alt Text (Alternative Text)</label>
                                       <textarea 
                                          className="w-full border border-gray-300 rounded p-2 text-sm h-20"
                                          placeholder="Describe the purpose of the image..."
                                          value={blocks.find(b => b.id === activeBlockId)?.settings?.altText || ''}
                                          onChange={(e) => updateBlockSettings(activeBlockId!, { altText: e.target.value })}
                                       />
                                    </div>
                                    <div>
                                       <label className="text-sm font-semibold text-gray-700 block mb-2">Aspect Ratio</label>
                                       <select className="w-full border border-gray-300 rounded p-2 text-sm">
                                          <option>Original</option>
                                          <option>Square</option>
                                          <option>16:9</option>
                                       </select>
                                    </div>
                                 </div>
                              )}
                           </div>
                        ) : (
                           <div className="p-8 text-center text-gray-500 text-sm">
                              No block selected.
                           </div>
                        )}
                     </>
                  )}
               </div>
            </div>
         )}
      </div>
    </div>
  );
};
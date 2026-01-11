import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Category, BlogPost } from '../types';
import { Button } from './Button';
import { generateBlogPost } from '../services/geminiService';
import { 
  X, Wand2, Image as ImageIcon, Search, BarChart2, CheckCircle, XCircle, 
  ChevronDown, Settings, MoreVertical, Undo, Redo, Plus, AlignLeft, Info,
  Type, Quote, List, Trash2, ArrowUp, ArrowDown, GripVertical
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

// --- BLOCK TYPES & UTILS ---
type BlockType = 'paragraph' | 'heading' | 'image' | 'quote' | 'list';

interface Block {
  id: string;
  type: BlockType;
  content: string;
  level?: 2 | 3; // For headings
}

const generateId = () => Math.random().toString(36).substr(2, 9);

const parseMarkdownToBlocks = (md: string): Block[] => {
  if (!md) return [{ id: generateId(), type: 'paragraph', content: '' }];
  // Split by double newline to separate blocks roughly
  const lines = md.split(/\n\n+/);
  return lines.map(line => {
    const trimmed = line.trim();
    if (trimmed.startsWith('### ')) return { id: generateId(), type: 'heading', level: 3, content: trimmed.replace(/^###\s+/, '') };
    if (trimmed.startsWith('## ')) return { id: generateId(), type: 'heading', level: 2, content: trimmed.replace(/^##\s+/, '') };
    if (trimmed.startsWith('> ')) return { id: generateId(), type: 'quote', content: trimmed.replace(/^>\s+/, '') };
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) return { id: generateId(), type: 'list', content: trimmed };
    const imgMatch = trimmed.match(/!\[.*?\]\((.*?)\)/);
    if (imgMatch) return { id: generateId(), type: 'image', content: imgMatch[1] };
    return { id: generateId(), type: 'paragraph', content: trimmed };
  });
};

const blocksToMarkdown = (blocks: Block[]): string => {
  return blocks.map(b => {
    if (b.type === 'heading') return `${'#'.repeat(b.level || 2)} ${b.content}`;
    if (b.type === 'quote') return `> ${b.content}`;
    if (b.type === 'image') return `![Image](${b.content})`;
    if (b.type === 'list') return b.content; 
    return b.content;
  }).join('\n\n');
};

// --- SEO LOGIC HELPER ---
const calculateSeoScore = (content: string, title: string, keyword: string, description: string) => {
  if (!keyword) return 0;
  let score = 0;
  const lowerContent = content.toLowerCase();
  const lowerTitle = title.toLowerCase();
  const lowerKey = keyword.toLowerCase();

  // Basic SEO
  if (lowerTitle.includes(lowerKey)) score += 15;
  if (description.toLowerCase().includes(lowerKey)) score += 10;
  if (lowerTitle.startsWith(lowerKey)) score += 5;
  if (keyword.length > 2) score += 10;

  // Content SEO
  if (content.length > 300) score += 10;
  if (content.length > 600) score += 10;
  const density = (lowerContent.match(new RegExp(lowerKey, "g")) || []).length;
  if (density > 0) score += 10;
  if (density >= 3 && density <= 15) score += 10; 

  // Technical
  if (title.length >= 40 && title.length <= 60) score += 10;
  if (description.length >= 120 && description.length <= 160) score += 10;

  return Math.min(100, score);
};

// --- HELPER COMPONENT ---
interface AccordionItemProps {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

const AccordionItem: React.FC<AccordionItemProps> = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-200">
      <button type="button" onClick={() => setIsOpen(!isOpen)} className="w-full flex justify-between items-center py-4 px-4 text-sm font-semibold text-gray-700 hover:text-blue-600 bg-white">
         {title}
         <ChevronDown size={16} className={`transform transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>
      {isOpen && <div className="p-4 bg-white text-sm text-gray-600">{children}</div>}
    </div>
  );
};

export const PostEditor: React.FC<PostEditorProps> = ({ initialPost, onClose, onSave }) => {
  // Post State
  const [formData, setFormData] = useState({
    title: '',
    game: '',
    category: Category.FPS,
    coverImage: '',
    excerpt: '',
    readTime: '5 min read',
    status: 'draft' as 'published' | 'draft'
  });

  const [blocks, setBlocks] = useState<Block[]>([]);
  const [activeBlockId, setActiveBlockId] = useState<string | null>(null);

  // SEO State
  const [seoData, setSeoData] = useState({
    focusKeyword: '',
    metaTitle: '',
    metaDescription: '',
    seoScore: 0
  });
  
  // UI State
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'post' | 'seo'>('post');
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [showInserter, setShowInserter] = useState<string | null>(null); // Block ID to insert after

  // Initialize
  useEffect(() => {
    if (initialPost) {
      setFormData({
        title: initialPost.title,
        game: initialPost.game || '',
        category: initialPost.category,
        coverImage: initialPost.coverImage,
        excerpt: initialPost.excerpt,
        readTime: initialPost.readTime,
        status: initialPost.status || 'published'
      });
      setBlocks(parseMarkdownToBlocks(initialPost.content));
      if (initialPost.seo) {
        setSeoData(initialPost.seo);
      }
    } else {
       setBlocks([{ id: generateId(), type: 'paragraph', content: '' }]);
    }
  }, [initialPost]);

  // Real-time SEO Scoring
  useEffect(() => {
    const contentStr = blocksToMarkdown(blocks);
    const score = calculateSeoScore(
      contentStr, 
      seoData.metaTitle || formData.title, 
      seoData.focusKeyword, 
      seoData.metaDescription || formData.excerpt
    );
    setSeoData(prev => ({ ...prev, seoScore: score }));
  }, [blocks, formData.title, formData.excerpt, seoData.focusKeyword, seoData.metaTitle, seoData.metaDescription]);

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Block Operations
  const updateBlock = (id: string, content: string) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, content } : b));
  };

  const addBlock = (type: BlockType, afterId?: string) => {
    const newBlock: Block = { 
       id: generateId(), 
       type, 
       content: '', 
       level: type === 'heading' ? 2 : undefined 
    };
    
    setBlocks(prev => {
       if (!afterId) return [...prev, newBlock];
       const index = prev.findIndex(b => b.id === afterId);
       const newBlocks = [...prev];
       newBlocks.splice(index + 1, 0, newBlock);
       return newBlocks;
    });
    setActiveBlockId(newBlock.id);
    setShowInserter(null);
  };

  const removeBlock = (id: string) => {
     setBlocks(prev => prev.filter(b => b.id !== id));
  };

  const moveBlock = (id: string, direction: 'up' | 'down') => {
     setBlocks(prev => {
        const index = prev.findIndex(b => b.id === id);
        if (direction === 'up' && index === 0) return prev;
        if (direction === 'down' && index === prev.length - 1) return prev;
        
        const newBlocks = [...prev];
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        [newBlocks[index], newBlocks[swapIndex]] = [newBlocks[swapIndex], newBlocks[index]];
        return newBlocks;
     });
  };

  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const generated = await generateBlogPost(aiPrompt, formData.game || 'Esports', formData.category);
      setFormData(prev => ({
        ...prev,
        title: generated.title || prev.title,
        excerpt: generated.excerpt || prev.excerpt,
        readTime: generated.readTime || prev.readTime,
        game: prev.game || 'Esports' 
      }));
      if (generated.content) {
         setBlocks(parseMarkdownToBlocks(generated.content));
      }
      setShowAIPrompt(false);
    } catch (err) {
      alert("AI Generation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!formData.title) {
      alert("Title is required!");
      return;
    }
    const newPost: BlogPost = {
      id: initialPost?.id || Date.now().toString(),
      ...formData,
      content: blocksToMarkdown(blocks),
      coverImage: formData.coverImage || `https://source.unsplash.com/1600x900/?esports,gaming`,
      author: initialPost?.author || {
        name: 'Ganesh',
        avatar: 'https://randomuser.me/api/portraits/men/10.jpg',
        role: 'Administrator'
      },
      date: initialPost?.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      seo: seoData
    };
    onSave(newPost);
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getScoreColor = (score: number) => {
     if (score >= 80) return 'text-green-500 border-green-500';
     if (score >= 50) return 'text-yellow-500 border-yellow-500';
     return 'text-red-500 border-red-500';
  };

  const renderSeoChecklist = () => {
    const contentStr = blocksToMarkdown(blocks);
    const checks = [
      { label: "Focus Keyword in Title", valid: (seoData.metaTitle || formData.title).toLowerCase().includes(seoData.focusKeyword.toLowerCase()) },
      { label: "Focus Keyword in Meta Description", valid: (seoData.metaDescription || formData.excerpt).toLowerCase().includes(seoData.focusKeyword.toLowerCase()) },
      { label: "Content Length (>600 words)", valid: contentStr.split(' ').length > 600 },
      { label: "Title Length (40-60 chars)", valid: (seoData.metaTitle || formData.title).length >= 40 && (seoData.metaTitle || formData.title).length <= 60 },
      { label: "Keyword Density", valid: (contentStr.match(new RegExp(seoData.focusKeyword, "gi")) || []).length > 0 },
    ];

    if (!seoData.focusKeyword) return <p className="text-gray-500 text-sm italic">Enter a focus keyword to see analysis.</p>;

    return (
      <div className="space-y-2 mt-4">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center text-sm">
            {check.valid ? <CheckCircle size={16} className="text-green-500 mr-2 flex-shrink-0" /> : <XCircle size={16} className="text-red-500 mr-2 flex-shrink-0" />}
            <span className={check.valid ? 'text-gray-600' : 'text-gray-400'}>{check.label}</span>
          </div>
        ))}
      </div>
    );
  };

  // Block Component
  const BlockRenderer: React.FC<{ block: Block }> = ({ block }) => {
     const isActive = activeBlockId === block.id;

     return (
        <div 
           className={`group relative mb-4 transition-all ${isActive ? 'ring-2 ring-blue-100 rounded-lg -mx-2 px-2 py-1' : 'hover:bg-gray-50/50'}`}
           onClick={(e) => { e.stopPropagation(); setActiveBlockId(block.id); }}
        >
           {/* Block Controls */}
           {isActive && (
              <div className="absolute -top-10 left-0 bg-white shadow-lg border border-gray-200 rounded-lg flex items-center p-1 z-10 animate-fade-in-up">
                 <button onClick={() => moveBlock(block.id, 'up')} className="p-1.5 hover:bg-gray-100 rounded text-gray-600" title="Move Up"><ArrowUp size={16}/></button>
                 <button onClick={() => moveBlock(block.id, 'down')} className="p-1.5 hover:bg-gray-100 rounded text-gray-600" title="Move Down"><ArrowDown size={16}/></button>
                 <div className="w-px h-4 bg-gray-200 mx-1"></div>
                 <button onClick={() => removeBlock(block.id)} className="p-1.5 hover:bg-red-50 rounded text-red-500" title="Delete"><Trash2 size={16}/></button>
              </div>
           )}

           {/* Content */}
           <div className="relative">
              {block.type === 'paragraph' && (
                 <textarea
                    className="w-full bg-transparent resize-none outline-none text-gray-800 leading-relaxed overflow-hidden"
                    placeholder="Type / to choose a block"
                    value={block.content}
                    onChange={(e) => {
                       updateBlock(block.id, e.target.value);
                       e.target.style.height = 'auto';
                       e.target.style.height = e.target.scrollHeight + 'px';
                    }}
                    onFocus={(e) => {
                       e.target.style.height = 'auto';
                       e.target.style.height = e.target.scrollHeight + 'px';
                    }}
                    ref={el => { if(el) el.style.height = el.scrollHeight + 'px' }}
                 />
              )}
              {block.type === 'heading' && (
                 <input
                    className={`w-full bg-transparent outline-none font-bold text-gray-900 ${block.level === 2 ? 'text-3xl mt-4 mb-2' : 'text-2xl mt-3 mb-1'}`}
                    placeholder={`Heading ${block.level}`}
                    value={block.content}
                    onChange={(e) => updateBlock(block.id, e.target.value)}
                 />
              )}
              {block.type === 'quote' && (
                 <div className="flex">
                    <div className="w-1 bg-black mr-4 flex-shrink-0"></div>
                    <textarea
                       className="w-full bg-transparent resize-none outline-none text-xl italic text-gray-600 leading-relaxed overflow-hidden"
                       placeholder="Quote..."
                       value={block.content}
                       onChange={(e) => updateBlock(block.id, e.target.value)}
                       ref={el => { if(el) el.style.height = el.scrollHeight + 'px' }}
                    />
                 </div>
              )}
              {block.type === 'list' && (
                 <div className="flex items-start">
                    <span className="mr-2 mt-1.5 text-black">•</span>
                    <textarea
                       className="w-full bg-transparent resize-none outline-none text-gray-800 leading-relaxed overflow-hidden"
                       value={block.content.replace(/^[-*]\s/, '')}
                       onChange={(e) => updateBlock(block.id, `- ${e.target.value}`)}
                       ref={el => { if(el) el.style.height = el.scrollHeight + 'px' }}
                    />
                 </div>
              )}
              {block.type === 'image' && (
                 <div className="bg-gray-50 border border-gray-200 rounded-lg p-2">
                    {block.content ? (
                       <div className="relative group/img">
                          <img src={block.content} className="max-w-full h-auto rounded mx-auto" alt="Block content" />
                          <button 
                             onClick={() => updateBlock(block.id, '')}
                             className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover/img:opacity-100 transition-opacity"
                          >
                             <X size={16}/>
                          </button>
                       </div>
                    ) : (
                       <div className="p-8 text-center border-2 border-dashed border-gray-300 rounded">
                          <ImageIcon className="mx-auto text-gray-400 mb-2" size={32}/>
                          <input 
                             className="w-full bg-white border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
                             placeholder="Paste image URL here..."
                             value={block.content}
                             onChange={(e) => updateBlock(block.id, e.target.value)}
                             autoFocus
                          />
                       </div>
                    )}
                 </div>
              )}
           </div>

           {/* Add Block Trigger (Bottom of block) */}
           <div className="h-4 -mb-2 flex justify-center opacity-0 group-hover:opacity-100 transition-opacity">
               <button 
                  onClick={() => setShowInserter(showInserter === block.id ? null : block.id)}
                  className="bg-gray-900 text-white rounded-full p-1 shadow-sm hover:scale-110 transition-transform"
               >
                  <Plus size={14} />
               </button>
           </div>

           {/* Inserter Popup */}
           {showInserter === block.id && (
              <div className="absolute left-1/2 transform -translate-x-1/2 top-full mt-2 bg-white shadow-xl border border-gray-200 rounded-lg p-2 z-20 w-64 flex flex-wrap gap-2 animate-fade-in-down">
                 <button onClick={() => addBlock('paragraph', block.id)} className="flex flex-col items-center justify-center w-12 h-12 hover:bg-gray-100 rounded text-gray-700 text-[10px]"><AlignLeft size={18}/> Text</button>
                 <button onClick={() => addBlock('heading', block.id)} className="flex flex-col items-center justify-center w-12 h-12 hover:bg-gray-100 rounded text-gray-700 text-[10px]"><Type size={18}/> Head</button>
                 <button onClick={() => addBlock('image', block.id)} className="flex flex-col items-center justify-center w-12 h-12 hover:bg-gray-100 rounded text-gray-700 text-[10px]"><ImageIcon size={18}/> Img</button>
                 <button onClick={() => addBlock('list', block.id)} className="flex flex-col items-center justify-center w-12 h-12 hover:bg-gray-100 rounded text-gray-700 text-[10px]"><List size={18}/> List</button>
                 <button onClick={() => addBlock('quote', block.id)} className="flex flex-col items-center justify-center w-12 h-12 hover:bg-gray-100 rounded text-gray-700 text-[10px]"><Quote size={18}/> Quote</button>
              </div>
           )}
        </div>
     );
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#f0f0f1] font-sans text-gray-900">
      
      {/* 1. GUTENBERG TOP TOOLBAR */}
      <div className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-2 flex-shrink-0 shadow-sm z-20">
         <div className="flex items-center space-x-1">
            <button onClick={onClose} className="p-2 hover:bg-black hover:text-white rounded transition-colors text-black bg-black/5" title="Close Editor">
               <div className="w-5 h-5 flex items-center justify-center font-bold font-serif">W</div>
            </button>
            <div className="relative">
               <button onClick={() => addBlock('paragraph')} className="p-2 hover:bg-gray-100 rounded text-blue-600 bg-blue-50 mx-2" title="Add Block"><Plus size={24} /></button>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600 hidden sm:block"><Undo size={20} /></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600 hidden sm:block"><Redo size={20} /></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600 hidden md:block"><Info size={20} /></button>
            <button className="p-2 hover:bg-gray-100 rounded text-gray-600 hidden md:block"><AlignLeft size={20} /></button>
         </div>

         <div className="flex items-center space-x-2">
            <button className="text-sm font-semibold text-gray-500 hover:text-blue-600 px-2 hidden sm:block">Save draft</button>
            <button className="text-sm font-semibold text-gray-500 hover:text-blue-600 px-2 hidden sm:block">Preview</button>
            <button 
              onClick={handleSave}
              className="bg-blue-600 text-white font-semibold text-sm px-4 py-2 rounded hover:bg-blue-700 transition-colors"
            >
              {initialPost ? 'Update' : 'Publish'}
            </button>
            <button 
               onClick={() => { setSidebarTab('seo'); setSidebarOpen(true); }}
               className={`p-2 rounded hover:bg-gray-100 flex items-center space-x-1 ${sidebarTab === 'seo' && sidebarOpen ? 'text-blue-600 bg-gray-100' : 'text-gray-600'}`}
               title="RankMath SEO"
            >
              <div className="flex items-center">
                 <span className={`w-2 h-2 rounded-full mr-1 ${getScoreBg(seoData.seoScore)}`}></span>
                 <BarChart2 size={20} />
              </div>
            </button>
            <button 
               onClick={() => { setSidebarTab('post'); setSidebarOpen(!sidebarOpen); }}
               className={`p-2 rounded hover:bg-gray-100 ${sidebarOpen && sidebarTab === 'post' ? 'text-black bg-gray-100' : 'text-gray-600'}`}
            >
               <Settings size={20} />
            </button>
            <button className="p-2 rounded hover:bg-gray-100 text-gray-600"><MoreVertical size={20} /></button>
         </div>
      </div>

      <div className="flex-grow flex overflow-hidden relative">
        
        {/* 2. EDITOR CANVAS */}
        <div 
            className="flex-grow overflow-y-auto custom-scrollbar flex justify-center bg-[#f0f0f1] relative" 
            onClick={() => { if(window.innerWidth < 768) setSidebarOpen(false); }}
         >
           <div className="w-full max-w-[840px] my-8 mx-4 md:mx-auto bg-white min-h-[calc(100vh-100px)] shadow-sm px-8 md:px-16 py-12 relative animate-fade-in-up">
              
              {/* AI Button Floating */}
              <button 
                onClick={(e) => { e.stopPropagation(); setShowAIPrompt(!showAIPrompt); }}
                className="absolute -top-4 -right-4 md:top-8 md:-right-16 bg-white p-3 rounded-full shadow-lg border border-gray-200 text-purple-600 hover:scale-110 transition-transform z-10"
                title="AI Writer"
              >
                 <Wand2 size={24} />
              </button>

              {/* AI Prompt */}
              {showAIPrompt && (
                <div className="absolute top-20 right-0 left-0 mx-8 md:mx-16 z-20 bg-white border border-gray-200 rounded-lg shadow-xl p-4 animate-fade-in-down" onClick={(e) => e.stopPropagation()}>
                   <h3 className="text-sm font-bold text-gray-700 mb-2 flex items-center"><Wand2 size={14} className="mr-1"/> Generate Content</h3>
                   <div className="flex gap-2">
                    <input 
                      className="flex-grow bg-gray-50 border border-gray-300 rounded p-2 text-sm focus:outline-none focus:border-blue-500 text-black"
                      placeholder="Topic..."
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                    />
                    <Button size="sm" onClick={handleAIGenerate} disabled={loading}>{loading ? '...' : 'Go'}</Button>
                  </div>
                </div>
              )}

              <div className="space-y-6 pb-20">
                 {/* Title Block (Always at top) */}
                 <div className="mb-8 group">
                    <input 
                       type="text" 
                       placeholder="Add title"
                       className="w-full bg-transparent border-none text-4xl md:text-5xl font-black text-gray-900 placeholder-gray-400 focus:ring-0 px-0 outline-none"
                       value={formData.title}
                       onChange={(e) => updateField('title', e.target.value)}
                       autoFocus
                    />
                 </div>
                 
                 {/* Dynamic Blocks */}
                 {blocks.map(block => (
                    <BlockRenderer key={block.id} block={block} />
                 ))}

                 {/* Empty State / Bottom Click Area */}
                 {blocks.length === 0 && (
                    <div 
                       className="text-gray-400 italic cursor-text p-4 border-2 border-dashed border-transparent hover:border-gray-200 rounded"
                       onClick={() => addBlock('paragraph')}
                    >
                       Start writing or type / to choose a block
                    </div>
                 )}
                 <div className="h-20" onClick={() => addBlock('paragraph')}></div>
              </div>
           </div>
        </div>

        {/* 3. SIDEBAR (Collapsible) */}
        {sidebarOpen && (
           <div className="absolute right-0 top-0 bottom-0 md:relative w-full md:w-[280px] bg-white border-l border-gray-200 flex flex-col flex-shrink-0 z-30 shadow-xl md:shadow-none animate-fade-in-left overflow-hidden">
             
             {/* Mobile Close Handle */}
             <div className="md:hidden flex justify-end p-2 border-b border-gray-200">
                <button onClick={() => setSidebarOpen(false)}><X size={20} className="text-gray-500" /></button>
             </div>

             {/* Sidebar Tabs */}
             <div className="flex border-b border-gray-200">
                <button 
                  onClick={() => setSidebarTab('post')} 
                  className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wide transition-colors ${sidebarTab === 'post' ? 'border-b-2 border-blue-600 text-black' : 'text-gray-500 hover:text-black'}`}
                >
                  Post
                </button>
                <button 
                  onClick={() => setSidebarTab('seo')} 
                  className={`flex-1 py-3 text-xs font-semibold uppercase tracking-wide transition-colors flex items-center justify-center ${sidebarTab === 'seo' ? 'border-b-2 border-blue-600 text-black' : 'text-gray-500 hover:text-black'}`}
                >
                  <span className={`w-2 h-2 rounded-full mr-1 ${getScoreBg(seoData.seoScore)}`}></span>
                  RankMath
                </button>
             </div>

             <div className="flex-grow overflow-y-auto custom-scrollbar">
                
                {/* POST SETTINGS TAB */}
                {sidebarTab === 'post' && (
                  <div>
                    <AccordionItem title="Summary" defaultOpen={true}>
                       <div className="space-y-4">
                          <div className="flex justify-between">
                             <span>Visibility</span>
                             <span className="text-blue-600 font-semibold cursor-pointer">Public</span>
                          </div>
                          <div className="flex justify-between">
                             <span>Publish</span>
                             <span className="text-blue-600 font-semibold cursor-pointer">Immediately</span>
                          </div>
                          <div className="flex justify-between">
                             <span>URL</span>
                             <span className="text-gray-500 truncate max-w-[120px]">{formData.title.slice(0,10)}...</span>
                          </div>
                          <div>
                             <label className="block mb-1 text-xs uppercase text-gray-500 font-bold">Read Time</label>
                             <input value={formData.readTime} onChange={(e) => updateField('readTime', e.target.value)} className="w-full border border-gray-300 rounded p-1 text-sm text-black" />
                          </div>
                       </div>
                    </AccordionItem>

                    <AccordionItem title="Categories">
                        <div className="max-h-40 overflow-y-auto border border-gray-200 rounded p-2 bg-gray-50">
                           {Object.values(Category).map(cat => (
                              <label key={cat} className="flex items-center space-x-2 mb-2 cursor-pointer">
                                 <input 
                                   type="radio" 
                                   name="category" 
                                   checked={formData.category === cat}
                                   onChange={() => updateField('category', cat)}
                                   className="text-blue-600 focus:ring-blue-500" 
                                 />
                                 <span className="text-gray-700">{cat}</span>
                              </label>
                           ))}
                        </div>
                    </AccordionItem>

                    <AccordionItem title="Featured Image">
                       <div className="bg-gray-100 border border-gray-300 border-dashed rounded p-4 text-center cursor-pointer hover:bg-gray-200 transition-colors relative group">
                          {formData.coverImage ? (
                            <>
                               <img src={formData.coverImage} className="w-full h-32 object-cover rounded shadow-sm" />
                               <div className="absolute inset-0 bg-black/20 hidden group-hover:flex items-center justify-center rounded">
                                  <button onClick={(e) => { e.stopPropagation(); updateField('coverImage', ''); }} className="bg-red-500 text-white p-1 rounded-full"><X size={16}/></button>
                               </div>
                            </>
                          ) : (
                            <div className="text-gray-500">
                               <ImageIcon className="mx-auto mb-2 opacity-50" />
                               <span className="text-xs">Set featured image</span>
                            </div>
                          )}
                       </div>
                       <input 
                          type="text" 
                          placeholder="Image URL"
                          className="w-full mt-2 border border-gray-300 rounded px-2 py-1 text-xs text-black"
                          value={formData.coverImage}
                          onChange={(e) => updateField('coverImage', e.target.value)}
                       />
                    </AccordionItem>

                     <AccordionItem title="Excerpt">
                       <textarea 
                          className="w-full border border-gray-300 rounded p-2 text-sm text-gray-700 focus:border-blue-500 focus:outline-none"
                          rows={4}
                          value={formData.excerpt}
                          onChange={(e) => updateField('excerpt', e.target.value)}
                          placeholder="Write an excerpt (optional)"
                       />
                    </AccordionItem>
                  </div>
                )}

                {/* RANK MATH SEO TAB */}
                {sidebarTab === 'seo' && (
                   <div className="p-4 space-y-6">
                      <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 flex items-center justify-between">
                         <span className="font-bold text-gray-600">SEO Score</span>
                         <div className={`relative w-12 h-12 rounded-full border-4 flex items-center justify-center ${getScoreColor(seoData.seoScore)} bg-white`}>
                            <span className="text-sm font-bold text-gray-800">{seoData.seoScore}</span>
                         </div>
                      </div>

                      <div>
                         <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Focus Keyword</label>
                         <div className="relative">
                            <input 
                               type="text" 
                               className="w-full bg-white border border-gray-300 rounded pl-2 pr-8 py-2 text-sm text-black focus:border-blue-500 focus:outline-none"
                               value={seoData.focusKeyword}
                               onChange={(e) => setSeoData({...seoData, focusKeyword: e.target.value})}
                               placeholder="e.g. Valorant Economy"
                            />
                            <Search size={14} className="absolute right-3 top-2.5 text-gray-400" />
                         </div>
                      </div>

                      {/* Snippet Preview */}
                      <div className="bg-white p-3 rounded border border-gray-300 shadow-sm">
                         <h4 className="text-xs font-bold text-gray-500 uppercase mb-2">Google Preview</h4>
                         <div className="font-sans">
                            <div className="flex items-center text-[11px] text-[#202124] mb-1">
                               <span className="w-4 h-4 rounded-full bg-gray-200 mr-2"></span>
                               <span className="truncate text-gray-600">metashift.gg › guides › ...</span>
                            </div>
                            <div className="text-[#1a0dab] text-lg leading-snug cursor-pointer hover:underline truncate font-medium">
                               {seoData.metaTitle || formData.title || "Post Title"}
                            </div>
                            <div className="text-[#4d5156] text-sm leading-snug mt-1 line-clamp-2">
                               {seoData.metaDescription || formData.excerpt || "Please provide a meta description..."}
                            </div>
                         </div>
                      </div>

                      <div className="space-y-3">
                         <button className="text-blue-600 text-xs font-bold flex items-center hover:underline">
                           Edit Snippet <ChevronDown size={12} className="ml-1"/>
                         </button>
                         <input 
                            className="w-full border border-gray-300 rounded px-2 py-2 text-sm text-black focus:border-blue-500 focus:outline-none"
                            placeholder="SEO Title"
                            value={seoData.metaTitle}
                            onChange={(e) => setSeoData({...seoData, metaTitle: e.target.value})}
                         />
                         <textarea 
                            className="w-full border border-gray-300 rounded px-2 py-2 text-sm text-black focus:border-blue-500 focus:outline-none"
                            placeholder="Meta Description"
                            rows={3}
                            value={seoData.metaDescription}
                            onChange={(e) => setSeoData({...seoData, metaDescription: e.target.value})}
                         />
                      </div>

                      <div className="border-t border-gray-200 pt-4">
                         <h4 className="text-xs font-bold text-gray-500 uppercase">Basic SEO</h4>
                         {renderSeoChecklist()}
                      </div>
                   </div>
                )}
             </div>
           </div>
        )}
      </div>
    </div>
  );
};
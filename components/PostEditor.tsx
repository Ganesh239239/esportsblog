import React, { useState, useEffect, useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import { Category, BlogPost } from '../types';
import { Button } from './Button';
import { generateBlogPost } from '../services/geminiService';
import { 
  X, PenTool, Loader2, Edit3, Eye, Wand2, Save, Image as ImageIcon,
  Settings, Search, BarChart2, CheckCircle, AlertCircle, XCircle, Globe, ChevronDown, ChevronUp
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

// --- SEO LOGIC HELPER ---
const calculateSeoScore = (content: string, title: string, keyword: string, description: string) => {
  if (!keyword) return 0;
  let score = 0;
  const lowerContent = content.toLowerCase();
  const lowerTitle = title.toLowerCase();
  const lowerKey = keyword.toLowerCase();

  // Basic SEO (Up to 40 points)
  if (lowerTitle.includes(lowerKey)) score += 15;
  if (description.toLowerCase().includes(lowerKey)) score += 10;
  if (lowerTitle.startsWith(lowerKey)) score += 5;
  if (keyword.length > 2) score += 10;

  // Content SEO (Up to 40 points)
  if (content.length > 300) score += 10;
  if (content.length > 600) score += 10;
  const density = (lowerContent.match(new RegExp(lowerKey, "g")) || []).length;
  if (density > 0) score += 10;
  if (density >= 3 && density <= 15) score += 10; // Optimal density

  // Technical (Up to 20 points)
  if (title.length >= 40 && title.length <= 60) score += 10;
  if (description.length >= 120 && description.length <= 160) score += 10;

  return Math.min(100, score);
};

export const PostEditor: React.FC<PostEditorProps> = ({ initialPost, onClose, onSave }) => {
  // Post State
  const [formData, setFormData] = useState({
    title: '',
    game: '',
    category: Category.FPS,
    coverImage: '',
    excerpt: '',
    content: '',
    readTime: '5 min read',
    status: 'draft' as 'published' | 'draft'
  });

  // SEO State
  const [seoData, setSeoData] = useState({
    focusKeyword: '',
    metaTitle: '',
    metaDescription: '',
    seoScore: 0
  });
  
  // UI State
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [sidebarTab, setSidebarTab] = useState<'post' | 'seo'>('post');
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  // Initialize
  useEffect(() => {
    if (initialPost) {
      setFormData({
        title: initialPost.title,
        game: initialPost.game || '',
        category: initialPost.category,
        coverImage: initialPost.coverImage,
        excerpt: initialPost.excerpt,
        content: initialPost.content,
        readTime: initialPost.readTime,
        status: initialPost.status || 'published'
      });
      if (initialPost.seo) {
        setSeoData(initialPost.seo);
      }
    }
  }, [initialPost]);

  // Real-time SEO Scoring
  useEffect(() => {
    const score = calculateSeoScore(
      formData.content, 
      seoData.metaTitle || formData.title, 
      seoData.focusKeyword, 
      seoData.metaDescription || formData.excerpt
    );
    setSeoData(prev => ({ ...prev, seoScore: score }));
  }, [formData.content, formData.title, formData.excerpt, seoData.focusKeyword, seoData.metaTitle, seoData.metaDescription]);

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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
        content: generated.content || prev.content,
        readTime: generated.readTime || prev.readTime,
        game: prev.game || 'Esports' 
      }));
      setShowAIPrompt(false);
      setActiveTab('edit');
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

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500 border-green-500';
    if (score >= 50) return 'text-yellow-500 border-yellow-500';
    return 'text-red-500 border-red-500';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 50) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // --- RENDER HELPERS ---
  const renderSeoChecklist = () => {
    const checks = [
      { label: "Focus Keyword in Title", valid: (seoData.metaTitle || formData.title).toLowerCase().includes(seoData.focusKeyword.toLowerCase()) },
      { label: "Focus Keyword in Meta Description", valid: (seoData.metaDescription || formData.excerpt).toLowerCase().includes(seoData.focusKeyword.toLowerCase()) },
      { label: "Content Length (>600 words)", valid: formData.content.split(' ').length > 600 },
      { label: "Title Length (40-60 chars)", valid: (seoData.metaTitle || formData.title).length >= 40 && (seoData.metaTitle || formData.title).length <= 60 },
      { label: "Keyword Density", valid: (formData.content.match(new RegExp(seoData.focusKeyword, "gi")) || []).length > 0 },
    ];

    if (!seoData.focusKeyword) return <p className="text-slate-500 text-sm italic">Enter a focus keyword to see analysis.</p>;

    return (
      <div className="space-y-2 mt-4">
        {checks.map((check, i) => (
          <div key={i} className="flex items-center text-sm">
            {check.valid ? <CheckCircle size={16} className="text-green-500 mr-2" /> : <XCircle size={16} className="text-red-500 mr-2" />}
            <span className={check.valid ? 'text-slate-300' : 'text-slate-400'}>{check.label}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-slate-950 font-sans">
      
      {/* 1. EDITOR TOP BAR */}
      <div className="h-16 border-b border-slate-800 bg-slate-900 flex items-center justify-between px-4 flex-shrink-0">
         <div className="flex items-center">
            <button onClick={onClose} className="mr-4 p-2 hover:bg-slate-800 rounded-full transition-colors"><X size={20} className="text-slate-400"/></button>
            <span className="font-bold text-white mr-4 hidden md:block">{initialPost ? 'Edit Post' : 'Add New Post'}</span>
            <div className="flex bg-slate-800/50 rounded-lg p-1 border border-slate-700">
               <button onClick={() => setActiveTab('edit')} className={`px-3 py-1 text-xs font-bold rounded ${activeTab === 'edit' ? 'bg-white text-slate-900 shadow' : 'text-slate-400 hover:text-white'}`}>Editor</button>
               <button onClick={() => setActiveTab('preview')} className={`px-3 py-1 text-xs font-bold rounded ${activeTab === 'preview' ? 'bg-white text-slate-900 shadow' : 'text-slate-400 hover:text-white'}`}>Preview</button>
            </div>
         </div>
         <div className="flex items-center space-x-3">
            <span className="text-slate-500 text-sm hidden md:inline">{formData.status === 'draft' ? 'Saved as Draft' : 'Published'}</span>
            <Button size="sm" variant="secondary" onClick={() => setShowAIPrompt(!showAIPrompt)} icon={<Wand2 size={14}/>}>AI Write</Button>
            <Button size="sm" onClick={handleSave}>{initialPost ? 'Update' : 'Publish'}</Button>
            <button 
              onClick={() => setSidebarTab(prev => prev === 'seo' ? 'post' : 'seo')}
              className={`p-2 rounded-lg border transition-all ${sidebarTab === 'seo' ? 'border-esports-secondary bg-esports-secondary/10 text-esports-secondary' : 'border-slate-700 text-slate-400 hover:text-white'}`}
            >
              <div className="flex items-center space-x-2">
                 <span className="font-bold text-xs">{seoData.seoScore}/100</span>
                 <BarChart2 size={18} />
              </div>
            </button>
         </div>
      </div>

      <div className="flex-grow flex overflow-hidden">
        
        {/* 2. MAIN CONTENT AREA (Gutenberg Style) */}
        <div className="flex-grow overflow-y-auto custom-scrollbar bg-[#1e1e1e]">
           <div className="max-w-4xl mx-auto py-12 px-8 min-h-screen bg-[#1e1e1e]">
              
              {/* AI Prompt */}
              {showAIPrompt && (
                <div className="mb-8 bg-slate-800 border border-slate-700 rounded-xl p-6 shadow-2xl animate-fade-in-down">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-white font-bold flex items-center"><Wand2 className="mr-2 text-esports-secondary" size={18} /> AI Assistant</h3>
                    <button onClick={() => setShowAIPrompt(false)}><X size={18} className="text-slate-400"/></button>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      className="flex-grow bg-slate-900 border border-slate-700 rounded p-3 text-white focus:outline-none focus:border-esports-secondary"
                      placeholder="e.g. Write a guide about economy management in CS2..."
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                    />
                    <Button onClick={handleAIGenerate} disabled={loading}>{loading ? 'Working...' : 'Generate'}</Button>
                  </div>
                </div>
              )}

              {activeTab === 'edit' ? (
                <div className="space-y-6">
                   <input 
                      type="text" 
                      placeholder="Add title"
                      className="w-full bg-transparent border-none text-4xl md:text-5xl font-black text-white placeholder-slate-600 focus:ring-0 px-0"
                      value={formData.title}
                      onChange={(e) => updateField('title', e.target.value)}
                   />
                   <div className="flex items-center space-x-2 text-slate-500 text-sm font-mono">
                      <span>permalink:</span>
                      <span className="text-blue-400 underline decoration-blue-400/30">
                        https://metashift.gg/guides/{formData.title.toLowerCase().replace(/ /g, '-').slice(0, 40)}
                      </span>
                   </div>
                   <textarea 
                      placeholder="Start writing or type / to choose a block"
                      className="w-full bg-transparent border-none text-lg text-slate-300 placeholder-slate-600 focus:ring-0 px-0 min-h-[600px] resize-none leading-relaxed font-serif"
                      value={formData.content}
                      onChange={(e) => updateField('content', e.target.value)}
                   />
                </div>
              ) : (
                <div className="prose prose-invert prose-lg max-w-none">
                   <h1>{formData.title}</h1>
                   {formData.coverImage && <img src={formData.coverImage} alt="Cover" className="rounded-xl shadow-lg my-8" />}
                   <ReactMarkdown>{formData.content}</ReactMarkdown>
                </div>
              )}
           </div>
        </div>

        {/* 3. SIDEBAR (WordPress Style) */}
        <div className="w-80 bg-slate-900 border-l border-slate-800 flex-shrink-0 flex flex-col overflow-hidden">
           
           {/* Sidebar Tabs */}
           <div className="flex border-b border-slate-800">
              <button 
                onClick={() => setSidebarTab('post')} 
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors ${sidebarTab === 'post' ? 'border-esports-accent text-white' : 'border-transparent text-slate-400 hover:text-white'}`}
              >
                Post
              </button>
              <button 
                onClick={() => setSidebarTab('seo')} 
                className={`flex-1 py-3 text-sm font-bold border-b-2 transition-colors flex items-center justify-center ${sidebarTab === 'seo' ? 'border-esports-secondary text-white' : 'border-transparent text-slate-400 hover:text-white'}`}
              >
                <span className={`w-2 h-2 rounded-full mr-2 ${getScoreBg(seoData.seoScore)}`}></span>
                RankMath
              </button>
           </div>

           <div className="flex-grow overflow-y-auto p-4 custom-scrollbar space-y-6">
              
              {/* POST SETTINGS TAB */}
              {sidebarTab === 'post' && (
                <>
                  {/* Status & Visibility */}
                  <div className="border-b border-slate-800 pb-4">
                     <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Summary</h3>
                     <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-400">Visibility</span>
                           <span className="text-esports-accent cursor-pointer">Public</span>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-400">Publish</span>
                           <span className="text-esports-accent cursor-pointer">Immediately</span>
                        </div>
                        <div className="flex justify-between text-sm">
                           <span className="text-slate-400">URL</span>
                           <span className="text-slate-300 truncate max-w-[150px]">{formData.title.slice(0,15)}...</span>
                        </div>
                     </div>
                  </div>

                  {/* Categories */}
                  <div className="border-b border-slate-800 pb-4">
                     <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Categories</h3>
                     <div className="bg-slate-950 p-3 rounded border border-slate-800 max-h-40 overflow-y-auto">
                        {Object.values(Category).map(cat => (
                           <label key={cat} className="flex items-center space-x-2 mb-2 cursor-pointer">
                              <input 
                                type="radio" 
                                name="category" 
                                checked={formData.category === cat}
                                onChange={() => updateField('category', cat)}
                                className="text-esports-accent bg-slate-800 border-slate-600 focus:ring-esports-accent" 
                              />
                              <span className="text-sm text-slate-300">{cat}</span>
                           </label>
                        ))}
                     </div>
                  </div>

                  {/* Featured Image */}
                  <div className="border-b border-slate-800 pb-4">
                     <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Featured Image</h3>
                     <div className="bg-slate-950 border border-slate-800 border-dashed rounded-lg p-4 text-center cursor-pointer hover:border-slate-600 transition-colors">
                        {formData.coverImage ? (
                          <div className="relative group">
                             <img src={formData.coverImage} className="w-full h-32 object-cover rounded" />
                             <button onClick={() => updateField('coverImage', '')} className="absolute top-1 right-1 bg-red-500 p-1 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"><X size={12}/></button>
                          </div>
                        ) : (
                          <div className="text-slate-500">
                             <ImageIcon className="mx-auto mb-2 opacity-50" />
                             <span className="text-xs">Set featured image</span>
                          </div>
                        )}
                     </div>
                     <input 
                        type="text" 
                        placeholder="Or paste URL..."
                        className="w-full mt-2 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-white"
                        value={formData.coverImage}
                        onChange={(e) => updateField('coverImage', e.target.value)}
                     />
                  </div>

                   {/* Excerpt */}
                   <div>
                     <h3 className="text-xs font-bold text-slate-500 uppercase mb-3">Excerpt</h3>
                     <textarea 
                        className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-sm text-slate-300 focus:border-slate-600 focus:outline-none"
                        rows={4}
                        value={formData.excerpt}
                        onChange={(e) => updateField('excerpt', e.target.value)}
                     />
                  </div>
                </>
              )}

              {/* RANK MATH SEO TAB */}
              {sidebarTab === 'seo' && (
                 <div className="animate-fade-in-up">
                    <div className="flex items-center justify-between mb-6 bg-slate-950 p-4 rounded-lg border border-slate-800">
                       <span className="text-sm font-bold text-slate-400">SEO Score</span>
                       <div className={`relative w-16 h-16 rounded-full border-4 flex items-center justify-center ${getScoreColor(seoData.seoScore)}`}>
                          <span className="text-xl font-bold">{seoData.seoScore}</span>
                       </div>
                    </div>

                    <div className="space-y-4">
                       <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Focus Keyword</label>
                          <div className="relative">
                             <input 
                                type="text" 
                                className="w-full bg-slate-950 border border-slate-800 rounded pl-2 pr-8 py-2 text-sm text-white focus:border-esports-secondary focus:outline-none"
                                value={seoData.focusKeyword}
                                onChange={(e) => setSeoData({...seoData, focusKeyword: e.target.value})}
                                placeholder="e.g. Valorant Economy"
                             />
                             <Search size={14} className="absolute right-3 top-2.5 text-slate-500" />
                          </div>
                       </div>

                       {/* Google Preview Snippet */}
                       <div className="bg-white p-3 rounded-lg overflow-hidden border border-slate-300">
                          <h4 className="text-xs font-bold text-slate-500 uppercase mb-2">Google Preview</h4>
                          <div className="font-sans">
                             <div className="flex items-center text-[11px] text-[#202124] mb-1">
                                <span className="w-4 h-4 rounded-full bg-slate-200 mr-2"></span>
                                <span className="truncate">metashift.gg › guides › {formData.title ? formData.title.toLowerCase().replace(/ /g, '-') : 'post-url'}</span>
                             </div>
                             <div className="text-[#1a0dab] text-lg leading-snug cursor-pointer hover:underline truncate">
                                {seoData.metaTitle || formData.title || "Post Title"}
                             </div>
                             <div className="text-[#4d5156] text-sm leading-snug mt-1 line-clamp-2">
                                {seoData.metaDescription || formData.excerpt || "Please provide a meta description to see how this snippet looks in search results."}
                             </div>
                          </div>
                       </div>

                       <div className="pt-2">
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-xs font-bold text-slate-500 uppercase">Edit Snippet</label>
                            <span className={`text-[10px] ${(seoData.metaTitle || formData.title).length > 60 ? 'text-red-500' : 'text-green-500'}`}>
                               {(seoData.metaTitle || formData.title).length}/60
                            </span>
                          </div>
                          <input 
                             className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-2 text-sm text-white focus:border-esports-secondary focus:outline-none mb-3"
                             placeholder="SEO Title"
                             value={seoData.metaTitle}
                             onChange={(e) => setSeoData({...seoData, metaTitle: e.target.value})}
                          />
                          <textarea 
                             className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-2 text-sm text-white focus:border-esports-secondary focus:outline-none"
                             placeholder="Meta Description"
                             rows={3}
                             value={seoData.metaDescription}
                             onChange={(e) => setSeoData({...seoData, metaDescription: e.target.value})}
                          />
                       </div>

                       {/* Checklist */}
                       <div className="pt-4 border-t border-slate-800">
                          <h4 className="text-xs font-bold text-slate-500 uppercase">Basic SEO</h4>
                          {renderSeoChecklist()}
                       </div>
                    </div>
                 </div>
              )}

           </div>
        </div>
      </div>
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { Category, BlogPost } from '../types';
import { Button } from './Button';
import { generateBlogPost } from '../services/geminiService';
import { 
  X, PenTool, Loader2, Edit3, Eye, Wand2, Save, Image as ImageIcon
} from 'lucide-react';

interface PostEditorProps {
  initialPost?: BlogPost | null;
  onClose: () => void;
  onSave: (post: BlogPost) => void;
}

export const PostEditor: React.FC<PostEditorProps> = ({ initialPost, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    game: '',
    category: Category.FPS,
    coverImage: '',
    excerpt: '',
    content: '',
    readTime: '5 min read'
  });
  
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [showAIPrompt, setShowAIPrompt] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialPost) {
      setFormData({
        title: initialPost.title,
        game: initialPost.game || '',
        category: initialPost.category,
        coverImage: initialPost.coverImage,
        excerpt: initialPost.excerpt,
        content: initialPost.content,
        readTime: initialPost.readTime
      });
    }
  }, [initialPost]);

  // Helper to update form fields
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
      alert("AI Generation failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (!formData.title || !formData.content) {
      alert("Title and Content are required!");
      return;
    }

    const newPost: BlogPost = {
      id: initialPost?.id || Date.now().toString(),
      ...formData,
      coverImage: formData.coverImage || `https://source.unsplash.com/1600x900/?esports,gaming`,
      author: initialPost?.author || {
        name: 'Admin User',
        avatar: 'https://randomuser.me/api/portraits/lego/1.jpg',
        role: 'Editor'
      },
      date: initialPost?.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    onSave(newPost);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-esports-card border border-slate-700 rounded-2xl w-full max-w-6xl h-[95vh] flex flex-col relative shadow-2xl animate-fade-in-up overflow-hidden">
        
        {/* Header / Toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-900/50">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-white flex items-center">
              <PenTool className="mr-2 text-esports-accent" size={20} /> 
              {initialPost ? 'Edit Post' : 'New Post'}
            </h2>
            
            <div className="flex bg-slate-800 rounded-lg p-1">
              <button 
                onClick={() => setActiveTab('edit')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'edit' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
              >
                <Edit3 size={14} className="mr-1.5" /> Write
              </button>
              <button 
                onClick={() => setActiveTab('preview')}
                className={`flex items-center px-3 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'preview' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
              >
                <Eye size={14} className="mr-1.5" /> Preview
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
             <button 
                onClick={() => setShowAIPrompt(!showAIPrompt)}
                className="flex items-center text-sm font-bold text-esports-secondary hover:text-white transition-colors px-3 py-2 rounded-lg hover:bg-esports-secondary/20"
              >
               <Wand2 size={16} className="mr-2" /> AI Assistant
             </button>
             <div className="h-6 w-px bg-slate-700"></div>
             <button onClick={onClose} className="text-slate-400 hover:text-white px-3 py-2">Cancel</button>
             <Button size="sm" onClick={handleSave} icon={<Save size={16}/>}>
               {initialPost ? 'Update' : 'Publish'}
             </Button>
          </div>
        </div>

        <div className="flex flex-grow overflow-hidden">
          
          <div className="flex-grow overflow-y-auto custom-scrollbar p-6 md:p-10">
            
            {showAIPrompt && (
              <div className="mb-8 bg-gradient-to-r from-esports-secondary/10 to-blue-500/10 border border-esports-secondary/30 rounded-xl p-6 animate-fade-in-down">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-white font-bold text-lg flex items-center">
                      <Wand2 className="mr-2 text-esports-secondary" size={20} /> 
                      Magic Draft
                    </h3>
                    <p className="text-slate-400 text-sm mt-1">
                      Describe what you want to write about, and I'll generate a structured draft for you.
                    </p>
                  </div>
                  <button onClick={() => setShowAIPrompt(false)} className="text-slate-500 hover:text-white"><X size={20} /></button>
                </div>
                <form onSubmit={handleAIGenerate} className="flex gap-3">
                  <input 
                    type="text" 
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder="e.g. A comprehensive guide on economy management in CS2..."
                    className="flex-grow bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-esports-secondary focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" disabled={loading} icon={loading ? <Loader2 className="animate-spin"/> : <Wand2/>}>
                    {loading ? 'Generating...' : 'Generate'}
                  </Button>
                </form>
              </div>
            )}

            {activeTab === 'edit' && (
              <div className="space-y-6 max-w-3xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Game Title</label>
                    <input 
                      type="text" 
                      value={formData.game}
                      onChange={(e) => updateField('game', e.target.value)}
                      placeholder="e.g. Valorant"
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-esports-accent focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Category</label>
                    <select 
                      value={formData.category}
                      onChange={(e) => updateField('category', e.target.value)}
                      className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-white focus:border-esports-accent focus:outline-none transition-colors"
                    >
                      {Object.values(Category).map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Post Title</label>
                   <input 
                    type="text" 
                    value={formData.title}
                    onChange={(e) => updateField('title', e.target.value)}
                    placeholder="Enter an engaging title..."
                    className="w-full bg-transparent border-b border-slate-700 py-2 text-3xl md:text-4xl font-black text-white placeholder-slate-700 focus:border-esports-accent focus:outline-none transition-colors"
                  />
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center">
                    <ImageIcon size={14} className="mr-1"/> Cover Image URL
                   </label>
                   <input 
                    type="text" 
                    value={formData.coverImage}
                    onChange={(e) => updateField('coverImage', e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2 text-sm text-white focus:border-esports-accent focus:outline-none transition-colors"
                  />
                </div>

                <div>
                   <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Excerpt (Short Summary)</label>
                   <textarea 
                    value={formData.excerpt}
                    onChange={(e) => updateField('excerpt', e.target.value)}
                    placeholder="Briefly describe what this guide is about..."
                    rows={2}
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-3 text-slate-300 focus:border-esports-accent focus:outline-none transition-colors resize-none"
                  />
                </div>

                <div className="pt-4">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Content (Markdown Supported)</label>
                  <textarea 
                    value={formData.content}
                    onChange={(e) => updateField('content', e.target.value)}
                    placeholder="Write your guide here... Use ## for headers, * for lists, etc."
                    className="w-full h-[500px] bg-slate-900/30 border border-slate-700 rounded-xl p-6 text-slate-300 font-mono text-sm focus:border-esports-accent focus:outline-none transition-colors resize-none leading-relaxed"
                  />
                  <p className="text-xs text-slate-500 mt-2 text-right">Supports Markdown Formatting</p>
                </div>
              </div>
            )}

            {activeTab === 'preview' && (
              <div className="max-w-3xl mx-auto prose prose-lg prose-invert animate-fade-in-up">
                 <div className="text-center mb-10 border-b border-slate-800 pb-8">
                    <span className="text-esports-accent text-sm font-bold tracking-wide uppercase">{formData.category}</span>
                    <h1 className="text-4xl font-black text-white mt-4 mb-6">{formData.title || "Untitled Post"}</h1>
                    {formData.coverImage && (
                      <div className="aspect-video rounded-xl overflow-hidden mb-8 shadow-2xl">
                        <img src={formData.coverImage} alt="Cover" className="w-full h-full object-cover" />
                      </div>
                    )}
                    <p className="text-xl text-slate-300 italic leading-relaxed">{formData.excerpt}</p>
                 </div>
                 
                 <ReactMarkdown
                  components={{
                    h1: ({node, ...props}) => <h1 className="text-3xl font-bold text-white mt-8 mb-4" {...props} />,
                    h2: ({node, ...props}) => <h2 className="text-2xl font-bold text-white mt-8 mb-4 border-b border-slate-800 pb-2" {...props} />,
                    h3: ({node, ...props}) => <h3 className="text-xl font-bold text-white mt-6 mb-3" {...props} />,
                    p: ({node, ...props}) => <p className="mb-4 leading-relaxed text-slate-300" {...props} />,
                    ul: ({node, ...props}) => <ul className="list-disc pl-5 mb-4 space-y-2 text-slate-300" {...props} />,
                    li: ({node, ...props}) => <li className="" {...props} />,
                    strong: ({node, ...props}) => <strong className="font-bold text-white" {...props} />,
                    blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-esports-accent pl-4 italic text-slate-400 my-6" {...props} />,
                    code: ({node, ...props}) => <code className="bg-slate-800 px-1 py-0.5 rounded text-sm text-esports-accent font-mono" {...props} />,
                  }}
                >
                  {formData.content || "*No content yet. Switch to Write mode to start drafting!*"}
                </ReactMarkdown>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
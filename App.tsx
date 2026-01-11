import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Category, BlogPost } from './types';
import { PostCard } from './components/PostCard';
import { Button } from './components/Button';
import { AIStrategy } from './components/AIStrategy';
import { generateBlogPost } from './services/geminiService';
import { 
  Menu, X, Search, Github, Twitter, Youtube, 
  Gamepad2, Cpu, Trophy, ChevronLeft, Calendar, Star, TrendingUp,
  Radio, Flame, Mail, PenTool, Loader2, PlusCircle, Eye, Edit3, Wand2, Save, Image as ImageIcon
} from 'lucide-react';

// --- MOCK DATA ---
const INITIAL_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Mastering Economy in Valorant: When to Save vs Force',
    excerpt: 'Stop throwing rounds by buying incorrectly. We break down the math behind the Valorant economy and how top teams manage their credits to secure victory.',
    content: `## The Basics of Economy
    
Valorant is a game of resource management as much as it is a game of aim. Understanding when to buy, when to save (eco), and when to force buy can turn the tide of a match.

### The Loss Bonus

Understanding the loss bonus is critical. 
* 1 Loss: 1900 Credits
* 2 Losses: 2400 Credits
* 3+ Losses: 2900 Credits

If you force buy and lose, you reset your loss bonus and potentially ruin your economy for the next two rounds.

## When to Force?

Forcing is viable when:
1. You caught the enemy off guard.
2. It's the last round of the half.
3. You need to break the enemy's momentum.

Don't force if your team isn't on the same page. A mixed buy is a lost round 90% of the time.`,
    coverImage: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2670&auto=format&fit=crop',
    category: Category.FPS,
    author: { name: 'JettMain99', avatar: 'https://randomuser.me/api/portraits/men/32.jpg', role: 'Analyst' },
    date: 'Oct 24, 2023',
    readTime: '6 min read'
  },
  {
    id: '2',
    title: 'Dota 2 Patch 7.34: The Rise of Universal Heroes',
    excerpt: 'The meta has shifted. Universal heroes are dominating the offlane with massive stat gains. Here is why you need to pick them in your pubs.',
    content: `## The Universal Attribute

Universal heroes have changed the landscape of Dota 2. By gaining 0.7 damage per stat of any attribute, they scale incredibly well into the late game.

### Top Picks
* **Magnus**: A menace in the offlane.
* **Void Spirit**: elusive and high damage.

Build stats items like *Linken's Sphere* or *Skadi* to maximize your damage output naturally.`,
    coverImage: 'https://images.unsplash.com/photo-1542751110-97427bbecf20?q=80&w=2684&auto=format&fit=crop',
    category: Category.MOBA,
    author: { name: 'PudgeHooker', avatar: 'https://randomuser.me/api/portraits/men/1.jpg', role: 'Pro Player' },
    date: 'Oct 22, 2023',
    readTime: '8 min read'
  },
  {
    id: '3',
    title: 'Apex Legends: Best Rotation Paths for Storm Point',
    excerpt: 'Storm Point is massive. Don\'t get caught in the ring. These rotation paths ensure you always have the high ground and the advantage in final circles.',
    content: 'Full guide content here...',
    coverImage: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?q=80&w=2765&auto=format&fit=crop',
    category: Category.BATTLE_ROYALE,
    author: { name: 'WraithMain', avatar: 'https://randomuser.me/api/portraits/women/44.jpg', role: 'Coach' },
    date: 'Oct 20, 2023',
    readTime: '5 min read'
  },
  {
    id: '4',
    title: 'CS2 Smoke Lineups You Must Know on Mirage',
    excerpt: 'Mirage is the most played map. If you don\'t know the A-site executive smokes, you are holding your team back. Learn the essential lineups here.',
    content: 'Full guide content here...',
    coverImage: 'https://images.unsplash.com/photo-1624138784181-2999e46ef284?q=80&w=2671&auto=format&fit=crop',
    category: Category.FPS,
    author: { name: 'GlobalElite', avatar: 'https://randomuser.me/api/portraits/men/85.jpg', role: 'Writer' },
    date: 'Oct 18, 2023',
    readTime: '4 min read'
  },
  {
    id: '5',
    title: 'Teamfighting 101: Peel vs Dive',
    excerpt: 'Understanding your role in a teamfight is crucial. Should you dive the backline or protect your carry? We explain the decision making process.',
    content: 'Full guide content here...',
    coverImage: 'https://images.unsplash.com/photo-1560253023-3ec5d502959f?q=80&w=2669&auto=format&fit=crop',
    category: Category.MOBA,
    author: { name: 'SupportKing', avatar: 'https://randomuser.me/api/portraits/men/22.jpg', role: 'Coach' },
    date: 'Oct 15, 2023',
    readTime: '10 min read'
  },
  {
    id: '6',
    title: 'The Psychology of Clutching: Staying Cool',
    excerpt: 'How to stay calm when it is 1vX. Mental fortitude techniques used by major champions to perform under extreme pressure.',
    content: 'Full guide content here...',
    coverImage: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?q=80&w=2671&auto=format&fit=crop',
    category: Category.GENERAL,
    author: { name: 'MindGamer', avatar: 'https://randomuser.me/api/portraits/women/65.jpg', role: 'Psychologist' },
    date: 'Oct 10, 2023',
    readTime: '7 min read'
  },
  {
    id: '7',
    title: 'Ranking the Best Gaming Mice of 2024',
    excerpt: 'Lightweight, wireless, or ergonomic? We tested the top 50 mice on the market to help you find your perfect aim assist.',
    content: 'Full guide content here...',
    coverImage: 'https://images.unsplash.com/photo-1527814050087-3793815479db?q=80&w=2528&auto=format&fit=crop',
    category: Category.GENERAL,
    author: { name: 'TechReviewer', avatar: 'https://randomuser.me/api/portraits/men/50.jpg', role: 'Reviewer' },
    date: 'Oct 08, 2023',
    readTime: '12 min read'
  },
  {
    id: '8',
    title: 'StarCraft II: Terran Build Orders for Beginners',
    excerpt: 'Get your macro right. Simple, effective build orders to get you out of Bronze league and into the metal ranks.',
    content: 'Full guide content here...',
    coverImage: 'https://images.unsplash.com/photo-1533236897111-5120224d6934?q=80&w=2680&auto=format&fit=crop',
    category: Category.STRATEGY,
    author: { name: 'MaruFan', avatar: 'https://randomuser.me/api/portraits/men/11.jpg', role: 'Coach' },
    date: 'Oct 05, 2023',
    readTime: '9 min read'
  }
];

// --- COMPONENTS ---

const CreatePostModal: React.FC<{ 
  onClose: () => void, 
  onSuccess: (post: BlogPost) => void 
}> = ({ onClose, onSuccess }) => {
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

  // Helper to update form fields
  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAIGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Use existing service but repurpose it to fill the form
      const generated = await generateBlogPost(aiPrompt, formData.game || 'Esports', formData.category);
      
      setFormData(prev => ({
        ...prev,
        title: generated.title || prev.title,
        excerpt: generated.excerpt || prev.excerpt,
        content: generated.content || prev.content,
        readTime: generated.readTime || prev.readTime,
        // If game was empty, try to infer or keep generic
        game: prev.game || 'Esports' 
      }));
      
      // Close AI prompt and switch to edit mode to review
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
      id: Date.now().toString(),
      ...formData,
      // Default image if empty
      coverImage: formData.coverImage || `https://source.unsplash.com/1600x900/?esports,gaming`,
      author: {
        name: 'You', // In a real app, this comes from auth
        avatar: 'https://randomuser.me/api/portraits/lego/1.jpg',
        role: 'Editor'
      },
      date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
    };
    onSuccess(newPost);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" onClick={onClose}></div>
      <div className="bg-esports-card border border-slate-700 rounded-2xl w-full max-w-5xl h-[90vh] flex flex-col relative shadow-2xl animate-fade-in-up overflow-hidden">
        
        {/* Header / Toolbar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-900/50">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-bold text-white flex items-center">
              <PenTool className="mr-2 text-esports-accent" size={20} /> 
              Post Editor
            </h2>
            
            {/* View Toggles */}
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
             <Button size="sm" onClick={handleSave} icon={<Save size={16}/>}>Publish</Button>
          </div>
        </div>

        <div className="flex flex-grow overflow-hidden">
          
          {/* Main Scrollable Area */}
          <div className="flex-grow overflow-y-auto custom-scrollbar p-6 md:p-10">
            
            {/* AI Prompt Overlay */}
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

            {/* EDIT MODE */}
            {activeTab === 'edit' && (
              <div className="space-y-6 max-w-3xl mx-auto">
                {/* Meta Data Inputs */}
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

            {/* PREVIEW MODE */}
            {activeTab === 'preview' && (
              <div className="max-w-3xl mx-auto prose prose-lg prose-invert animate-fade-in-up">
                 {/* Preview Header */}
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
                 
                 {/* Markdown Render */}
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


// --- APP COMPONENT ---

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'ai' | 'article'>('home');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);

  const filteredPosts = selectedCategory === 'All' 
    ? posts 
    : posts.filter(p => p.category === selectedCategory);

  const handlePostClick = (post: BlogPost) => {
    setSelectedPost(post);
    setCurrentView('article');
    window.scrollTo(0, 0);
  };

  const handlePostCreated = (newPost: BlogPost) => {
    setPosts([newPost, ...posts]);
    setIsCreating(false);
    handlePostClick(newPost);
  };

  const goHome = () => {
    setCurrentView('home');
    setSelectedPost(null);
    window.scrollTo(0, 0);
  };

  const renderHeader = () => (
    <header className="sticky top-0 z-50 bg-esports-dark/95 backdrop-blur-md border-b border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer group" onClick={goHome}>
            <div className="bg-esports-accent/10 p-2 rounded-lg mr-2 group-hover:bg-esports-accent/20 transition-colors">
              <Gamepad2 className="h-6 w-6 text-esports-accent" />
            </div>
            <span className="font-black text-2xl tracking-tighter text-white">
              META<span className="text-esports-accent">SHIFT</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-8">
            <button 
              onClick={goHome} 
              className={`text-sm font-bold transition-colors ${currentView === 'home' ? 'text-esports-accent' : 'text-slate-400 hover:text-white'}`}
            >
              GUIDES
            </button>
            <button 
              onClick={() => setCurrentView('ai')} 
              className={`text-sm font-bold transition-colors flex items-center ${currentView === 'ai' ? 'text-esports-secondary' : 'text-slate-400 hover:text-white'}`}
            >
              <Cpu size={16} className="mr-1" /> AI COACH
            </button>
            <a href="#" className="text-sm font-bold text-slate-400 hover:text-white">TOURNAMENTS</a>
            <a href="#" className="text-sm font-bold text-slate-400 hover:text-white">GEAR</a>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <button 
              onClick={() => setIsCreating(true)}
              className="flex items-center text-sm font-semibold text-esports-accent bg-esports-accent/10 px-3 py-1.5 rounded-lg hover:bg-esports-accent/20 transition-colors border border-esports-accent/20"
            >
               <PenTool size={16} className="mr-2" /> Write Guide
            </button>
            <button className="text-slate-400 hover:text-white transition-colors">
              <Search size={20} />
            </button>
            <Button variant="primary" size="sm">Subscribe</Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-4">
             <button 
              onClick={() => setIsCreating(true)}
              className="flex items-center text-esports-accent bg-esports-accent/10 p-2 rounded-lg"
            >
               <PenTool size={20} />
            </button>
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-300 hover:text-white">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 animate-fade-in-down">
          <div className="px-4 pt-2 pb-4 space-y-2">
            <button onClick={() => {goHome(); setMobileMenuOpen(false);}} className="block w-full text-left px-3 py-3 rounded-md text-base font-bold text-white hover:bg-slate-800">GUIDES</button>
            <button onClick={() => {setCurrentView('ai'); setMobileMenuOpen(false);}} className="block w-full text-left px-3 py-3 rounded-md text-base font-bold text-esports-secondary hover:bg-slate-800">AI COACH</button>
            <a href="#" className="block px-3 py-3 rounded-md text-base font-bold text-slate-400 hover:bg-slate-800">TOURNAMENTS</a>
             <a href="#" className="block px-3 py-3 rounded-md text-base font-bold text-slate-400 hover:bg-slate-800">GEAR</a>
          </div>
        </div>
      )}
    </header>
  );

  const renderFooter = () => (
    <footer className="bg-esports-card border-t border-slate-800 pt-16 pb-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center mb-4">
               <Gamepad2 className="h-6 w-6 text-esports-accent mr-2" />
               <span className="font-bold text-xl text-white">MetaShift</span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">
              Level up your game with professional insights, detailed guides, and AI-powered coaching. We help you climb the ladder.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Categories</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><a href="#" className="hover:text-esports-accent transition-colors">FPS Guides</a></li>
              <li><a href="#" className="hover:text-esports-accent transition-colors">MOBA Strategy</a></li>
              <li><a href="#" className="hover:text-esports-accent transition-colors">Battle Royale</a></li>
              <li><a href="#" className="hover:text-esports-accent transition-colors">Gear Reviews</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Company</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li><a href="#" className="hover:text-esports-accent transition-colors">About Us</a></li>
              <li><a href="#" className="hover:text-esports-accent transition-colors">Careers</a></li>
              <li><a href="#" className="hover:text-esports-accent transition-colors">Contact</a></li>
              <li><a href="#" className="hover:text-esports-accent transition-colors">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-6 uppercase tracking-wider text-sm">Connect</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-full hover:bg-esports-accent/20 hover:text-esports-accent"><Twitter size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-full hover:bg-esports-accent/20 hover:text-esports-accent"><Github size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-full hover:bg-esports-accent/20 hover:text-esports-accent"><Youtube size={20} /></a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-700 pt-8 flex flex-col md:flex-row justify-between items-center text-xs">
          <p className="text-slate-500">© 2024 MetaShift Esports. All rights reserved.</p>
          <p className="text-slate-500 mt-2 md:mt-0 flex items-center">
            Built with <span className="text-white font-semibold mx-1">React</span> & <span className="text-white font-semibold mx-1">Gemini</span>
          </p>
        </div>
      </div>
    </footer>
  );

  const renderHome = () => {
    // Separate featured post (first one)
    const featuredPost = filteredPosts.length > 0 ? filteredPosts[0] : null;
    const gridPosts = filteredPosts.length > 0 && selectedCategory === 'All' ? filteredPosts.slice(1) : filteredPosts;

    return (
      <main className="flex-grow">
        {/* Hero Section */}
        {selectedCategory === 'All' && (
          <div className="relative bg-slate-900 overflow-hidden border-b border-slate-800">
            <div className="absolute inset-0">
              <img 
                className="w-full h-full object-cover opacity-30" 
                src="https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=2670&auto=format&fit=crop" 
                alt="Esports Arena" 
              />
              <div className="absolute inset-0 bg-gradient-to-t from-esports-dark via-esports-dark/80 to-transparent"></div>
              <div className="absolute inset-0 bg-gradient-to-r from-esports-dark via-esports-dark/60 to-transparent"></div>
            </div>
            
            <div className="relative max-w-7xl mx-auto py-20 px-4 sm:px-6 lg:px-8 flex flex-col justify-end min-h-[500px]">
              <div className="max-w-3xl">
                <div className="inline-flex items-center space-x-2 bg-esports-accent/10 border border-esports-accent/20 rounded-full px-3 py-1 mb-6">
                  <span className="flex h-2 w-2 rounded-full bg-esports-accent animate-pulse"></span>
                  <span className="text-esports-accent text-xs font-bold uppercase tracking-wide">Live Patch Analysis</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-black tracking-tighter text-white mb-6 leading-none">
                  DOMINATE <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-esports-accent to-blue-600">THE META</span>
                </h1>
                <p className="text-xl text-slate-300 mb-8 max-w-2xl leading-relaxed">
                  Join 50,000+ players using MetaShift to climb the ranks. Expert guides, data-driven tier lists, and AI coaching.
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button size="lg" onClick={() => setCurrentView('ai')} icon={<Cpu size={20} />} className="shadow-[0_0_20px_rgba(56,189,248,0.3)]">
                    Ask AI Coach
                  </Button>
                  <Button size="lg" variant="outline" icon={<Trophy size={20} />}>
                    View Tier Lists
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Categories Bar */}
        <div className="sticky top-16 z-40 bg-esports-dark/95 backdrop-blur-sm border-b border-slate-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between py-4">
              <div className="flex overflow-x-auto space-x-2 pb-0 scrollbar-hide">
                {['All', ...Object.values(Category)].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat as Category | 'All')}
                    className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-all duration-200 border ${
                      selectedCategory === cat 
                        ? 'bg-esports-accent text-esports-dark border-esports-accent' 
                        : 'bg-slate-800/50 text-slate-400 border-slate-700 hover:border-slate-500 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Featured Post (Only on 'All') */}
        {selectedCategory === 'All' && featuredPost && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
             <div className="flex items-center mb-6">
                <Star className="text-esports-secondary mr-2" fill="currentColor" />
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">Featured Guide</h2>
             </div>
             
             <div 
               className="group relative rounded-2xl overflow-hidden cursor-pointer grid md:grid-cols-2 bg-esports-card border border-slate-700 hover:border-esports-secondary transition-all"
               onClick={() => handlePostClick(featuredPost)}
             >
                <div className="h-64 md:h-auto overflow-hidden">
                  <img 
                    src={featuredPost.coverImage} 
                    alt={featuredPost.title} 
                    className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
                  />
                </div>
                <div className="p-8 md:p-12 flex flex-col justify-center">
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="bg-esports-secondary/20 text-esports-secondary text-xs font-bold px-3 py-1 rounded-full uppercase">
                      {featuredPost.category}
                    </span>
                    <span className="text-slate-400 text-xs flex items-center">
                       <Calendar size={12} className="mr-1" /> {featuredPost.date}
                    </span>
                  </div>
                  <h3 className="text-2xl md:text-4xl font-black text-white mb-4 group-hover:text-esports-secondary transition-colors leading-tight">
                    {featuredPost.title}
                  </h3>
                  <p className="text-slate-400 text-lg mb-6 line-clamp-3">
                    {featuredPost.excerpt}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center">
                      <img src={featuredPost.author.avatar} alt={featuredPost.author.name} className="w-10 h-10 rounded-full mr-3 border-2 border-slate-700" />
                      <div>
                         <p className="text-sm font-bold text-white">{featuredPost.author.name}</p>
                         <p className="text-xs text-slate-500">{featuredPost.author.role}</p>
                      </div>
                    </div>
                    <span className="text-esports-secondary font-bold flex items-center">
                      Read Article <ChevronLeft size={16} className="rotate-180 ml-1" />
                    </span>
                  </div>
                </div>
             </div>
          </div>
        )}

        {/* Two-Column Layout for Main Content & Sidebar */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12">
            
            {/* Main Content Column */}
            <div className="lg:col-span-3">
              <div className="flex items-center mb-8">
                <TrendingUp className="text-esports-accent mr-2" />
                <h2 className="text-xl font-bold text-white uppercase tracking-wider">
                  {selectedCategory === 'All' ? 'Latest Guides' : `${selectedCategory} Guides`}
                </h2>
              </div>
              
              {gridPosts.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {gridPosts.map(post => (
                    <PostCard key={post.id} post={post} onClick={handlePostClick} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-20 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
                  <p className="text-slate-400 text-lg">No guides found in this category.</p>
                </div>
              )}
            </div>

            {/* Sidebar Column */}
            <div className="hidden lg:block space-y-8">
               {/* Upcoming Matches Widget */}
               <div className="bg-esports-card border border-slate-700 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                     <h3 className="font-bold text-white flex items-center">
                        <Radio size={18} className="text-red-500 mr-2 animate-pulse" /> Live Matches
                     </h3>
                     <span className="text-xs text-slate-400 hover:text-white cursor-pointer">View All</span>
                  </div>
                  <div className="space-y-4">
                     {[
                        { game: 'Valorant', t1: 'SEN', t2: 'NRG', time: 'LIVE', score: '1-1' },
                        { game: 'LoL', t1: 'T1', t2: 'GEN', time: '14:00', score: 'vs' },
                        { game: 'CS2', t1: 'FaZe', t2: 'Navi', time: '16:30', score: 'vs' }
                     ].map((match, i) => (
                        <div key={i} className="flex items-center justify-between text-sm p-3 bg-slate-900/50 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer">
                           <div className="flex flex-col">
                              <span className="text-xs text-esports-muted font-bold mb-1">{match.game}</span>
                              <span className="text-white font-semibold">{match.t1} vs {match.t2}</span>
                           </div>
                           <div className={`px-2 py-1 rounded text-xs font-bold ${match.time === 'LIVE' ? 'bg-red-500/20 text-red-500' : 'bg-slate-700 text-slate-300'}`}>
                              {match.time === 'LIVE' ? match.score : match.time}
                           </div>
                        </div>
                     ))}
                  </div>
               </div>

               {/* Trending Topics */}
               <div className="bg-esports-card border border-slate-700 rounded-xl p-6">
                  <h3 className="font-bold text-white mb-4 flex items-center">
                    <Flame size={18} className="text-orange-500 mr-2" /> Trending Now
                  </h3>
                  <div className="flex flex-wrap gap-2">
                     {['#Worlds2024', '#VCTAmericas', '#CS2Major', 'Patch 7.35', 'Iso Buffs', 'Arcane S2'].map(tag => (
                        <span key={tag} className="text-xs bg-slate-800 text-slate-300 px-3 py-1.5 rounded-full hover:bg-esports-accent/20 hover:text-esports-accent cursor-pointer transition-colors">
                           {tag}
                        </span>
                     ))}
                  </div>
               </div>

               {/* Newsletter Widget */}
               <div className="bg-gradient-to-br from-esports-secondary/20 to-blue-600/10 border border-esports-secondary/30 rounded-xl p-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-esports-secondary/20 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none"></div>
                  <Mail className="text-esports-secondary mb-3" size={24} />
                  <h3 className="font-bold text-white mb-2">Weekly Meta Report</h3>
                  <p className="text-xs text-slate-400 mb-4">Get the latest builds and strats delivered to your inbox every Friday.</p>
                  <div className="flex gap-2">
                     <input type="email" placeholder="Email" className="bg-slate-900 border border-slate-700 text-white text-xs rounded px-3 py-2 w-full focus:outline-none focus:border-esports-secondary" />
                     <button className="bg-esports-secondary hover:bg-purple-600 text-white rounded px-3 py-2 flex items-center justify-center">
                        <ChevronLeft size={14} className="rotate-180" />
                     </button>
                  </div>
               </div>
            </div>

          </div>
        </div>
      </main>
    );
  };

  const renderArticle = () => {
    if (!selectedPost) return null;
    
    return (
      <main className="flex-grow max-w-4xl mx-auto px-4 py-12 animate-fade-in-up">
        <button 
          onClick={goHome} 
          className="mb-8 flex items-center text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-full transition-all text-sm font-medium"
        >
          <ChevronLeft size={16} className="mr-1" /> Back to Guides
        </button>

        <article>
          <header className="mb-10 text-center">
            <div className="flex items-center justify-center space-x-2 mb-6">
               <span className="bg-esports-accent/10 text-esports-accent border border-esports-accent/20 px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase">
                {selectedPost.category}
              </span>
              <span className="text-slate-500 text-sm font-medium">•</span>
              <span className="text-slate-400 text-sm font-medium">{selectedPost.readTime}</span>
            </div>
            
            <h1 className="text-3xl md:text-5xl font-black text-white mb-8 leading-tight">
              {selectedPost.title}
            </h1>
            
            <div className="flex items-center justify-center">
               <img src={selectedPost.author.avatar} className="w-12 h-12 rounded-full mr-4 border-2 border-esports-accent" alt="author" />
               <div className="text-left">
                 <p className="text-white font-bold text-lg">{selectedPost.author.name}</p>
                 <p className="text-esports-muted text-sm">{selectedPost.author.role} • {selectedPost.date}</p>
               </div>
            </div>
          </header>

          <div className="aspect-video w-full rounded-2xl overflow-hidden mb-12 shadow-2xl border border-slate-700">
            <img 
              src={selectedPost.coverImage} 
              alt={selectedPost.title} 
              className="w-full h-full object-cover"
            />
          </div>

          <div className="prose prose-lg prose-invert max-w-none text-slate-300">
             <p className="lead text-xl md:text-2xl text-white font-light leading-relaxed mb-8">
               {selectedPost.excerpt}
             </p>
             
             <div className="w-full h-px bg-slate-800 my-10"></div>
             
             {/* Integrated Markdown Renderer */}
             <div className="markdown-content">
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
                  {selectedPost.content}
                </ReactMarkdown>
             </div>

             <div className="bg-gradient-to-br from-esports-card to-slate-900 p-8 rounded-2xl border border-l-4 border-l-esports-accent border-slate-700 my-12 shadow-lg">
                <div className="flex items-start">
                   <div className="bg-esports-accent/20 p-2 rounded-lg mr-4 mt-1">
                      <Gamepad2 className="text-esports-accent" size={24} />
                   </div>
                   <div>
                     <h3 className="text-white font-bold text-xl mb-2 mt-0">Pro Tip</h3>
                     <p className="text-slate-400 mb-0">
                       Always communicate with your team before executing a strategy. Even the best plan fails if only one person is following it.
                     </p>
                   </div>
                </div>
             </div>
          </div>
        </article>
      </main>
    );
  };

  return (
    <div className="min-h-screen bg-esports-dark flex flex-col font-sans text-slate-100 selection:bg-esports-accent selection:text-esports-dark relative">
      {renderHeader()}
      
      {currentView === 'home' && renderHome()}
      {currentView === 'article' && renderArticle()}
      {currentView === 'ai' && (
        <div className="flex-grow animate-fade-in-up">
          <AIStrategy />
        </div>
      )}

      {isCreating && (
        <CreatePostModal 
          onClose={() => setIsCreating(false)} 
          onSuccess={handlePostCreated} 
        />
      )}

      {renderFooter()}
    </div>
  );
};

export default App;
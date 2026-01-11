import React, { useState } from 'react';
import { Category, BlogPost } from './types';
import { PostCard } from './components/PostCard';
import { Button } from './components/Button';
import { AIStrategy } from './components/AIStrategy';
import { 
  Menu, X, Search, Github, Twitter, Youtube, 
  Gamepad2, Cpu, Trophy, ChevronLeft, Calendar 
} from 'lucide-react';

// --- MOCK DATA ---
const MOCK_POSTS: BlogPost[] = [
  {
    id: '1',
    title: 'Mastering Economy in Valorant: When to Save vs Force',
    excerpt: 'Stop throwing rounds by buying incorrectly. We break down the math behind the Valorant economy and how top teams manage their credits.',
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
    coverImage: 'https://picsum.photos/seed/valorant/800/600',
    category: Category.FPS,
    author: { name: 'JettMain99', avatar: 'https://picsum.photos/seed/u1/100', role: 'Analyst' },
    date: 'Oct 24, 2023',
    readTime: '6 min read'
  },
  {
    id: '2',
    title: 'Dota 2 Patch 7.34: The Rise of Universal Heroes',
    excerpt: 'The meta has shifted. Universal heroes are dominating the offlane. Here is why you need to pick them in your pubs.',
    content: 'Full guide content here...',
    coverImage: 'https://picsum.photos/seed/dota/800/600',
    category: Category.MOBA,
    author: { name: 'PudgeHooker', avatar: 'https://picsum.photos/seed/u2/100', role: 'Pro Player' },
    date: 'Oct 22, 2023',
    readTime: '8 min read'
  },
  {
    id: '3',
    title: 'Apex Legends: Best Rotation Paths for Storm Point',
    excerpt: 'Storm Point is massive. Don\'t get caught in the ring. These rotation paths ensure you always have the high ground.',
    content: 'Full guide content here...',
    coverImage: 'https://picsum.photos/seed/apex/800/600',
    category: Category.BATTLE_ROYALE,
    author: { name: 'WraithMain', avatar: 'https://picsum.photos/seed/u3/100', role: 'Coach' },
    date: 'Oct 20, 2023',
    readTime: '5 min read'
  },
  {
    id: '4',
    title: 'CS2 Smoke Lineups You Must Know on Mirage',
    excerpt: 'Mirage is the most played map. If you don\'t know the A-site executive smokes, you are holding your team back.',
    content: 'Full guide content here...',
    coverImage: 'https://picsum.photos/seed/cs2/800/600',
    category: Category.FPS,
    author: { name: 'GlobalElite', avatar: 'https://picsum.photos/seed/u4/100', role: 'Writer' },
    date: 'Oct 18, 2023',
    readTime: '4 min read'
  },
  {
    id: '5',
    title: 'Teamfighting 101: Peel vs Dive',
    excerpt: 'Understanding your role in a teamfight is crucial. Should you dive the backline or protect your carry? We explain.',
    content: 'Full guide content here...',
    coverImage: 'https://picsum.photos/seed/lol/800/600',
    category: Category.MOBA,
    author: { name: 'SupportKing', avatar: 'https://picsum.photos/seed/u5/100', role: 'Coach' },
    date: 'Oct 15, 2023',
    readTime: '10 min read'
  },
  {
    id: '6',
    title: 'The Psychology of Clutching',
    excerpt: 'How to stay calm when it is 1vX. Mental fortitude techniques used by major champions.',
    content: 'Full guide content here...',
    coverImage: 'https://picsum.photos/seed/mental/800/600',
    category: Category.GENERAL,
    author: { name: 'MindGamer', avatar: 'https://picsum.photos/seed/u6/100', role: 'Psychologist' },
    date: 'Oct 10, 2023',
    readTime: '7 min read'
  }
];

// --- APP COMPONENT ---

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'home' | 'ai' | 'article'>('home');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const filteredPosts = selectedCategory === 'All' 
    ? MOCK_POSTS 
    : MOCK_POSTS.filter(p => p.category === selectedCategory);

  const handlePostClick = (post: BlogPost) => {
    setSelectedPost(post);
    setCurrentView('article');
    window.scrollTo(0, 0);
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
          <div className="flex-shrink-0 flex items-center cursor-pointer" onClick={goHome}>
            <Gamepad2 className="h-8 w-8 text-esports-accent mr-2" />
            <span className="font-black text-2xl tracking-tighter text-white">
              META<span className="text-esports-accent">SHIFT</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex space-x-8">
            <button 
              onClick={goHome} 
              className={`text-sm font-medium transition-colors ${currentView === 'home' ? 'text-esports-accent' : 'text-slate-300 hover:text-white'}`}
            >
              Guides
            </button>
            <button 
              onClick={() => setCurrentView('ai')} 
              className={`text-sm font-medium transition-colors flex items-center ${currentView === 'ai' ? 'text-esports-secondary' : 'text-slate-300 hover:text-white'}`}
            >
              <Cpu size={16} className="mr-1" /> AI Coach
            </button>
            <a href="#" className="text-sm font-medium text-slate-300 hover:text-white">Tournaments</a>
            <a href="#" className="text-sm font-medium text-slate-300 hover:text-white">Gear</a>
          </nav>

          {/* Actions */}
          <div className="hidden md:flex items-center space-x-4">
            <button className="text-slate-400 hover:text-white transition-colors">
              <Search size={20} />
            </button>
            <Button variant="primary" size="sm">Subscribe</Button>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="text-slate-300 hover:text-white">
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            <button onClick={() => {goHome(); setMobileMenuOpen(false);}} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white hover:bg-slate-800">Guides</button>
            <button onClick={() => {setCurrentView('ai'); setMobileMenuOpen(false);}} className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-esports-secondary hover:bg-slate-800">AI Coach</button>
            <a href="#" className="block px-3 py-2 rounded-md text-base font-medium text-slate-300 hover:bg-slate-800">Tournaments</a>
          </div>
        </div>
      )}
    </header>
  );

  const renderFooter = () => (
    <footer className="bg-esports-card border-t border-slate-800 pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center mb-4">
               <Gamepad2 className="h-6 w-6 text-esports-accent mr-2" />
               <span className="font-bold text-xl text-white">MetaShift</span>
            </div>
            <p className="text-slate-400 text-sm">
              Level up your game with professional insights, detailed guides, and AI-powered coaching.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Categories</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-esports-accent">FPS Guides</a></li>
              <li><a href="#" className="hover:text-esports-accent">MOBA Strategy</a></li>
              <li><a href="#" className="hover:text-esports-accent">Battle Royale</a></li>
              <li><a href="#" className="hover:text-esports-accent">Gear Reviews</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><a href="#" className="hover:text-esports-accent">About Us</a></li>
              <li><a href="#" className="hover:text-esports-accent">Careers</a></li>
              <li><a href="#" className="hover:text-esports-accent">Contact</a></li>
              <li><a href="#" className="hover:text-esports-accent">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-white mb-4">Connect</h4>
            <div className="flex space-x-4">
              <a href="#" className="text-slate-400 hover:text-white"><Twitter size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white"><Github size={20} /></a>
              <a href="#" className="text-slate-400 hover:text-white"><Youtube size={20} /></a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-700 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">© 2024 MetaShift Esports. All rights reserved.</p>
          <p className="text-slate-500 text-sm mt-2 md:mt-0">Built with React & Gemini</p>
        </div>
      </div>
    </footer>
  );

  const renderHome = () => (
    <main className="flex-grow">
      {/* Hero Section */}
      <div className="relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            className="w-full h-full object-cover opacity-20" 
            src="https://picsum.photos/seed/esportsarena/1920/600" 
            alt="Esports Arena" 
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-transparent"></div>
        </div>
        
        <div className="relative max-w-7xl mx-auto py-24 px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-white mb-4">
            Dominate the <span className="text-esports-accent">Meta</span>
          </h1>
          <p className="mt-4 max-w-2xl text-xl text-slate-300 mb-8">
            Expert guides, patch analysis, and AI-driven strategies to help you climb the ladder faster.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <Button size="lg" onClick={() => setCurrentView('ai')} icon={<Cpu size={20} />}>
              Ask AI Coach
            </Button>
            <Button size="lg" variant="outline" icon={<Trophy size={20} />}>
              View Latest Tier Lists
            </Button>
          </div>
        </div>
      </div>

      {/* Categories */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 border-b border-slate-800">
        <div className="flex overflow-x-auto space-x-4 pb-2 scrollbar-hide">
          {['All', ...Object.values(Category)].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat as Category | 'All')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat 
                  ? 'bg-esports-accent text-esports-dark' 
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-2xl font-bold text-white">Latest Guides</h2>
          <span className="text-esports-muted text-sm">{filteredPosts.length} Articles</span>
        </div>
        
        {filteredPosts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredPosts.map(post => (
              <PostCard key={post.id} post={post} onClick={handlePostClick} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-slate-800/50 rounded-xl border border-dashed border-slate-700">
            <p className="text-slate-400 text-lg">No guides found in this category.</p>
          </div>
        )}
      </div>
    </main>
  );

  const renderArticle = () => {
    if (!selectedPost) return null;
    
    return (
      <main className="flex-grow max-w-4xl mx-auto px-4 py-12">
        <button 
          onClick={goHome} 
          className="mb-6 flex items-center text-slate-400 hover:text-esports-accent transition-colors"
        >
          <ChevronLeft size={20} className="mr-1" /> Back to Guides
        </button>

        <article className="prose prose-invert prose-lg max-w-none">
          <div className="mb-8">
            <span className="inline-block px-3 py-1 bg-esports-accent/10 text-esports-accent rounded-full text-sm font-bold mb-4">
              {selectedPost.category}
            </span>
            <h1 className="text-4xl md:text-5xl font-black text-white mb-6 leading-tight">
              {selectedPost.title}
            </h1>
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-8">
              <div className="flex items-center">
                <img src={selectedPost.author.avatar} className="w-10 h-10 rounded-full mr-3 border border-slate-600" alt="author" />
                <div>
                  <p className="text-white font-medium">{selectedPost.author.name}</p>
                  <p className="text-esports-muted text-sm">{selectedPost.author.role}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-slate-400 text-sm flex items-center justify-end">
                   <Calendar size={14} className="mr-2" /> {selectedPost.date}
                </p>
                <p className="text-slate-500 text-xs mt-1">{selectedPost.readTime}</p>
              </div>
            </div>
          </div>

          <div className="aspect-video w-full rounded-xl overflow-hidden mb-10 shadow-2xl">
            <img 
              src={selectedPost.coverImage} 
              alt={selectedPost.title} 
              className="w-full h-full object-cover"
            />
          </div>

          {/* Render simplified content - typically you'd use a markdown renderer here */}
          <div className="text-slate-300 space-y-6">
            <p className="text-xl font-light text-white leading-relaxed">{selectedPost.excerpt}</p>
            
            {/* Mock content rendering simulation */}
            <div className="whitespace-pre-line">
              {selectedPost.content}
            </div>

            <div className="bg-esports-card p-6 rounded-lg border border-l-4 border-l-esports-accent border-slate-700 my-8">
               <h3 className="text-white font-bold text-lg mb-2">Pro Tip</h3>
               <p className="text-slate-400">
                 Always communicate with your team before executing a strategy. Even the best plan fails if only one person is following it.
               </p>
            </div>
          </div>
        </article>
      </main>
    );
  };

  return (
    <div className="min-h-screen bg-esports-dark flex flex-col font-sans text-slate-100">
      {renderHeader()}
      
      {currentView === 'home' && renderHome()}
      {currentView === 'article' && renderArticle()}
      {currentView === 'ai' && (
        <div className="flex-grow">
          <AIStrategy />
        </div>
      )}

      {renderFooter()}
    </div>
  );
};

export default App;
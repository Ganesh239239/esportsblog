import React, { useState } from 'react';
import { BlogPost, Category } from '../types';
import { Button } from './Button';
import { 
  LayoutDashboard, FileText, Settings, Users, Image as ImageIcon, 
  LogOut, Plus, Edit, Trash2, Search, ExternalLink, ShieldCheck, Lock
} from 'lucide-react';

interface AdminProps {
  isAuthenticated: boolean;
  onLogin: () => void;
  onLogout: () => void;
  posts: BlogPost[];
  onEditPost: (post: BlogPost) => void;
  onDeletePost: (id: string) => void;
  onCreatePost: () => void;
}

// --- ADMIN LOGIN ---
export const AdminLogin: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === 'admin' && password === 'admin') {
      onLogin();
    } else {
      setError('Invalid credentials. Try "admin" / "admin".');
    }
  };

  return (
    <div className="min-h-screen bg-esports-dark flex items-center justify-center p-4">
      <div className="bg-esports-card border border-slate-700 w-full max-w-md p-8 rounded-2xl shadow-2xl animate-fade-in-up">
        <div className="flex justify-center mb-8">
           <div className="bg-esports-accent/10 p-4 rounded-full">
             <ShieldCheck size={40} className="text-esports-accent" />
           </div>
        </div>
        <h2 className="text-2xl font-black text-white text-center mb-2">Admin Portal</h2>
        <p className="text-slate-400 text-center mb-8">Please sign in to access the dashboard.</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Username</label>
             <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-esports-accent focus:outline-none transition-all"
              placeholder="Enter username"
             />
          </div>
          <div>
             <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Password</label>
             <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-esports-accent focus:outline-none transition-all"
              placeholder="Enter password"
             />
          </div>
          
          {error && <p className="text-red-500 text-sm font-medium text-center bg-red-500/10 py-2 rounded-lg">{error}</p>}
          
          <Button className="w-full" size="lg" icon={<Lock size={18}/>}>Sign In</Button>
        </form>
      </div>
    </div>
  );
};

// --- ADMIN DASHBOARD & LAYOUT ---
export const AdminPanel: React.FC<AdminProps> = ({ 
  isAuthenticated, onLogin, onLogout, posts, onEditPost, onDeletePost, onCreatePost 
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'posts'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');

  if (!isAuthenticated) return <AdminLogin onLogin={onLogin} />;

  const filteredPosts = posts.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));

  // Stats
  const totalViews = posts.length * 1250 + 4500; // Fake stats
  const totalComments = posts.length * 45; // Fake stats

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans text-slate-100">
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex-shrink-0 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
           <ShieldCheck className="text-esports-accent mr-3" />
           <span className="font-bold text-lg tracking-tight">MetaShift Admin</span>
        </div>
        
        <nav className="p-4 space-y-1 flex-grow">
          <button 
            onClick={() => setActiveTab('dashboard')}
            className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'dashboard' ? 'bg-esports-accent text-esports-dark' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <LayoutDashboard size={18} className="mr-3" /> Dashboard
          </button>
          <button 
            onClick={() => setActiveTab('posts')}
            className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${activeTab === 'posts' ? 'bg-esports-accent text-esports-dark' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <FileText size={18} className="mr-3" /> Posts
          </button>
          <button className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <ImageIcon size={18} className="mr-3" /> Media
          </button>
           <button className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <Users size={18} className="mr-3" /> Users
          </button>
           <button className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors">
            <Settings size={18} className="mr-3" /> Settings
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button onClick={onLogout} className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
            <LogOut size={18} className="mr-3" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-slate-900/50 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-8">
           <h1 className="text-xl font-bold text-white capitalize">{activeTab}</h1>
           <div className="flex items-center space-x-4">
              <a href="/" className="flex items-center text-sm text-esports-accent hover:text-white transition-colors">
                 Visit Site <ExternalLink size={14} className="ml-1" />
              </a>
              <div className="h-8 w-8 rounded-full bg-esports-secondary/20 border border-esports-secondary/50 flex items-center justify-center text-esports-secondary font-bold">
                A
              </div>
           </div>
        </header>

        <div className="flex-grow overflow-auto p-8">
          
          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-fade-in-up">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-esports-card border border-slate-700 p-6 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                     <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider">Total Posts</h3>
                     <FileText className="text-esports-accent" />
                  </div>
                  <p className="text-4xl font-black text-white">{posts.length}</p>
                </div>
                <div className="bg-esports-card border border-slate-700 p-6 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                     <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider">Total Views</h3>
                     <LayoutDashboard className="text-esports-secondary" />
                  </div>
                  <p className="text-4xl font-black text-white">{totalViews.toLocaleString()}</p>
                </div>
                 <div className="bg-esports-card border border-slate-700 p-6 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                     <h3 className="text-slate-400 text-sm font-bold uppercase tracking-wider">Comments</h3>
                     <Users className="text-green-500" />
                  </div>
                  <p className="text-4xl font-black text-white">{totalComments.toLocaleString()}</p>
                </div>
              </div>

              <div className="bg-esports-card border border-slate-700 rounded-xl overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-700 bg-slate-900/50">
                  <h3 className="font-bold text-white">Quick Draft</h3>
                </div>
                <div className="p-6">
                   <p className="text-slate-400 text-sm mb-4">Start writing a new post right here.</p>
                   <Button onClick={onCreatePost} icon={<Plus size={16}/>}>New Article</Button>
                </div>
              </div>
            </div>
          )}

          {/* POSTS VIEW */}
          {activeTab === 'posts' && (
             <div className="animate-fade-in-up">
                <div className="flex justify-between items-center mb-6">
                   <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-500" size={16} />
                      <input 
                        type="text" 
                        placeholder="Search posts..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white focus:outline-none focus:border-esports-accent w-64"
                      />
                   </div>
                   <Button onClick={onCreatePost} icon={<Plus size={16}/>}>Add New</Button>
                </div>

                <div className="bg-esports-card border border-slate-700 rounded-xl overflow-hidden shadow-lg">
                   <table className="w-full text-left text-sm text-slate-400">
                      <thead className="bg-slate-900 text-slate-200 uppercase font-bold text-xs tracking-wider">
                         <tr>
                            <th className="px-6 py-4">Title</th>
                            <th className="px-6 py-4">Author</th>
                            <th className="px-6 py-4">Category</th>
                            <th className="px-6 py-4">Date</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-700">
                         {filteredPosts.map(post => (
                            <tr key={post.id} className="hover:bg-slate-800/50 transition-colors">
                               <td className="px-6 py-4 font-medium text-white">
                                  {post.title}
                                  {/* Mobile only actions could go here */}
                               </td>
                               <td className="px-6 py-4 flex items-center">
                                  <img src={post.author.avatar} className="w-6 h-6 rounded-full mr-2" alt=""/>
                                  {post.author.name}
                               </td>
                               <td className="px-6 py-4">
                                  <span className="bg-slate-800 text-esports-accent px-2 py-1 rounded text-xs font-bold border border-slate-700">
                                     {post.category}
                                  </span>
                               </td>
                               <td className="px-6 py-4">{post.date}</td>
                               <td className="px-6 py-4 text-right space-x-2">
                                  <button onClick={() => onEditPost(post)} className="text-blue-400 hover:text-blue-300 p-1 hover:bg-blue-400/10 rounded transition-colors" title="Edit">
                                     <Edit size={16} />
                                  </button>
                                  <button onClick={() => onDeletePost(post.id)} className="text-red-400 hover:text-red-300 p-1 hover:bg-red-400/10 rounded transition-colors" title="Delete">
                                     <Trash2 size={16} />
                                  </button>
                               </td>
                            </tr>
                         ))}
                         {filteredPosts.length === 0 && (
                            <tr>
                               <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                  No posts found matching your search.
                               </td>
                            </tr>
                         )}
                      </tbody>
                   </table>
                </div>
             </div>
          )}

        </div>
      </main>
    </div>
  );
};
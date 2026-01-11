import React, { useState } from 'react';
import { BlogPost, Category } from '../types';
import { Button } from './Button';
import { 
  LayoutDashboard, FileText, Settings, Users, Image as ImageIcon, 
  LogOut, Plus, Edit, Trash2, Search, ExternalLink, ShieldCheck, Lock,
  MessageSquare, PaintBucket, Box, Wrench, Menu, X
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
    if (username === 'Ganesh' && password === 'Ganesh239') {
      onLogin();
    } else {
      setError('Invalid credentials.');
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
  const [activeTab, setActiveTab] = useState<'dashboard' | 'posts' | 'media' | 'comments' | 'users'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (!isAuthenticated) return <AdminLogin onLogin={onLogin} />;

  const filteredPosts = posts.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));

  // Stats
  const totalViews = posts.length * 1250 + 4500; // Fake stats
  const totalComments = posts.length * 45; // Fake stats

  const MenuItem = ({ id, label, icon: Icon, active }: any) => (
    <button 
      onClick={() => { setActiveTab(id); setMobileSidebarOpen(false); }}
      className={`w-full flex items-center px-4 py-3 text-sm font-medium transition-colors border-l-4 ${active 
        ? 'bg-slate-800 text-esports-accent border-esports-accent' 
        : 'border-transparent text-slate-400 hover:bg-slate-800 hover:text-white'}`}
    >
      <Icon size={18} className="mr-3 flex-shrink-0" /> 
      {!sidebarCollapsed && <span>{label}</span>}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-950 flex font-sans text-slate-100 relative">
      
      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileSidebarOpen(false)}></div>
      )}

      {/* Sidebar */}
      <aside className={`
          fixed md:relative z-50 h-full bg-[#1e1e1e] border-r border-slate-800 flex flex-col transition-all duration-300
          ${mobileSidebarOpen ? 'translate-x-0 w-64' : '-translate-x-full md:translate-x-0'}
          ${sidebarCollapsed && !mobileSidebarOpen ? 'md:w-16' : 'md:w-64'}
      `}>
        <div className="h-16 flex items-center px-4 border-b border-slate-800 justify-between">
           <div className="flex items-center">
             <ShieldCheck className="text-esports-accent mr-3 flex-shrink-0" />
             {(!sidebarCollapsed || mobileSidebarOpen) && <span className="font-bold text-lg tracking-tight">WP Admin</span>}
           </div>
           {mobileSidebarOpen && <button onClick={() => setMobileSidebarOpen(false)}><X size={20} className="text-slate-400"/></button>}
        </div>
        
        <nav className="flex-grow overflow-y-auto custom-scrollbar py-2">
          <MenuItem id="dashboard" label="Dashboard" icon={LayoutDashboard} active={activeTab === 'dashboard'} />
          <div className="my-2 border-t border-slate-800"></div>
          <MenuItem id="posts" label="Posts" icon={FileText} active={activeTab === 'posts'} />
          <MenuItem id="media" label="Media" icon={ImageIcon} active={activeTab === 'media'} />
          <MenuItem id="pages" label="Pages" icon={FileText} active={false} />
          <MenuItem id="comments" label="Comments" icon={MessageSquare} active={activeTab === 'comments'} />
          <div className="my-2 border-t border-slate-800"></div>
          <MenuItem id="appearance" label="Appearance" icon={PaintBucket} active={false} />
          <MenuItem id="plugins" label="Plugins" icon={Box} active={false} />
          <MenuItem id="users" label="Users" icon={Users} active={activeTab === 'users'} />
          <MenuItem id="tools" label="Tools" icon={Wrench} active={false} />
          <MenuItem id="settings" label="Settings" icon={Settings} active={false} />
        </nav>

        <div className="p-2 border-t border-slate-800 hidden md:block">
           <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="w-full flex justify-center p-2 text-slate-500 hover:bg-slate-800 rounded">
             <Menu size={20} />
           </button>
           {!sidebarCollapsed && (
             <button onClick={onLogout} className="w-full flex items-center px-4 py-2 mt-2 text-sm font-medium text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
               <LogOut size={18} className="mr-3" /> Sign Out
             </button>
           )}
        </div>
        
        {/* Mobile Sign Out */}
        <div className="p-4 border-t border-slate-800 md:hidden">
            <button onClick={onLogout} className="w-full flex items-center px-4 py-2 text-sm font-medium text-red-400 hover:bg-red-900/20 rounded-lg transition-colors">
               <LogOut size={18} className="mr-3" /> Sign Out
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-grow flex flex-col h-screen overflow-hidden bg-[#f0f0f1] w-full">
        {/* Topbar */}
        <header className="h-12 bg-[#1e1e1e] border-b border-slate-800 flex items-center justify-between px-4 md:px-6 text-slate-300 flex-shrink-0">
           <div className="flex items-center space-x-4">
              {/* Mobile Toggle */}
              <button onClick={() => setMobileSidebarOpen(true)} className="md:hidden text-slate-300">
                 <Menu size={24} />
              </button>

              <span className="font-bold text-sm text-white capitalize hidden md:inline">{activeTab}</span>
              <a href="/" target="_blank" className="flex items-center text-xs text-esports-accent hover:text-white transition-colors">
                 <ExternalLink size={12} className="mr-1" /> Visit Site
              </a>
              <div className="hidden md:flex items-center space-x-1 text-xs text-slate-400">
                 <MessageSquare size={12}/> <span>{Math.floor(Math.random() * 10)}</span>
              </div>
              <div className="hidden md:flex items-center space-x-1 text-xs text-slate-400">
                 <Plus size={12}/> <span>New</span>
              </div>
           </div>
           <div className="flex items-center space-x-3">
              <span className="text-xs text-slate-400 hidden sm:inline">Howdy, Ganesh</span>
              <img src="https://randomuser.me/api/portraits/men/10.jpg" className="w-6 h-6 rounded-full border border-slate-600" />
           </div>
        </header>

        <div className="flex-grow overflow-auto p-4 md:p-6 text-slate-800">
          
          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-fade-in-up">
              <h2 className="text-2xl font-light text-slate-800 mb-4">Dashboard</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                 {/* At a Glance */}
                 <div className="col-span-1 md:col-span-2 bg-white border border-slate-300 p-0 shadow-sm">
                    <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm">At a Glance</div>
                    <div className="p-4 grid grid-cols-2 gap-4 text-sm">
                       <div className="flex items-center text-slate-600"><FileText size={16} className="mr-2 text-slate-400"/> {posts.length} Posts</div>
                       <div className="flex items-center text-slate-600"><MessageSquare size={16} className="mr-2 text-slate-400"/> {totalComments} Comments</div>
                       <div className="flex items-center text-slate-600"><FileText size={16} className="mr-2 text-slate-400"/> 12 Pages</div>
                    </div>
                    <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 text-xs text-slate-500">
                       Running MetaShift v2.1
                    </div>
                 </div>

                 {/* Quick Draft */}
                 <div className="col-span-1 md:col-span-2 bg-white border border-slate-300 p-0 shadow-sm">
                    <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm">Quick Draft</div>
                    <div className="p-4 space-y-3">
                       <input className="w-full border border-slate-300 p-2 text-sm rounded focus:border-blue-500 focus:outline-none" placeholder="Title"/>
                       <textarea className="w-full border border-slate-300 p-2 text-sm rounded focus:border-blue-500 focus:outline-none" rows={3} placeholder="What's on your mind?"/>
                       <Button size="sm" onClick={onCreatePost}>Save Draft</Button>
                    </div>
                 </div>

                 {/* SEO Overview (RankMath style widget) */}
                 <div className="col-span-1 md:col-span-4 bg-white border border-slate-300 p-0 shadow-sm">
                    <div className="px-4 py-3 border-b border-slate-200 font-bold text-sm flex items-center">
                       <div className="w-3 h-3 bg-esports-secondary rounded-full mr-2"></div> RankMath SEO Overview
                    </div>
                    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 text-center">
                       <div>
                          <div className="text-3xl font-bold text-green-500">85</div>
                          <div className="text-xs text-slate-500 uppercase tracking-wide mt-1">Overall Score</div>
                       </div>
                       <div>
                          <div className="text-3xl font-bold text-slate-700">{posts.length}</div>
                          <div className="text-xs text-slate-500 uppercase tracking-wide mt-1">Posts Analyzed</div>
                       </div>
                       <div>
                          <div className="text-3xl font-bold text-slate-700">12</div>
                          <div className="text-xs text-slate-500 uppercase tracking-wide mt-1">Good Scores</div>
                       </div>
                       <div>
                          <div className="text-3xl font-bold text-red-500">3</div>
                          <div className="text-xs text-slate-500 uppercase tracking-wide mt-1">Needs Improvement</div>
                       </div>
                    </div>
                 </div>
              </div>
            </div>
          )}

          {/* POSTS VIEW */}
          {activeTab === 'posts' && (
             <div className="animate-fade-in-up">
                <div className="flex justify-between items-center mb-4">
                   <h2 className="text-2xl font-light text-slate-800">Posts</h2>
                   <Button onClick={onCreatePost} size="sm" icon={<Plus size={16}/>}>Add New</Button>
                </div>

                <div className="bg-white border border-slate-300 shadow-sm overflow-x-auto">
                   <div className="p-3 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center bg-slate-50 gap-3 md:gap-0">
                      <div className="text-xs space-x-2 text-slate-600">
                         <span className="font-bold text-black">All ({posts.length})</span> | 
                         <span className="text-blue-600 hover:underline cursor-pointer">Published ({posts.length - 1})</span> |
                         <span className="text-blue-600 hover:underline cursor-pointer">Drafts (1)</span>
                      </div>
                      <div className="relative w-full md:w-auto">
                         <input 
                           type="text" 
                           placeholder="Search Posts"
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                           className="border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 focus:outline-none w-full md:w-auto"
                         />
                         <button className="hidden md:inline-block ml-2 border border-slate-300 px-2 py-1 text-sm bg-white rounded hover:bg-slate-50">Search</button>
                      </div>
                   </div>

                   <table className="w-full text-left text-sm text-slate-600 min-w-[600px]">
                      <thead className="bg-white border-b border-slate-200">
                         <tr>
                            <th className="px-4 py-3 w-8"><input type="checkbox"/></th>
                            <th className="px-4 py-3 font-bold text-black">Title</th>
                            <th className="px-4 py-3 font-bold text-black">Author</th>
                            <th className="px-4 py-3 font-bold text-black">Categories</th>
                            <th className="px-4 py-3 font-bold text-black text-center">SEO</th>
                            <th className="px-4 py-3 font-bold text-black">Date</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                         {filteredPosts.map(post => (
                            <tr key={post.id} className="hover:bg-slate-50 transition-colors group">
                               <td className="px-4 py-3"><input type="checkbox"/></td>
                               <td className="px-4 py-3">
                                  <div className="font-bold text-blue-600 mb-1">{post.title} {post.status === 'draft' && <span className="text-slate-400 font-normal">— Draft</span>}</div>
                                  <div className="text-xs text-slate-400 md:opacity-0 group-hover:opacity-100 transition-opacity space-x-2">
                                     <button onClick={() => onEditPost(post)} className="text-blue-600 hover:underline">Edit</button> | 
                                     <button className="text-blue-600 hover:underline">Quick Edit</button> | 
                                     <button onClick={() => onDeletePost(post.id)} className="text-red-600 hover:underline">Trash</button> | 
                                     <button className="text-blue-600 hover:underline">View</button>
                                  </div>
                               </td>
                               <td className="px-4 py-3">{post.author.name}</td>
                               <td className="px-4 py-3">{post.category}</td>
                               <td className="px-4 py-3 text-center">
                                  <div className={`inline-block w-3 h-3 rounded-full ${!post.seo || post.seo.seoScore < 50 ? 'bg-red-500' : post.seo.seoScore < 80 ? 'bg-yellow-500' : 'bg-green-500'}`} title={`Score: ${post.seo?.seoScore || 0}`}></div>
                               </td>
                               <td className="px-4 py-3">
                                  <div className="text-slate-500">Published</div>
                                  <div>{post.date}</div>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
          )}

           {/* PLACEHOLDER FOR OTHER TABS */}
           {activeTab !== 'dashboard' && activeTab !== 'posts' && (
              <div className="flex flex-col items-center justify-center h-full text-slate-400">
                 <Wrench size={48} className="mb-4 text-slate-300"/>
                 <h2 className="text-xl font-light text-slate-600">Under Construction</h2>
                 <p>The {activeTab} module is currently being built.</p>
              </div>
           )}

        </div>
      </main>
    </div>
  );
};
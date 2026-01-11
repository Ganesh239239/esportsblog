import React, { useState } from 'react';
import { BlogPost } from '../types';
import { Button } from './Button';
import { 
  LayoutDashboard, FileText, Settings, Users, Image as ImageIcon, 
  LogOut, Plus, Search, ExternalLink, ShieldCheck, Lock,
  MessageSquare, PaintBucket, Box, Wrench, Menu, X, BarChart2, Zap, 
  Scissors, Database, Cloud, HelpCircle, ChevronDown, Bell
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
    <div className="min-h-screen bg-[#f0f0f1] flex items-center justify-center p-4 font-sans text-[#3c434a]">
      <div className="bg-white border border-[#c3c4c7] w-full max-w-sm p-6 shadow-none">
        <div className="flex justify-center mb-6">
           <div className="bg-[#1d2327] p-3 rounded-full">
             <ShieldCheck size={32} className="text-white" />
           </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
             <label className="block text-sm font-semibold text-[#3c434a] mb-1">Username or Email Address</label>
             <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-white border border-[#8c8f94] rounded-none px-3 py-1.5 text-base focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] focus:outline-none transition-all shadow-inner"
             />
          </div>
          <div>
             <label className="block text-sm font-semibold text-[#3c434a] mb-1">Password</label>
             <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-white border border-[#8c8f94] rounded-none px-3 py-1.5 text-base focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] focus:outline-none transition-all shadow-inner"
             />
          </div>
          
          {error && <div className="border-l-4 border-[#d63638] bg-white p-2 shadow-sm text-sm mb-4"><p>{error}</p></div>}
          
          <div className="flex items-center justify-between mt-6">
            <label className="flex items-center text-sm text-[#3c434a]">
              <input type="checkbox" className="mr-2 rounded-sm border-[#8c8f94] text-[#2271b1] focus:ring-[#2271b1]" />
              Remember Me
            </label>
            <button type="submit" className="bg-[#2271b1] text-white px-4 py-1.5 font-semibold text-sm rounded-md hover:bg-[#135e96] transition-colors focus:ring-2 focus:ring-offset-1 focus:ring-[#2271b1]">
              Log In
            </button>
          </div>
        </form>
        <div className="mt-4 text-sm">
          <a href="#" className="text-[#3c434a] hover:text-[#2271b1] hover:underline">Lost your password?</a>
          <br/>
          <a href="/" className="text-[#3c434a] hover:text-[#2271b1] hover:underline">← Go to MetaShift Esports</a>
        </div>
      </div>
    </div>
  );
};

// --- DASHBOARD WIDGET COMPONENTS ---

const DashboardWidget = ({ title, children, className = '' }: { title: string, children: React.ReactNode, className?: string }) => (
  <div className={`bg-white border border-[#c3c4c7] shadow-sm mb-5 ${className}`}>
    <div className="px-3 py-2 border-b border-[#c3c4c7] flex justify-between items-center bg-white">
      <h2 className="font-semibold text-sm text-[#1d2327] m-0">{title}</h2>
      <button className="text-[#787c82] hover:text-[#2271b1]"><ChevronDown size={16}/></button>
    </div>
    <div className="p-0">
      {children}
    </div>
  </div>
);

// --- ADMIN DASHBOARD & LAYOUT ---
export const AdminPanel: React.FC<AdminProps> = ({ 
  isAuthenticated, onLogin, onLogout, posts, onEditPost, onDeletePost, onCreatePost 
}) => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'posts' | 'media' | 'comments' | 'users'>('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  if (!isAuthenticated) return <AdminLogin onLogin={onLogin} />;

  const filteredPosts = posts.filter(p => p.title.toLowerCase().includes(searchTerm.toLowerCase()));

  const SidebarItem = ({ id, label, icon: Icon, active, count }: any) => (
    <button 
      onClick={() => { setActiveTab(id); setMobileSidebarOpen(false); }}
      className={`w-full flex items-center px-3 py-2 text-[13px] font-normal transition-colors relative group ${active 
        ? 'bg-[#2271b1] text-white' 
        : 'text-[#f0f0f1] hover:bg-[#191e23] hover:text-[#72aee6]'}`}
    >
      <div className="w-8 flex justify-center items-center opacity-70 group-hover:opacity-100">
        <Icon size={18} /> 
      </div>
      <span className="ml-1">{label}</span>
      {count && (
        <span className="ml-auto bg-[#d63638] text-white text-[9px] font-bold px-1.5 rounded-full shadow-sm leading-tight min-w-[18px] h-[18px] flex items-center justify-center">
          {count}
        </span>
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-[#f0f0f1] flex font-sans text-[#3c434a] relative">
      
      {/* Top Admin Bar - Fixed */}
      <header className="fixed top-0 left-0 right-0 h-8 bg-[#1d2327] z-50 flex items-center justify-between text-[#f0f0f1] text-[13px] px-0">
         <div className="flex items-center h-full">
            <div className="w-9 h-full flex items-center justify-center hover:bg-[#2c3338] cursor-pointer">
               <span className="font-serif font-bold text-lg leading-none mt-1">W</span>
            </div>
            <div className="flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer border-r border-[#2c3338] space-x-2">
               <ShieldCheck size={16} />
               <span className="font-semibold">Esportszen</span>
            </div>
            <div className="flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer border-r border-[#2c3338] space-x-1">
               <MessageSquare size={16} className="mt-0.5" />
               <span className="bg-[#464d50] text-[#f0f0f1] text-[9px] px-1.5 rounded-full">2</span>
            </div>
            <div className="flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer border-r border-[#2c3338] space-x-1">
               <Plus size={16} className="mt-0.5" />
               <span>New</span>
            </div>
            <div className="flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer border-r border-[#2c3338] space-x-1">
               <BarChart2 size={16} className="mt-0.5" />
               <span>Rank Math SEO</span>
            </div>
            <div className="flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer space-x-1">
               <span>Autoptimize</span>
            </div>
            <div className="flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer space-x-1">
               <span>Imagify</span>
            </div>
            <div className="hidden md:flex items-center px-3 h-full hover:bg-[#2c3338] cursor-pointer space-x-1">
               <span>UpdraftPlus</span>
            </div>
         </div>
         <div className="flex items-center h-full px-3 hover:bg-[#2c3338] cursor-pointer">
            <span className="mr-2">Howdy, Ganesh</span>
            <img src="https://randomuser.me/api/portraits/men/10.jpg" className="w-5 h-5 rounded-sm" alt="profile" />
         </div>
      </header>

      {/* Sidebar - Fixed Position */}
      <aside className={`
          fixed top-8 bottom-0 left-0 w-40 bg-[#1d2327] z-40 overflow-y-auto custom-scrollbar transition-transform duration-200
          ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="py-2">
          <SidebarItem id="dashboard" label="Dashboard" icon={LayoutDashboard} active={activeTab === 'dashboard'} />
          <div className="my-1 border-b border-[#2c3338]"></div>
          <SidebarItem id="home" label="Home" icon={ExternalLink} active={false} />
          <SidebarItem id="updates" label="Updates" icon={Cloud} active={false} count={5} />
          <div className="my-1 border-b border-[#2c3338]"></div>
          <SidebarItem id="stats" label="Stats" icon={BarChart2} active={false} />
          <SidebarItem id="jetpack" label="Jetpack" icon={Zap} active={false} />
          <SidebarItem id="posts" label="Posts" icon={FileText} active={activeTab === 'posts'} />
          <SidebarItem id="media" label="Media" icon={ImageIcon} active={activeTab === 'media'} />
          <SidebarItem id="pages" label="Pages" icon={FileText} active={false} />
          <SidebarItem id="comments" label="Comments" icon={MessageSquare} active={activeTab === 'comments'} count={2} />
          <div className="my-1 border-b border-[#2c3338]"></div>
          <SidebarItem id="rankmath" label="Rank Math SEO" icon={BarChart2} active={false} />
          <div className="my-1 border-b border-[#2c3338]"></div>
          <SidebarItem id="appearance" label="Appearance" icon={PaintBucket} active={false} />
          <SidebarItem id="plugins" label="Plugins" icon={Box} active={false} count={1} />
          <SidebarItem id="users" label="Users" icon={Users} active={activeTab === 'users'} />
          <SidebarItem id="tools" label="Tools" icon={Wrench} active={false} />
          <SidebarItem id="settings" label="Settings" icon={Settings} active={false} />
          <div className="my-1 border-b border-[#2c3338]"></div>
          <SidebarItem id="snippets" label="Snippets" icon={Scissors} active={false} />
          <SidebarItem id="linkwhisper" label="Link Whisper" icon={ExternalLink} active={false} />
          <SidebarItem id="updraft" label="UpdraftPlus" icon={Database} active={false} />
          
          <button onClick={onLogout} className="w-full flex items-center px-3 py-2 text-[13px] text-[#f0f0f1] hover:bg-[#191e23] hover:text-[#d63638] mt-4">
             <div className="w-8 flex justify-center items-center"><LogOut size={18}/></div>
             <span className="ml-1">Collapse Menu</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-grow md:ml-40 mt-8 min-h-[calc(100vh-32px)]">
        <div className="p-5 max-w-7xl mx-auto">
          
          {/* Dashboard Header */}
          <div className="flex justify-between items-center mb-4">
              <div className="flex items-center">
                <h1 className="text-2xl font-normal text-[#1d2327]">Dashboard</h1>
              </div>
              <div className="flex space-x-2">
                 <button className="flex items-center text-[13px] text-[#50575e] border border-[#c3c4c7] bg-white px-3 py-1 hover:border-[#8c8f94] rounded-sm">
                    Screen Options <ChevronDown size={14} className="ml-1"/>
                 </button>
                 <button className="flex items-center text-[13px] text-[#50575e] border border-[#c3c4c7] bg-white px-3 py-1 hover:border-[#8c8f94] rounded-sm">
                    Help <ChevronDown size={14} className="ml-1"/>
                 </button>
              </div>
          </div>

          {/* DASHBOARD VIEW */}
          {activeTab === 'dashboard' && (
            <>
              {/* Promo Banner */}
              <div className="bg-white border-l-4 border-[#72aee6] p-4 mb-5 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center animate-fade-in-down">
                 <div className="flex items-start">
                    <div className="bg-[#72aee6] p-2 rounded mr-4">
                       <ExternalLink className="text-white" size={24} />
                    </div>
                    <div>
                       <p className="text-[14px] text-[#3c434a] m-0">
                         Get a $15 off special coupon code for Link Whisper! You can use it now, or save it in your inbox for later.
                         <br/>
                         PLUS get all the best practices, tips, and tricks for using internal links to gain rankings and traffic!
                       </p>
                    </div>
                 </div>
                 <div className="flex items-center mt-3 md:mt-0 space-x-2">
                    <input type="text" value="esportszen239@gmail.com" readOnly className="bg-white border border-[#8c8f94] px-2 py-1 text-sm text-[#3c434a] w-56" />
                    <button className="bg-[#2271b1] text-white text-[13px] px-3 py-1.5 font-semibold rounded-sm hover:bg-[#135e96]">Get the Coupon Code & Tips</button>
                    <button className="text-[#787c82] hover:text-[#d63638] ml-2"><X size={16}/></button>
                 </div>
              </div>

              {/* Widgets Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                 
                 {/* COLUMN 1 */}
                 <div className="space-y-5">
                    
                    {/* Rank Math Overview Placeholder */}
                    <DashboardWidget title="Rank Math Overview">
                        <div className="p-4 flex items-center justify-between text-[#3c434a]">
                           <div className="flex items-center">
                              <BarChart2 size={20} className="text-[#e04562] mr-2"/>
                              <span className="font-semibold">SEO Score</span>
                           </div>
                           <span className="text-xl font-bold">85/100</span>
                        </div>
                    </DashboardWidget>

                    {/* Site Health Status */}
                    <DashboardWidget title="Site Health Status">
                        <div className="p-4">
                           <div className="flex items-start mb-4">
                              <div className="w-10 h-10 rounded-full border-4 border-[#d63638] flex-shrink-0 mr-3"></div>
                              <div>
                                 <p className="text-[13px] text-[#3c434a] mb-2 font-semibold">Should be improved</p>
                                 <p className="text-[13px] text-[#3c434a] m-0">
                                   Your site has a critical issue that should be addressed as soon as possible to improve its performance and security.
                                 </p>
                              </div>
                           </div>
                           <p className="text-[13px] text-[#3c434a] m-0">
                              Take a look at the <a href="#" className="text-[#2271b1] hover:underline">3 items</a> on the <a href="#" className="text-[#2271b1] hover:underline">Site Health screen</a>.
                           </p>
                        </div>
                    </DashboardWidget>

                    {/* At a Glance */}
                    <DashboardWidget title="At a Glance">
                        <div className="p-4">
                           <ul className="grid grid-cols-2 gap-y-2 mb-4 text-[13px] text-[#3c434a]">
                              <li className="flex items-center"><FileText size={16} className="text-[#a7aaad] mr-2"/> <a href="#" className="text-[#2271b1] hover:underline font-semibold">{posts.length} Posts</a></li>
                              <li className="flex items-center"><FileText size={16} className="text-[#a7aaad] mr-2"/> <a href="#" className="text-[#2271b1] hover:underline">4 Pages</a></li>
                              <li className="flex items-center"><MessageSquare size={16} className="text-[#a7aaad] mr-2"/> <a href="#" className="text-[#2271b1] hover:underline">1 Comment</a></li>
                              <li className="flex items-center"><MessageSquare size={16} className="text-[#d63638] mr-2"/> <a href="#" className="text-[#d63638] hover:underline">2 Comments in moderation</a></li>
                           </ul>
                           <p className="text-[13px] text-[#50575e] mb-3">WordPress 6.9 running <a href="#" className="text-[#2271b1] hover:underline">GeneratePress</a> theme.</p>
                           <p className="text-[13px] text-[#50575e] border-t border-[#f0f0f1] pt-3 m-0">
                              <a href="#" className="text-[#2271b1] hover:underline">Akismet</a> blocks spam from getting to your blog.<br/>
                              There's nothing in your <a href="#" className="text-[#2271b1] hover:underline">spam queue</a> at the moment.
                           </p>
                        </div>
                    </DashboardWidget>

                 </div>

                 {/* COLUMN 2 */}
                 <div className="space-y-5">
                    
                    {/* WordPress Events and News */}
                    <DashboardWidget title="WordPress Events and News">
                        <div className="p-4 text-[13px]">
                           <p className="text-[#3c434a] mb-2">Loading...</p>
                           <div className="flex space-x-2 text-[#2271b1]">
                              <a href="#" className="hover:underline flex items-center">Meetups <ExternalLink size={10} className="ml-0.5"/></a> | 
                              <a href="#" className="hover:underline flex items-center">WordCamps <ExternalLink size={10} className="ml-0.5"/></a> | 
                              <a href="#" className="hover:underline flex items-center">News <ExternalLink size={10} className="ml-0.5"/></a>
                           </div>
                        </div>
                    </DashboardWidget>

                    {/* Quick Draft */}
                    <DashboardWidget title="Quick Draft">
                        <div className="p-4">
                           <div className="mb-3">
                              <label className="block text-[13px] text-[#3c434a] mb-1">Title</label>
                              <input className="w-full border border-[#8c8f94] bg-white px-2 py-1.5 text-sm focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none rounded-sm shadow-inner" />
                           </div>
                           <div className="mb-3">
                              <label className="block text-[13px] text-[#3c434a] mb-1">Content</label>
                              <textarea className="w-full border border-[#8c8f94] bg-white px-2 py-1.5 text-sm focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none h-32 resize-none rounded-sm shadow-inner" placeholder="What's on your mind?"></textarea>
                           </div>
                           <button onClick={onCreatePost} className="bg-[#2271b1] text-white text-[13px] px-3 py-1.5 font-semibold rounded-sm hover:bg-[#135e96] mb-4">Save Draft</button>
                           
                           <div className="border-t border-[#f0f0f1] pt-3">
                              <p className="text-[13px] font-semibold text-[#1d2327] mb-1">Your Recent Drafts</p>
                              <ul>
                                 <li><a href="#" className="text-[13px] text-[#2271b1] hover:underline">Best Gaming Mouse for Small Hands: 7 Mice That Actually Fit</a> <time className="text-[#50575e]">Oct 24th</time></li>
                              </ul>
                           </div>
                        </div>
                    </DashboardWidget>
                 </div>

                 {/* COLUMN 3 - Empty Drag Area */}
                 <div className="space-y-5">
                     <div className="border-2 border-dashed border-[#c3c4c7] h-64 flex items-center justify-center text-[#c3c4c7] text-sm">
                        Drag boxes here
                     </div>
                 </div>

              </div>
            </>
          )}

          {/* POSTS VIEW */}
          {activeTab === 'posts' && (
             <div className="animate-fade-in-up">
                <div className="flex items-center mb-4">
                   <h1 className="text-2xl font-normal text-[#1d2327] mr-4">Posts</h1>
                   <button onClick={onCreatePost} className="text-[13px] text-[#2271b1] border border-[#2271b1] bg-[#f6f7f7] px-3 py-1 font-semibold rounded-sm hover:bg-[#f0f0f1] hover:border-[#135e96] hover:text-[#135e96] transition-colors">Add New</button>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center mb-3">
                   <div className="text-[13px] space-x-2 text-[#646970] mb-2 md:mb-0">
                      <a href="#" className="text-[#2271b1] font-semibold hover:text-[#135e96]">All <span className="text-[#50575e]">({posts.length})</span></a> | 
                      <a href="#" className="text-[#2271b1] hover:text-[#135e96]">Published <span className="text-[#50575e]">({posts.length - 1})</span></a> |
                      <a href="#" className="text-[#2271b1] hover:text-[#135e96]">Drafts <span className="text-[#50575e]">(1)</span></a>
                   </div>
                   <div className="flex space-x-2">
                       <input 
                         type="text" 
                         value={searchTerm}
                         onChange={(e) => setSearchTerm(e.target.value)}
                         className="border border-[#8c8f94] bg-white px-2 py-1 text-sm focus:border-[#2271b1] focus:ring-1 focus:ring-[#2271b1] outline-none rounded-sm"
                       />
                       <button className="border border-[#2271b1] text-[#2271b1] px-3 py-1 text-[13px] hover:bg-[#f0f0f1] rounded-sm">Search Posts</button>
                   </div>
                </div>

                <div className="bg-white border border-[#c3c4c7] shadow-sm">
                   <table className="w-full text-left text-[13px] text-[#50575e]">
                      <thead className="bg-white border-b border-[#c3c4c7]">
                         <tr>
                            <th className="px-3 py-2 w-8"><input type="checkbox" className="rounded-sm border-[#8c8f94]"/></th>
                            <th className="px-3 py-2 font-semibold text-[#1d2327]">Title</th>
                            <th className="px-3 py-2 font-semibold text-[#1d2327]">Author</th>
                            <th className="px-3 py-2 font-semibold text-[#1d2327]">Categories</th>
                            <th className="px-3 py-2 font-semibold text-[#1d2327] text-center">SEO</th>
                            <th className="px-3 py-2 font-semibold text-[#1d2327]">Date</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-[#f0f0f1]">
                         {filteredPosts.map(post => (
                            <tr key={post.id} className="hover:bg-[#f6f7f7] group">
                               <td className="px-3 py-3"><input type="checkbox" className="rounded-sm border-[#8c8f94]"/></td>
                               <td className="px-3 py-3 w-1/2">
                                  <div className="font-semibold text-[#2271b1] mb-1 cursor-pointer hover:text-[#135e96] text-[14px]">
                                     {post.title} {post.status === 'draft' && <span className="text-[#50575e] font-bold">— Draft</span>}
                                  </div>
                                  <div className="text-xs text-[#2271b1] opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
                                     <button onClick={() => onEditPost(post)} className="hover:text-[#135e96] hover:underline">Edit</button> <span className="text-[#a7aaad]">|</span> 
                                     <button className="hover:text-[#135e96] hover:underline">Quick Edit</button> <span className="text-[#a7aaad]">|</span>
                                     <button onClick={() => onDeletePost(post.id)} className="text-[#d63638] hover:underline">Trash</button> <span className="text-[#a7aaad]">|</span>
                                     <button className="hover:text-[#135e96] hover:underline">View</button>
                                  </div>
                               </td>
                               <td className="px-3 py-3"><a href="#" className="text-[#2271b1] hover:underline">{post.author.name}</a></td>
                               <td className="px-3 py-3"><a href="#" className="text-[#2271b1] hover:underline">{post.category}</a></td>
                               <td className="px-3 py-3 text-center">
                                  <div className={`inline-block w-3 h-3 rounded-full ${!post.seo || post.seo.seoScore < 50 ? 'bg-[#d63638]' : post.seo.seoScore < 80 ? 'bg-[#dba617]' : 'bg-[#00a32a]'}`} title={`Score: ${post.seo?.seoScore || 0}`}></div>
                               </td>
                               <td className="px-3 py-3">
                                  <div className="text-[#50575e]">Published</div>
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
              <div className="flex flex-col items-center justify-center h-[50vh] text-[#646970]">
                 <Wrench size={48} className="mb-4 text-[#c3c4c7]"/>
                 <h2 className="text-xl font-normal text-[#1d2327]">Under Construction</h2>
                 <p>The {activeTab} module is currently being built.</p>
              </div>
           )}

        </div>
      </div>
    </div>
  );
};
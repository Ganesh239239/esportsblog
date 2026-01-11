import React from 'react';
import { BlogPost } from '../types';
import { Clock, ArrowRight } from 'lucide-react';

interface PostCardProps {
  post: BlogPost;
  onClick: (post: BlogPost) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onClick }) => {
  return (
    <div 
      className="group flex flex-col bg-esports-card border border-slate-700 rounded-xl overflow-hidden hover:border-esports-accent hover:shadow-[0_0_15px_rgba(56,189,248,0.3)] transition-all duration-300 cursor-pointer h-full"
      onClick={() => onClick(post)}
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={post.coverImage} 
          alt={post.title} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 bg-esports-dark/80 backdrop-blur-sm px-3 py-1 rounded-full border border-slate-600 text-xs font-bold text-esports-accent uppercase tracking-wider">
          {post.category}
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex items-center text-xs text-esports-muted mb-3 space-x-2">
          <span>{post.date}</span>
          <span>•</span>
          <span className="flex items-center"><Clock size={12} className="mr-1"/> {post.readTime}</span>
        </div>
        
        <h3 className="text-xl font-bold text-white mb-2 group-hover:text-esports-accent transition-colors line-clamp-2">
          {post.title}
        </h3>
        
        <p className="text-esports-muted text-sm mb-4 line-clamp-3 flex-grow">
          {post.excerpt}
        </p>
        
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-700">
          <div className="flex items-center">
            <img src={post.author.avatar} alt={post.author.name} className="w-6 h-6 rounded-full mr-2" />
            <span className="text-xs text-slate-300">{post.author.name}</span>
          </div>
          <span className="text-esports-accent text-sm font-semibold flex items-center group-hover:translate-x-1 transition-transform">
            Read <ArrowRight size={14} className="ml-1" />
          </span>
        </div>
      </div>
    </div>
  );
};
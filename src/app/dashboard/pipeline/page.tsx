"use client";

import { motion } from "framer-motion";
import { Search, Filter, MoreHorizontal, MessageSquare, Star } from "lucide-react";

export default function PipelinePage() {
  const stages = [
    { name: "Applied", count: 24, color: "bg-blue-500" },
    { name: "Screening", count: 8, color: "bg-purple-500" },
    { name: "Interview", count: 3, color: "bg-yellow-500" },
    { name: "Offer", count: 1, color: "bg-green-500" }
  ];

  return (
    <div className="h-full flex flex-col space-y-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Lead Chatter</h1>
          <p className="text-muted-foreground mt-1">Hiring Pipeline</p>
        </div>
        
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search candidates..." 
              className="w-full bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-accent/50"
            />
          </div>
          <button className="p-2 rounded-lg bg-white/5 border border-white/10 text-muted-foreground hover:text-foreground hover:bg-white/10 transition-colors">
            <Filter className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="flex-1 flex gap-6 overflow-x-auto pb-4">
        {stages.map((stage, i) => (
          <div key={i} className="min-w-[320px] w-[320px] flex flex-col rounded-xl bg-dark/50 border border-white/5 h-full">
            <div className="p-4 border-b border-white/5 flex items-center justify-between sticky top-0 bg-dark/90 backdrop-blur-sm z-10 rounded-t-xl">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${stage.color}`} />
                <h3 className="font-semibold text-foreground text-sm">{stage.name}</h3>
                <span className="text-xs text-muted-foreground bg-white/5 px-2 py-0.5 rounded-full">{stage.count}</span>
              </div>
              <button className="text-muted-foreground hover:text-foreground">
                <MoreHorizontal className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              {/* Dummy Cards for each column */}
              {[...Array(i === 0 ? 3 : i === 1 ? 2 : 1)].map((_, j) => (
                <motion.div 
                  key={j}
                  layoutId={`card-${i}-${j}`}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition-colors cursor-grab active:cursor-grabbing group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent to-primary flex items-center justify-center text-xs font-bold text-white">
                        JD
                      </div>
                      <div>
                        <div className="text-sm font-medium text-foreground group-hover:text-accent transition-colors">Jane Doe</div>
                        <div className="text-xs text-muted-foreground">Applied 2d ago</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    <span className="text-[10px] px-2 py-1 bg-white/5 rounded border border-white/10 text-muted-foreground">Premiere Pro</span>
                    <span className="text-[10px] px-2 py-1 bg-white/5 rounded border border-white/10 text-muted-foreground">After Effects</span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/5">
                    <div className="flex items-center gap-1 text-xs text-yellow-500 font-medium">
                      <Star className="w-3 h-3 fill-yellow-500" /> 4.9
                    </div>
                    <button className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors">
                      <MessageSquare className="w-3 h-3" /> Message
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

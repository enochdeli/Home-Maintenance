/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Home, 
  CheckSquare, 
  Camera, 
  Bot, 
  User, 
  Bell, 
  ChevronRight, 
  Wind, 
  Droplets, 
  ThumbsUp, 
  Hammer,
  AlertTriangle,
  Clock,
  Plus,
  ArrowLeft,
  MoreVertical,
  Wrench,
  X,
  Send,
  Sparkles,
  Info,
  Settings,
  ShieldCheck,
  Zap,
  Search,
  AlertCircle,
  Thermometer,
  Activity,
  Layout,
  Shield
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Task, ScanResult, Appliance, Message, Priority } from './types';
import { INITIAL_TASKS, INITIAL_SCANS, INITIAL_APPLIANCES } from './constants';
import { chatWithAssistant, analyzeIssue, generateMaintenanceSteps } from './gemini';

// --- Components ---

const PriorityBadge = ({ priority }: { priority: Priority }) => {
  const configs = {
    low: { bg: 'bg-gray-100', text: 'text-gray-500', icon: null },
    medium: { bg: 'bg-amber-50', text: 'text-amber-700', icon: null },
    high: { bg: 'bg-orange-50', text: 'text-orange-700', icon: AlertCircle },
    urgent: { bg: 'bg-red-50', text: 'text-red-700', icon: AlertTriangle },
  };
  const config = configs[priority];
  const Icon = config.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${config.bg} ${config.text} border border-current/10`}>
      {Icon && <Icon size={12} strokeWidth={2.5} />}
      {priority}
    </span>
  );
};

const Card = ({ children, className = "", onClick, ...props }: any) => (
  <motion.div 
    whileTap={onClick ? { scale: 0.985 } : {}}
    onClick={onClick}
    className={`bg-white rounded-[24px] border border-brand-border shadow-soft overflow-hidden ${className} ${onClick ? 'cursor-pointer hover:border-brand-accent/30 transition-colors' : ''}`}
    {...props}
  >
    {children}
  </motion.div>
);

// --- Screens ---

const HomeScreen = ({ user = "John", tasks, onSelectTask }: { user?: string, tasks: Task[], onSelectTask: (t: Task) => void }) => {
  const priorities = tasks.filter(t => t.status === 'pending' && (t.priority === 'urgent' || t.priority === 'high'));
  const upcoming = tasks.filter(t => t.status === 'pending' && t.priority === 'medium');

  return (
    <div className="space-y-10 pb-24">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-text">Good Morning, {user}</h1>
          <p className="text-brand-dim text-sm mt-1 mb-0 opacity-80 font-medium">Your stewardship journey continues today.</p>
        </div>
        <button className="w-11 h-11 border border-brand-border rounded-xl text-brand-dim relative hover:bg-white hover:shadow-soft transition-all flex items-center justify-center">
          <Bell size={20} strokeWidth={2} />
          <span className="absolute top-3 right-3 w-2.5 h-2.5 bg-brand-accent rounded-full border-2 border-brand-bg"></span>
        </button>
      </header>

      <div className="bg-brand-surface border border-brand-border rounded-2xl px-5 py-4 flex items-center gap-4 shadow-soft">
        <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
        <p className="text-sm font-semibold text-brand-text">Home Logic Status: <span className="text-emerald-600">Optimal</span></p>
      </div>

      <section>
        <div className="flex justify-between items-end mb-6 px-1">
          <div>
            <h2 className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-dim">Critical Vectors</h2>
            <p className="text-xs text-brand-dim mt-0.5 font-medium">Actions requiring immediate attention</p>
          </div>
          <span className="text-[10px] font-bold px-2 py-1 bg-brand-border rounded-lg text-brand-dim uppercase tracking-wider">
            {priorities.length} Tasks
          </span>
        </div>
        
        <div className="space-y-6">
          {priorities.map(task => (
            <Card key={task.id} onClick={() => onSelectTask(task)} className={task.priority === 'urgent' ? 'ring-1 ring-red-500/20 bg-red-50/10' : ''}>
              <div className="p-6">
                <div className="flex justify-between items-start gap-4 mb-4">
                  <div className="space-y-1.5 flex-1">
                    <h3 className="text-lg font-bold text-brand-text leading-tight">{task.title}</h3>
                    <p className="text-sm text-brand-dim leading-relaxed font-medium line-clamp-2">{task.description}</p>
                  </div>
                  <PriorityBadge priority={task.priority} />
                </div>
                
                <div className="flex items-center gap-3 mt-6 pt-5 border-t border-brand-border/60">
                   <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-bg rounded-lg border border-brand-border/40">
                      <Clock size={13} strokeWidth={2} className="text-brand-dim" />
                      <span className="text-[10px] font-bold text-brand-dim uppercase tracking-wider">Due {task.dueDate}</span>
                   </div>
                   <div className="flex items-center gap-2 px-3 py-1.5 bg-brand-bg rounded-lg border border-brand-border/40">
                      <Zap size={13} strokeWidth={2} className="text-brand-accent" />
                      <span className="text-[10px] font-bold text-brand-dim uppercase tracking-wider underline underline-offset-2">{task.estDuration}</span>
                   </div>
                </div>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); }}
                className={`w-full py-4 font-bold text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 transition-all ${
                  task.priority === 'urgent' ? 'bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-500/10' : 'bg-brand-text hover:bg-black text-white'
                }`}
              >
                Mark Complete
              </button>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <div className="flex justify-between items-center mb-6 px-1">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.1em] text-brand-dim">Maintenance Logic</h2>
          <ChevronRight size={16} className="text-brand-dim" />
        </div>
        <div className="panel">
          {upcoming.map((task, i) => (
            <div 
              key={task.id} 
              className={`flex items-center gap-5 p-5 cursor-pointer hover:bg-gray-50/80 transition-all ${i !== upcoming.length - 1 ? 'border-b border-brand-border' : ''}`}
              onClick={() => onSelectTask(task)}
            >
              <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center text-brand-dim border border-brand-border shadow-sm">
                {task.icon === 'ThumbsUp' && <ThumbsUp size={22} strokeWidth={1.5} />}
                {task.icon === 'Hammer' && <Hammer size={22} strokeWidth={1.5} />}
              </div>
              <div className="flex-1">
                <h4 className="font-bold text-brand-text text-[15px]">{task.title}</h4>
                <p className="text-[11px] font-bold text-brand-dim uppercase tracking-wider mt-0.5">{task.category} Vector</p>
              </div>
              <div className="flex items-center gap-3">
                 <span className="text-[10px] font-bold text-brand-dim px-2 py-1 bg-brand-bg rounded-md border border-brand-border">{task.estDuration}</span>
                 <ChevronRight size={18} className="text-brand-border" strokeWidth={3} />
              </div>
            </div>
          ))}
        </div>
      </section>

      <Card className="p-0 border-none relative group overflow-hidden">
        <div className="relative h-[220px]">
          <img 
            src="https://picsum.photos/seed/home-minimal-8/1200/800" 
            alt="Home Insight" 
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-8 flex flex-col justify-end">
             <div className="tag bg-white/10 border-white/20 text-white mb-2 w-fit">Weekly Insight</div>
             <h3 className="text-white font-bold text-2xl tracking-tight leading-tight">Architectural Integrity</h3>
             <p className="text-white/70 text-sm mt-2 font-medium max-w-sm">Principles for sustainable property stewardship and historical preservation in modern systems.</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

const TasksScreen = ({ tasks, onSelectTask, onAddTask }: { tasks: Task[], onSelectTask: (t: Task) => void, onAddTask: () => void }) => {
  const [filter, setFilter] = useState<'all' | 'urgent' | 'completed'>('all');

  const filtered = tasks.filter(t => {
    if (filter === 'all') return t.status !== 'completed';
    if (filter === 'urgent') return t.priority === 'urgent' && t.status !== 'completed';
    if (filter === 'completed') return t.status === 'completed';
    return true;
  });

  return (
    <div className="space-y-10 pb-24">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold text-brand-text leading-tight">Maintenance Logic</h1>
          <p className="text-brand-dim text-sm mt-1 mb-0 opacity-80 font-medium">Define your core home architecture and logic flow.</p>
        </div>
        <button onClick={onAddTask} className="btn-primary flex items-center gap-2 pb-3">
          <Plus size={18} strokeWidth={2.5} />
          New Vector
        </button>
      </header>

      <div className="flex gap-1.5 bg-gray-100 p-1.5 rounded-2xl w-fit border border-brand-border">
        {(['all', 'urgent', 'completed'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-5 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all ${
              filter === f ? 'bg-white text-brand-text shadow-soft ring-1 ring-black/5' : 'text-brand-dim hover:text-brand-text'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="panel divide-y divide-brand-border h-full">
        <div className="px-6 py-5 bg-gray-50/50 flex justify-between items-center bg-brand-surface border-b border-brand-border">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.15em] text-brand-dim">Active Stewardship</h2>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-accent"></span>
            <span className="text-[10px] font-bold text-brand-dim uppercase tracking-wider">{filtered.length} Vectors Registered</span>
          </div>
        </div>
        {filtered.map(task => (
          <div 
            key={task.id} 
            onClick={() => onSelectTask(task)} 
            className="group px-6 py-5 flex items-center justify-between cursor-pointer hover:bg-gray-50/80 transition-all active:bg-gray-100"
          >
            <div className="flex items-center gap-5">
               <div className={`w-11 h-11 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${task.priority === 'urgent' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-brand-bg text-brand-accent border border-brand-border'}`}>
                  {task.priority === 'urgent' ? <AlertTriangle size={20} strokeWidth={2} /> : <Wrench size={20} />}
               </div>
               <div>
                 <h3 className="text-[15px] font-bold text-brand-text">{task.title}</h3>
                 <p className="text-[10px] font-bold text-brand-dim uppercase tracking-widest mt-0.5">{task.category}</p>
               </div>
            </div>
            <div className="flex items-center gap-5">
               <PriorityBadge priority={task.priority} />
               <ChevronRight size={20} className="text-brand-border group-hover:text-brand-dim transition-colors" strokeWidth={2.5} />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="panel p-8 bg-brand-text text-white border-none relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-brand-accent/20 rounded-full blur-3xl -mr-10 -mt-10"></div>
           <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mb-2">Aggregate Health Score</p>
           <div className="flex items-baseline gap-2">
             <h3 className="text-5xl font-bold tracking-tighter">84</h3>
             <span className="text-xl font-medium opacity-50">%</span>
           </div>
           <p className="text-xs mt-4 font-medium text-white/70 max-w-[200px] leading-relaxed">Infrastructure status is currently performing <span className="text-white font-bold underline underline-offset-4 decoration-brand-accent decoration-2">better than 89%</span> of households in your quadrant.</p>
        </div>
        <div className="panel p-8">
           <p className="text-[10px] font-bold uppercase tracking-widest text-brand-dim mb-2">Vector Completion Rate</p>
           <div className="flex items-baseline gap-2">
             <h3 className="text-5xl font-bold text-brand-text tracking-tighter">92</h3>
             <span className="text-xl font-medium text-brand-dim opacity-50">%</span>
           </div>
           <p className="text-xs mt-4 font-medium text-brand-dim leading-relaxed">Integrated target milestones have reached <span className="text-brand-text font-bold">peak efficiency</span> for the current fiscal month.</p>
        </div>
      </div>
    </div>
  );
};

const TaskDetails = ({ task, onBack, onUpdateTask }: { task: Task, onBack: () => void, onUpdateTask: (id: string, updates: Partial<Task>) => void }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const generateAISteps = async () => {
    setIsGenerating(true);
    const steps = await generateMaintenanceSteps(task.title, task.description);
    onUpdateTask(task.id, { steps });
    setIsGenerating(false);
  };

  return (
    <div className="absolute inset-0 bg-brand-bg z-20 overflow-y-auto px-6 py-10 pb-40">
      <header className="flex justify-between items-center mb-10 pb-6 border-b border-brand-border">
        <button onClick={onBack} className="w-10 h-10 border border-brand-border rounded-xl text-brand-dim hover:text-brand-text hover:bg-white hover:shadow-soft transition-all flex items-center justify-center"><ArrowLeft size={20} strokeWidth={2.5} /></button>
        <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-dim">Diagnostic Detail</h2>
        <button className="w-10 h-10 border border-brand-border rounded-xl text-brand-dim flex items-center justify-center"><MoreVertical size={20} /></button>
      </header>

      <div className="flex items-center gap-6 mb-12 px-2">
        <div className="w-20 h-20 bg-brand-surface text-brand-text rounded-3xl flex items-center justify-center border border-brand-border shadow-soft">
          <Wrench size={36} strokeWidth={1.5} />
        </div>
        <div className="space-y-1">
          <h1 className="text-3xl font-bold text-brand-text tracking-tight">{task.title}</h1>
          <p className="text-brand-accent text-xs font-bold uppercase tracking-widest">{task.category} Maintenance Model</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12">
        {[
          { label: 'Cycle Frequency', value: task.frequency },
          { label: 'Complexity', value: task.difficulty },
          { label: 'Est. Runtime', value: task.estDuration },
          { label: 'Est. Resources', value: task.estCost },
        ].map(stat => (
          <div key={stat.label} className="bg-brand-surface border border-brand-border p-5 rounded-3xl shadow-soft">
            <p className="text-[9px] font-bold text-brand-dim tracking-[0.1em] mb-2 uppercase">{stat.label}</p>
            <p className="text-sm font-bold text-brand-text">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="panel mb-10">
        <div className="panel-header">
           <h3 className="panel-header-title">Technical Inventory</h3>
        </div>
        <div className="p-6 flex flex-wrap gap-2.5">
          {task.tools.map(tool => (
            <span key={tool} className="tag border-brand-accent/20 text-brand-text">{tool}</span>
          ))}
        </div>
      </div>

      <div className="panel overflow-hidden">
        <div className="panel-header flex justify-between items-center pr-4">
           <h3 className="panel-header-title">Logic Protocols</h3>
           {task.steps.length === 0 && (
             <button 
              onClick={generateAISteps}
              disabled={isGenerating}
              className="px-3 py-1.5 bg-brand-accent/10 text-brand-accent text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1.5 hover:bg-brand-accent/20 transition-all disabled:opacity-50"
             >
                <Sparkles size={12} className={isGenerating ? "animate-spin" : ""} />
                {isGenerating ? "Generating..." : "Optimize Intelligence"}
             </button>
           )}
        </div>
        <div className="divide-y divide-brand-border">
          {task.steps.map((step, i) => (
            <div key={i} className="px-6 py-5 flex gap-5 group hover:bg-gray-50/50 transition-colors">
              <div className="w-8 h-8 rounded-xl bg-brand-text text-white flex-shrink-0 flex items-center justify-center font-bold text-[11px] shadow-sm transform transition-transform group-hover:scale-110">
                {i + 1}
              </div>
              <p className="text-brand-text text-[15px] leading-relaxed font-medium">{step}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="fixed bottom-10 left-6 right-6 flex gap-4 z-30 lg:left-72">
        <button className="flex-1 btn-primary py-5 text-[11px] uppercase tracking-[0.2em]">
          Finalize Operation
        </button>
        <button className="btn-secondary px-8 py-5 text-[11px] uppercase tracking-[0.2em] bg-white">
          Snooze
        </button>
      </div>
    </div>
  );
};

const ScanScreen = ({ onAddTask }: { onAddTask: (task: Partial<Task>) => void }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewImage(reader.result as string);
    };
    reader.readAsDataURL(file);

    // Scan logic
    setIsScanning(true);
    setResult(null);
    setError(null);

    try {
      // Convert to base64 for API (removing data URL prefix)
      const base64Data = await new Promise<string>((resolve) => {
        const r = new FileReader();
        r.onloadend = () => {
          const base64 = (r.result as string).split(',')[1];
          resolve(base64);
        };
        r.readAsDataURL(file);
      });

      const diagnosis = await analyzeIssue(base64Data);
      if (diagnosis) {
        setResult(diagnosis);
      } else {
        setError("AI Analysis failed. Please check your network or API key configuration.");
      }
    } catch (e) {
      console.error("Scan Error:", e);
      setError("An unexpected error occurred during the diagnostic scan.");
    } finally {
      setIsScanning(false);
    }
  };

  const triggerSearch = () => {
    fileInputRef.current?.click();
  };

  const deployProtocol = () => {
    if (!result) return;
    onAddTask({
      title: result.title,
      description: result.description,
      priority: result.severity,
      category: result.location,
      estCost: result.estCost,
      status: 'pending',
      icon: 'AlertTriangle'
    });
    setResult(null);
  };

  return (
    <div className="h-full flex flex-col space-y-10 pb-24">
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-brand-text">Diagnostics</h1>
        <p className="text-brand-dim text-sm mt-1 mb-0 opacity-80 font-medium">AI-powered home logic analysis.</p>
      </header>

      <div className="panel p-2 bg-gray-100 rounded-[32px] shadow-md">
        <section className="relative aspect-[4/3] bg-[#050505] rounded-[28px] overflow-hidden shadow-2xl border border-white/5">
           <input 
             type="file" 
             ref={fileInputRef} 
             className="hidden" 
             accept="image/*" 
             onChange={handleFileChange} 
           />
           {error && (
             <div className="absolute inset-x-6 top-6 z-30 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3 shadow-xl">
               <AlertTriangle size={18} className="text-red-500 mt-0.5 flex-shrink-0" />
               <div className="flex-1">
                 <p className="text-[11px] font-bold text-red-700 uppercase tracking-wider">System Exception</p>
                 <p className="text-xs text-red-600 font-medium mt-1 leading-relaxed">{error}</p>
                 <button 
                  onClick={() => setError(null)}
                  className="text-[10px] font-bold text-red-500 uppercase tracking-widest mt-2 hover:underline"
                 >
                   Dismiss
                 </button>
               </div>
             </div>
           )}
           {!isScanning && !result && !previewImage && (
             <div 
               onClick={triggerSearch}
               className="absolute inset-0 flex flex-col items-center justify-center text-white/20 space-y-6 cursor-pointer hover:bg-white/5 transition-colors"
             >
                <div className="w-24 h-24 rounded-full border border-white/10 flex items-center justify-center animate-pulse">
                   <Camera size={40} strokeWidth={1} />
                </div>
                <p className="text-[10px] font-bold tracking-[0.3em] uppercase">Initialize Optical Input</p>
             </div>
           )}
           {(isScanning || result || previewImage) && (
             <motion.img 
              initial={{ scale: 1.1, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              src={previewImage || "https://picsum.photos/seed/pipe/800/600"} 
              alt="Scan View" 
              className={`w-full h-full object-cover transition-all duration-700 ${isScanning ? 'grayscale brightness-75 contrast-125' : ''}`}
              referrerPolicy="no-referrer"
             />
           )}
           
           {isScanning && (
             <motion.div 
               initial={{ top: 0 }}
               animate={{ top: '100%' }}
               transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
               className="absolute left-0 right-0 h-0.5 bg-brand-accent shadow-[0_0_15px_rgba(37,99,235,0.8)] z-10"
             />
           )}

           <div className="absolute bottom-10 left-0 right-0 flex justify-center z-20">
              <button 
                onClick={triggerSearch}
                disabled={isScanning}
                className={`group relative flex items-center justify-center transition-transform active:scale-90 ${isScanning ? 'opacity-50' : ''}`}
              >
                <div className="absolute inset-0 bg-white/20 rounded-full blur-xl scale-125 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                <div className="w-20 h-20 rounded-full border-2 border-white/30 flex items-center justify-center shadow-lg backdrop-blur-md">
                  <div className={`w-16 h-16 rounded-full shadow-xl transition-all ${isScanning ? 'bg-brand-accent animate-pulse' : 'bg-white'}`}></div>
                </div>
              </button>
           </div>
        </section>
      </div>

      <section>
         <div className="flex justify-between items-center mb-6 px-1">
            <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-dim">Logic Archive</h2>
            <Search size={16} className="text-brand-dim" />
         </div>
         <div className="panel divide-y divide-brand-border">
            {INITIAL_SCANS.map((scan, i) => (
              <div key={i} className="list-item group cursor-pointer hover:bg-gray-50/50 transition-colors">
                 <div className="flex items-center gap-5">
                    <img src={scan.thumbnail} alt="Scan" className="w-12 h-12 rounded-2xl object-cover border border-brand-border shadow-sm grayscale group-hover:grayscale-0 transition-all duration-500" referrerPolicy="no-referrer" />
                    <div>
                      <h4 className="text-[15px] font-bold text-brand-text">{scan.title}</h4>
                      <div className="flex items-center gap-2 mt-0.5">
                        <Clock size={12} className="text-brand-dim" />
                        <p className="text-[10px] font-bold text-brand-dim uppercase tracking-wider">{scan.timestamp}</p>
                      </div>
                    </div>
                 </div>
                 <ChevronRight size={18} className="text-brand-border" strokeWidth={3} />
              </div>
            ))}
         </div>
      </section>

      <AnimatePresence>
        {result && (
          <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="fixed inset-x-6 bottom-32 z-40 lg:left-72">
             <div className="panel shadow-2xl ring-1 ring-black/5 overflow-hidden">
                <div className="panel-header py-5 bg-brand-accent/5">
                   <h3 className="panel-header-title text-brand-accent">Diagnostic Intelligence Output</h3>
                   <div className="flex items-center gap-2 px-2.5 py-1 bg-white rounded-lg border border-brand-border shadow-sm">
                     <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                     <span className="text-[10px] font-bold text-brand-text uppercase tracking-widest leading-none">
                       {result.reliability}% CONFIDENCE
                     </span>
                   </div>
                </div>
                <div className="p-8">
                   <div className="flex items-center gap-3 mb-2">
                     <AlertCircle size={20} className="text-brand-accent" />
                     <h4 className="text-xl font-bold text-brand-text tracking-tight">{result.title}</h4>
                   </div>
                   <p className="text-[14px] text-brand-dim leading-relaxed font-medium mt-3 bg-gray-50 p-4 rounded-xl border border-brand-border/50 italic">
                     "{result.description}"
                   </p>
                   
                   <div className="grid grid-cols-2 gap-5 mt-8">
                      <div className="p-5 bg-gray-50/80 rounded-2xl border border-brand-border shadow-inner">
                        <p className="text-[9px] font-bold text-brand-dim uppercase tracking-[0.15em] mb-2">Architectural Severity</p>
                        <PriorityBadge priority={result.severity} />
                      </div>
                      <div className="p-5 bg-gray-50/80 rounded-2xl border border-brand-border shadow-inner">
                        <p className="text-[9px] font-bold text-brand-dim uppercase tracking-[0.15em] mb-2">Resource Allocation</p>
                        <p className="font-bold text-brand-text text-[15px]">{result.estCost}</p>
                      </div>
                   </div>
                   
                   <button 
                    onClick={deployProtocol}
                    className="w-full btn-primary py-5 mt-8 text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-brand-accent/20 bg-brand-accent hover:bg-black transition-all"
                   >
                     Deploy Maintenance Protocol
                   </button>
                   <button onClick={() => setResult(null)} className="w-full text-brand-dim text-[10px] font-bold uppercase tracking-widest mt-6 hover:text-brand-text transition-colors">Dismiss Intelligence</button>
                </div>
             </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const AssistantScreen = ({ tasks, onAddTask }: { tasks: Task[], onAddTask: (task: Partial<Task>) => void }) => {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Hello! I'm your Sanctuary Steward. How can I help you maintain your home configuration today?", timestamp: Date.now() }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    const response = await chatWithAssistant(input, tasks);
    setIsTyping(false);

    const botMsg: Message = { 
      id: (Date.now() + 1).toString(), 
      role: 'assistant', 
      content: response.content, 
      timestamp: Date.now(),
      suggestedAction: response.suggestedAction
    };
    setMessages(prev => [...prev, botMsg]);
  };

  const handleIntegrate = (task: Partial<Task>, messageId: string) => {
    onAddTask(task);
    setMessages(prev => prev.map(m => 
      m.id === messageId ? { ...m, suggestedAction: undefined } : m
    ));
    // Add a system confirmation message
    const confirmMsg: Message = {
      id: Date.now().toString(),
      role: 'assistant',
      content: `Target acquired. "${task.title}" has been integrated into your logic bank.`,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, confirmMsg]);
  };

  return (
    <div className="h-full flex flex-col pt-4 pb-24">
      <header className="flex items-center gap-4 mb-8 px-2">
        <div className="w-11 h-11 rounded-2xl bg-brand-text text-white flex items-center justify-center flex-shrink-0 shadow-lg shadow-black/10">
          <Bot size={22} strokeWidth={2} />
        </div>
        <div>
          <h1 className="text-xl font-bold text-brand-text tracking-tight leading-none">Sanctuary Steward</h1>
          <p className="text-[10px] font-bold text-brand-dim uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Operational Intelligence v.1.2
          </p>
        </div>
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-1 space-y-8 pb-32 pt-2 scroll-smooth">
         {messages.map(msg => (
           <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} max-w-[92%] ${msg.role === 'user' ? 'ml-auto' : 'mr-auto'}`}>
              <div className={`px-6 py-4 rounded-3xl text-[15px] leading-relaxed font-medium ${
                msg.role === 'user' ? 'bg-brand-text text-white shadow-md' : 'bg-white border border-brand-border text-brand-text shadow-soft'
              }`}>
                <p className="whitespace-pre-wrap">{msg.content}</p>
              </div>
              
              {msg.suggestedAction && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-6 panel w-full max-w-sm border-brand-accent/30 shadow-md transform transition-all group overflow-hidden"
                >
                   <div className="panel-header py-4 bg-brand-accent/5">
                      <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent">Maintenance Protocol Detected</h4>
                      <Zap size={14} className="text-brand-accent animate-pulse" strokeWidth={3} />
                   </div>
                   <div className="p-6 space-y-5">
                      <div className="bg-brand-bg p-4 rounded-2xl border border-brand-border shadow-inner group-hover:bg-white transition-colors">
                        <p className="font-bold text-brand-text text-base leading-tight">{msg.suggestedAction.task.title}</p>
                        <p className="text-xs text-brand-dim mt-2 font-medium leading-relaxed">{msg.suggestedAction.task.description}</p>
                      </div>
                      <button 
                        onClick={() => handleIntegrate(msg.suggestedAction!.task, msg.id)}
                        className="w-full btn-primary py-4 text-[11px] uppercase tracking-[0.2em] bg-brand-accent shadow-lg shadow-blue-500/10 hover:bg-black transition-all active:scale-95"
                      >
                        Integrate Logic Vector
                      </button>
                   </div>
                </motion.div>
              )}
           </div>
         ))}
         {isTyping && (
           <div className="flex gap-1.5 p-4 bg-gray-100 rounded-full w-fit">
              <div className="w-1.5 h-1.5 bg-brand-dim rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-brand-dim rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-1.5 h-1.5 bg-brand-dim rounded-full animate-bounce [animation-delay:0.4s]"></div>
           </div>
         )}
      </div>

      <div className="fixed bottom-24 left-6 right-6 lg:left-72 bg-white/80 backdrop-blur-xl border border-brand-border rounded-[24px] p-2.5 flex items-center gap-3 shadow-md z-30 ring-1 ring-black/5">
        <div className="w-10 h-10 rounded-2xl bg-gray-100 flex items-center justify-center text-brand-dim">
           <Sparkles size={18} strokeWidth={2} />
        </div>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Construct message..."
          className="flex-1 bg-transparent px-2 py-3 outline-none text-[15px] text-brand-text font-medium placeholder:text-brand-dim/50"
        />
        <button 
          onClick={handleSend}
          className="w-11 h-11 bg-brand-text text-white rounded-2xl flex items-center justify-center hover:bg-black transition-all active:scale-95 shadow-md shadow-black/10"
        >
          <Send size={18} strokeWidth={2.5} />
        </button>
      </div>
    </div>
  );
};

const ProfileScreen = ({ user = "John Doe" }) => {
  return (
    <div className="space-y-10 pb-24">
      <header className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-brand-text">Architecture</h1>
          <p className="text-brand-dim text-sm mt-1 mb-0 opacity-80 font-medium">System configuration and hardware inventory.</p>
        </div>
        <div className="w-14 h-14 rounded-3xl overflow-hidden border-2 border-brand-surface shadow-md">
          <img src="https://picsum.photos/seed/user-8/200/200" alt="User" referrerPolicy="no-referrer" />
        </div>
      </header>

      <div className="panel overflow-hidden">
        <div className="panel-header py-5">
           <h3 className="panel-header-title">Identity Index</h3>
        </div>
        <div className="p-8 space-y-6">
           <div className="flex items-center gap-6">
              <div className="w-20 h-20 rounded-[2.5rem] bg-gray-100 border border-brand-border flex items-center justify-center text-brand-dim shadow-inner">
                <User size={32} strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <h2 className="text-2xl font-bold text-brand-text">{user}</h2>
                <div className="flex items-center gap-2">
                   <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                   <p className="text-xs font-bold text-brand-dim uppercase tracking-widest">Primary Steward • Level 4</p>
                </div>
              </div>
           </div>
           <div className="grid grid-cols-2 gap-4 pt-4 border-t border-brand-border/40">
              <button className="btn-secondary py-3 text-[10px] uppercase tracking-widest bg-white">Edit Profile</button>
              <button className="btn-secondary py-3 text-[10px] uppercase tracking-widest bg-white text-red-500 border-red-100 hover:bg-red-50">Log Out</button>
           </div>
        </div>
      </div>

      <section>
        <div className="flex justify-between items-center mb-6 px-1">
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-dim">Hardware Inventory</h2>
          <div className="flex gap-2">
             <button className="p-2 border border-brand-border rounded-xl text-brand-dim hover:text-brand-text transition-colors"><Search size={16} /></button>
             <button className="p-2 border border-brand-border rounded-xl text-brand-dim hover:text-brand-text transition-colors"><Plus size={16} /></button>
          </div>
        </div>
        <div className="space-y-5">
          {INITIAL_APPLIANCES.map((item, i) => (
            <Card key={i} className="group">
              <div className="p-6">
                <div className="flex justify-between items-start">
                   <div className="flex items-center gap-5">
                      <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center text-brand-text border border-brand-border group-hover:bg-brand-surface group-hover:shadow-sm transition-all duration-300">
                        {item.type === 'HVAC' && <Thermometer size={24} strokeWidth={1.5} className="text-orange-500" />}
                        {item.type === 'Appliance' && item.name.includes('Dishwasher') && <Droplets size={24} strokeWidth={1.5} className="text-blue-500" />}
                        {item.type === 'Appliance' && !item.name.includes('Dishwasher') && <Activity size={24} strokeWidth={1.5} className="text-brand-dim" />}
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-lg font-bold text-brand-text">{item.brand} {item.name}</h4>
                        <div className="flex items-center gap-3">
                           <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-widest border ${
                             item.status === 'optimal' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-amber-50 text-amber-700 border-amber-100'
                           }`}>
                             {item.status}
                           </span>
                           <span className="text-[10px] text-brand-dim font-bold uppercase tracking-wider">{item.type}</span>
                        </div>
                      </div>
                   </div>
                   <button className="p-2 text-brand-border group-hover:text-brand-dim transition-colors"><Settings size={18} /></button>
                </div>
                <div className="mt-6 pt-5 border-t border-brand-border/40 flex justify-between items-center">
                   <div className="flex items-center gap-2">
                      <Clock size={12} className="text-brand-dim opacity-50" />
                      <p className="text-[10px] font-bold text-brand-dim uppercase tracking-wider">Service Logic: {item.lastService}</p>
                   </div>
                   <button className="text-[10px] font-bold text-brand-accent uppercase tracking-widest hover:underline underline-offset-4">Full Log</button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <div className="panel bg-red-50/10 border-red-100">
         <div className="p-6 flex items-center gap-5">
            <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center border border-red-100">
               <AlertTriangle size={24} />
            </div>
            <div className="flex-1">
               <h4 className="text-red-900 font-bold text-[15px]">Security Override</h4>
               <p className="text-red-700/70 text-xs font-medium mt-0.5">Two unauthorized entry attempts detected in primary logic.</p>
            </div>
            <button className="text-red-600 font-bold text-[11px] uppercase tracking-widest bg-red-600/10 px-4 py-2 rounded-xl border border-red-600/20">Clear</button>
         </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [notification, setNotification] = useState<string | null>(null);

  const addTask = (task: Partial<Task>) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: task.title || 'Untitled Operation',
      description: task.description || '',
      priority: task.priority as Priority || 'medium',
      status: 'pending',
      category: task.category || 'General',
      frequency: task.frequency || 'One-time',
      difficulty: task.difficulty as any || 'easy',
      estCost: task.estCost || '$0',
      estDuration: task.estDuration || '30 mins',
      tools: task.tools || [],
      steps: task.steps || [],
      icon: 'Hammer',
      ...task
    };
    setTasks(prev => [newTask, ...prev]);
    setNotification(`"${newTask.title}" integrated.`);
    setTimeout(() => setNotification(null), 3000);
  };

  const updateTask = (taskId: string, updates: Partial<Task>) => {
    setTasks(prev => prev.map(t => t.id === taskId ? { ...t, ...updates } : t));
    if (selectedTask?.id === taskId) {
      setSelectedTask(prev => prev ? { ...prev, ...updates } : null);
    }
  };

  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'tasks', label: 'Logic', icon: Layout },
    { id: 'scan', label: 'Diagnostics', icon: Camera },
    { id: 'assistant', label: 'Assistant', icon: Sparkles },
    { id: 'profile', label: 'System', icon: Shield },
  ];

  const renderScreen = () => {
    switch (activeTab) {
      case 'home': return <HomeScreen tasks={tasks} onSelectTask={setSelectedTask} />;
      case 'tasks': return <TasksScreen tasks={tasks} onSelectTask={setSelectedTask} onAddTask={() => {}} />;
      case 'scan': return <ScanScreen onAddTask={addTask} />;
      case 'assistant': return <AssistantScreen tasks={tasks} onAddTask={addTask} />;
      case 'profile': return <ProfileScreen />;
      default: return <HomeScreen tasks={tasks} onSelectTask={setSelectedTask} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] font-sans text-[#111827]">
      <div className="flex min-h-screen">
        
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex w-72 h-screen fixed left-0 top-0 bg-brand-surface border-r border-brand-border flex-col p-8 z-50">
        <div className="flex items-center gap-4 mb-16 px-2">
          <div className="w-11 h-11 bg-brand-text rounded-2xl flex items-center justify-center shadow-lg transform -rotate-12 hover:rotate-0 transition-transform cursor-pointer">
            <Zap className="text-white" size={20} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tighter leading-none">SANCTUARY</h1>
            <p className="text-[10px] font-bold text-brand-dim uppercase tracking-[0.3em] mt-1 opacity-60 italic">Architect v.1</p>
          </div>
        </div>
        
        <nav className="flex-1 space-y-2">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group ${
                activeTab === tab.id 
                  ? 'bg-brand-text text-white shadow-xl shadow-black/10' 
                  : 'text-brand-dim hover:bg-gray-50 hover:text-brand-text'
              }`}
            >
              <tab.icon size={20} strokeWidth={activeTab === tab.id ? 2.5 : 2} className={activeTab === tab.id ? 'text-white' : 'text-brand-dim group-hover:text-brand-text'} />
              <span className="text-[14px] font-bold tracking-tight">{tab.label}</span>
              {activeTab === tab.id && <motion.div layoutId="activeDot" className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-accent" />}
            </button>
          ))}
        </nav>

        <div className="mt-auto panel p-6 border-brand-accent/10 bg-blue-50/30">
           <div className="flex items-center gap-3 mb-4">
              <Shield size={18} className="text-brand-accent" />
              <p className="text-[10px] font-bold text-brand-accent uppercase tracking-[0.2em]">Sanctum Active</p>
           </div>
           <p className="text-xs text-brand-dim font-medium leading-relaxed">System integrity is maintained. All hardware vectors optimized.</p>
        </div>
      </aside>

        {/* Main Content Area */}
        <main className="flex-1 md:ml-72 min-h-screen transition-all duration-500 overflow-x-hidden">
          <div className="max-w-4xl mx-auto px-6 pt-10 pb-32">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              >
                {renderScreen()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>

        {/* Mobile Navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 h-24 bg-brand-surface/80 backdrop-blur-2xl border-t border-brand-border flex items-center justify-around px-4 z-40 shadow-2xl safe-area-bottom">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center gap-2 px-4 py-2 rounded-2xl transition-all ${
                activeTab === tab.id ? 'text-brand-text scale-110' : 'text-brand-dim opacity-50'
              }`}
            >
              <div className={`relative p-1 ${activeTab === tab.id ? 'after:absolute after:-bottom-1 after:left-1/2 after:-translate-x-1/2 after:w-1 after:h-1 after:bg-brand-accent after:rounded-full' : ''}`}>
                <tab.icon size={22} strokeWidth={activeTab === tab.id ? 2.5 : 2} />
              </div>
            </button>
          ))}
        </nav>

        {/* Task Details Modal */}
        <AnimatePresence>
          {selectedTask && (
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-0 z-50 md:left-72 bg-brand-bg shadow-2xl"
            >
              <TaskDetails 
              task={selectedTask} 
              onBack={() => setSelectedTask(null)} 
              onUpdateTask={updateTask}
            />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Notification */}
        <AnimatePresence>
          {notification && (
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="fixed bottom-32 left-1/2 -translate-x-1/2 md:left-[calc(50%+144px)] z-[60] px-6 py-3 bg-brand-text text-white rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10 backdrop-blur-md"
            >
              <ShieldCheck size={18} className="text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-widest">{notification}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

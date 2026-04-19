import { LayoutDashboard, Calendar as CalendarIcon, BarChart2, Timer, BookOpen, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarProps {
  activePage: string;
  onNavigate: (page: string) => void;
  onNewStudy: () => void;
}

export function Sidebar({ activePage, onNavigate, onNewStudy }: SidebarProps) {
  const items = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Início' },
    { id: 'calendar', icon: CalendarIcon, label: 'Agenda' },
    { id: 'metrics', icon: BarChart2, label: 'Evolução' },
    { id: 'subjects', icon: BookOpen, label: 'Matérias' },
    { id: 'pomodoro', icon: Timer, label: 'Pomodoro' },
  ];

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col items-center py-6 w-20 bg-pastel-surface border-r border-[#F0EDE8] h-full z-50">
        <div className="font-display italic text-xl font-bold text-ink-dark mb-8 select-none">ev.</div>
        <div className="flex flex-col gap-4 flex-1 w-full px-3">
          {items.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "relative group flex items-center justify-center w-full aspect-square rounded-[16px] transition-all duration-200",
                activePage === item.id 
                  ? "bg-pastel-blue text-ink-dark" 
                  : "text-[#B5B0AA] bg-[#E9E5DE] hover:bg-[#DED9D2]"
              )}
            >
              <item.icon className="w-5 h-5" />
              <div className="absolute left-full ml-3 px-3 py-1.5 bg-ink-dark text-white text-xs font-semibold rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-[100]">
                {item.label}
              </div>
            </button>
          ))}
        </div>
        <button 
          onClick={onNewStudy}
          className="mt-auto w-12 h-12 bg-pastel-primary text-white rounded-[16px] flex items-center justify-center hover:bg-[#5b6859] transition-colors shadow-sm"
          title="Novo Estudo"
        >
          <Plus className="w-6 h-6" />
        </button>
      </aside>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[70px] bg-pastel-surface border-t border-[#F0EDE8] flex justify-around items-center px-4 flex-row py-1 pb-safe z-50">
        {items.map(item => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className="flex flex-col items-center justify-center gap-[4px]"
          >
            <div className={cn(
              "flex items-center justify-center w-[30px] h-[30px] rounded-lg transition-colors",
              activePage === item.id ? "bg-pastel-blue text-ink-dark" : "bg-[#E9E5DE] text-[#B5B0AA]"
            )}>
              <item.icon className="w-[18px] h-[18px]" strokeWidth={activePage === item.id ? 2.5 : 2} />
            </div>
            <span className={cn(
              "text-[9px] uppercase tracking-[0.5px] transition-colors",
              activePage === item.id ? "text-ink-dark font-bold" : "text-[#B5B0AA]"
            )}>
              {item.label}
            </span>
          </button>
        ))}
      </nav>
      
      {/* Mobile FAB */}
      <button 
        onClick={onNewStudy}
        className="md:hidden fixed bottom-[90px] right-6 w-[56px] h-[56px] bg-pastel-primary text-white rounded-[20px] flex items-center justify-center hover:bg-[#5b6859] transition-colors shadow-[0_10px_20px_-5px_rgba(0,0,0,0.15)] z-50"
      >
        <Plus className="w-[28px] h-[28px]" />
      </button>
    </>
  );
}

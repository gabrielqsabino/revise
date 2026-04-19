import { useState } from 'react';
import { useStore } from '../store';
import { todayStr, isOverdue, fmtDate } from '../lib/utils';
import { Button, Modal } from './ui/Layout';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { startOfMonth, endOfMonth, eachDayOfInterval, format, getDay, isSameMonth, isToday, addMonths, subMonths } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function Calendar({ onRegister, onReschedule, onNewStudy }: any) {
  const { records } = useStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = new Date(monthStart);
  startDate.setDate(startDate.getDate() - getDay(startDate));
  const endDate = new Date(monthEnd);
  endDate.setDate(endDate.getDate() + (6 - getDay(endDate)));

  const dateFormat = "yyyy-MM-dd";
  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const selectedDay = selectedDayStr ? new Date(`${selectedDayStr}T12:00:00`) : null;
  const selectedEvents = selectedDayStr ? records.filter(r => (r.status === 'completed' ? r.studyDate : r.scheduledDate) === selectedDayStr) : [];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-dark">Calendário</h1>
          <p className="text-ink-muted text-sm mt-1">Planeje e visualize suas revisões</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={() => setCurrentDate(new Date())}>Hoje</Button>
          <Button size="sm" onClick={onNewStudy} className="hidden sm:flex"><Plus className="w-4 h-4 mr-1.5"/> Novo Estudo</Button>
        </div>
      </div>

      <div className="flex items-center justify-between sm:justify-start gap-4">
        <Button variant="secondary" size="icon" onClick={prevMonth}><ChevronLeft className="w-5 h-5"/></Button>
        <div className="font-display font-bold text-xl min-w-[160px] text-center capitalize">
          {format(currentDate, 'MMMM yyyy', { locale: ptBR })}
        </div>
        <Button variant="secondary" size="icon" onClick={nextMonth}><ChevronRight className="w-5 h-5"/></Button>
      </div>

      <div className="flex-1 min-h-0 bg-pastel-surface border border-[#F0EDE8] rounded-[20px] overflow-hidden flex flex-col">
        <div className="grid grid-cols-7 border-b border-[#F0EDE8] bg-[#FAF9F6]">
          {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(d => (
            <div key={d} className="text-center py-3 text-xs font-bold text-ink-muted uppercase tracking-wider">{d}</div>
          ))}
        </div>
        <div className="flex-1 grid grid-cols-7 auto-rows-fr overflow-y-auto">
          {days.map((day, i) => {
            const ds = format(day, dateFormat);
            const isCurrMonth = isSameMonth(day, monthStart);
            const events = records.filter(r => (r.status === 'completed' ? r.studyDate : r.scheduledDate) === ds);
            
            return (
              <div 
                key={ds}
                onClick={() => setSelectedDayStr(ds)}
                className={cn(
                  "min-h-[120px] sm:min-h-[100px] border-b border-r border-[#F0EDE8] p-2 flex flex-col gap-1 transition-colors hover:bg-[#F9F8F5] cursor-pointer",
                  !isCurrMonth && "opacity-40 bg-pastel-bg/30",
                  isToday(day) && "bg-pastel-primary/5"
                )}
              >
                <div className={cn("text-xs font-bold mb-1", isToday(day) ? "text-pastel-primary" : "text-ink-muted")}>
                  {format(day, 'd')}
                </div>
                <div className="flex flex-col gap-1 overflow-y-auto scrollbar-hide">
                  {events.slice(0, 3).map(e => {
                    const st = e.status;
                    const late = st !== 'completed' && isOverdue(e.scheduledDate);
                    const colorClasses = st === 'completed' 
                      ? (e.revNum === 0 ? "bg-[#E9E5DE] text-ink-dark border-[#D1CDC7]" : "bg-pastel-primary/10 text-pastel-primary border-pastel-primary/20")
                      : late 
                        ? "bg-pastel-red/20 text-[#B87A7A] border-pastel-red/30" 
                        : "bg-pastel-blue/40 text-ink-dark border-[#B5C4D1]";

                    return (
                      <div 
                        key={e.id}
                        className={cn(
                          "text-[10px] sm:text-xs font-bold px-1.5 py-0.5 sm:py-1 rounded-md truncate border",
                          colorClasses
                        )}
                        title={e.topic}
                      >
                        {e.revNum === 0 ? 'PE' : `R${e.revNum}`} {e.topic}
                      </div>
                    );
                  })}
                  {events.length > 3 && (
                    <div className="text-[10px] font-bold text-ink-muted px-1.5 mt-0.5">+{events.length - 3} mais</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Modal 
        isOpen={!!selectedDay} 
        onClose={() => setSelectedDayStr(null)} 
        title={selectedDay ? format(selectedDay, "dd 'de' MMMM", { locale: ptBR }) : ""}
      >
        <div className="space-y-4 pt-2">
          {selectedEvents.length === 0 ? (
            <div className="text-center py-8 text-ink-muted text-sm">
              <CalIcon className="w-10 h-10 mx-auto mb-2 opacity-50" />
              Nenhum estudo ou revisão neste dia.
            </div>
          ) : (
            <div className="space-y-2">
              {selectedEvents.map(e => {
                const st = e.status;
                const late = st !== 'completed' && isOverdue(e.scheduledDate);
                const isCompleted = st === 'completed';

                return (
                  <div key={e.id} className="flex flex-col sm:flex-row items-start sm:items-center p-3 rounded-2xl bg-pastel-bg border border-[#F0EDE8] gap-3">
                    <div className={cn(
                      "w-10 h-10 rounded-[12px] flex items-center justify-center font-bold text-xs shrink-0",
                      isCompleted 
                        ? (e.revNum === 0 ? "bg-[#E9E5DE] text-ink-dark" : "bg-pastel-primary/20 text-pastel-primary")
                        : late 
                          ? "bg-pastel-red/20 text-[#B87A7A]" 
                          : "bg-pastel-blue/40 text-ink-dark"
                    )}>
                      {e.revNum === 0 ? 'PE' : `R${e.revNum}`}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-bold text-sm text-ink-dark truncate" title={e.topic}>{e.topic}</div>
                      <div className="text-xs text-ink-muted truncate">
                        {e.area} • {isCompleted ? (e.revNum === 0 ? 'Estudo Completo' : 'Revisão Feita') : (late ? 'Atrasada' : 'Agendada')}
                      </div>
                      {e.reviewNotes && (
                        <div className="text-xs italic text-ink-muted mt-1 bg-white p-2 border border-[#F0EDE8] rounded-md">
                          Anotação: {e.reviewNotes}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 mt-2 sm:mt-0 w-full sm:w-auto justify-end">
                      {!isCompleted && (
                        <>
                          <Button variant="secondary" size="icon" onClick={() => { setSelectedDayStr(null); onReschedule(e.id); }}><CalIcon className="w-4 h-4" /></Button>
                          <Button size="sm" onClick={() => { setSelectedDayStr(null); onRegister(e.id); }}>Registrar</Button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}

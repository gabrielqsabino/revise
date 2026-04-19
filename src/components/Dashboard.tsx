import { useState } from 'react';
import { useStore } from '../store';
import { todayStr, isOverdue, fmtDate } from '../lib/utils';
import { Card, Button, Modal } from './ui/Layout';
import { Settings, Calendar as CalIcon, AlertCircle, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, addWeeks, subWeeks, isSameDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function Dashboard({ onReschedule, onRegister, onOpenGoals }: any) {
  const { records, goals } = useStore();
  
  const today = new Date();
  const todayString = todayStr();
  const overdueRevs = records.filter(r => r.status !== 'completed' && r.scheduledDate < todayString);
  const todayRevs = records.filter(r => r.status !== 'completed' && (r.scheduledDate === todayString || isOverdue(r.scheduledDate)));
  
  const completed = records.filter(r => r.status === 'completed');
  const ws = getWeeklyStats(completed);
  const streak = getStreak(completed);
  const totalPe = records.filter(r => r.revNum === 0).length;
  
  const recent = [...completed].sort((a, b) => (b.studyDate || '').localeCompare(a.studyDate || '')).slice(0, 5);

  const hoursProgress = Math.min((ws.hours / goals.weeklyHours) * 100, 100);
  const qProgress = Math.min((ws.questions / goals.weeklyQuestions) * 100, 100);
  const pctProgress = Math.min((ws.avgPct / goals.targetPct) * 100, 100);

  // Weekly Calendar Setup
  const [currentWeek, setCurrentWeek] = useState(today);
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 }); // Sunday
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
  
  const nextWeek = () => setCurrentWeek(addWeeks(currentWeek, 1));
  const prevWeek = () => setCurrentWeek(subWeeks(currentWeek, 1));

  const [selectedDay, setSelectedDay] = useState<Date | null>(null);
  const selectedDayStr = selectedDay ? format(selectedDay, 'yyyy-MM-dd') : '';
  const selectedEvents = selectedDayStr ? records.filter(r => (r.status === 'completed' ? r.studyDate : r.scheduledDate) === selectedDayStr) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-dark">Bom estudo! 📚</h1>
          <p className="text-ink-muted text-sm mt-1">
            {today.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}
            {goals.examDate && <span className="ml-2 px-2 py-0.5 rounded-full bg-pastel-primary/10 text-pastel-primary text-xs font-bold border border-pastel-primary/20">Prova: {fmtDate(goals.examDate)}</span>}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onOpenGoals} className="hidden sm:flex">
            <Settings className="w-4 h-4 mr-1.5" /> Metas
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard title="Temas Estudados" value={totalPe} subtitle="total registrado" color="bg-pastel-primary" />
        <StatCard title="Questões (sem.)" value={ws.questions} subtitle={`meta: ${goals.weeklyQuestions}`} color="bg-pastel-blue" />
        <StatCard title="Acertos Médios" value={`${ws.avgPct || '—'}%`} subtitle="esta semana" color="bg-pastel-yellow" />
        <StatCard title="Sequência" value={streak} subtitle={`dia${streak !== 1 ? 's' : ''}`} color="bg-pastel-green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {overdueRevs.length > 0 && (
            <div className="bg-pastel-red/10 border border-pastel-red/20 rounded-[20px] p-4 flex gap-3 items-center">
              <AlertCircle className="text-[#B87A7A] w-6 h-6 flex-shrink-0" />
              <div>
                <div className="text-sm font-bold text-[#B87A7A]">{overdueRevs.length} revisão{overdueRevs.length > 1 ? 'ões' : ''} atrasada{overdueRevs.length > 1 ? 's' : ''}!</div>
                <div className="text-xs text-[#B87A7A]/80 mt-0.5">{overdueRevs.slice(0, 2).map(r => r.topic).join(', ')}{overdueRevs.length > 2 ? ` e mais ${overdueRevs.length - 2}` : ''}</div>
              </div>
            </div>
          )}

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted">Revisões de Hoje</h2>
              <span className="bg-pastel-primary/20 text-pastel-primary text-xs font-bold px-2.5 py-0.5 rounded-full">{todayRevs.length}</span>
            </div>
            {todayRevs.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-10 h-10 text-pastel-green mx-auto mb-2 opacity-50" />
                <div className="text-ink-dark font-bold text-sm">Sem revisões para hoje</div>
                <div className="text-ink-muted text-xs">Você está em dia!</div>
              </div>
            ) : (
              <div className="space-y-2">
                {todayRevs.slice(0, 6).map(r => {
                  const late = isOverdue(r.scheduledDate);
                  return (
                    <div key={r.id} className="flex flex-col sm:flex-row sm:items-center p-3 rounded-[16px] bg-pastel-bg border border-[#F0EDE8] hover:border-pastel-primary/30 transition-colors group gap-3">
                      <div className={cn("w-10 h-10 rounded-[12px] flex items-center justify-center font-bold text-xs shrink-0", late ? "bg-pastel-red/20 text-[#B87A7A]" : "bg-pastel-blue/40 text-ink-dark")}>
                        {r.revNum === 0 ? 'PE' : `R${r.revNum}`}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm text-ink-dark truncate">{r.topic}</div>
                        <div className="text-xs text-ink-muted truncate">{r.area} · {late ? 'Atrasada' : 'Hoje'}</div>
                      </div>
                      <div className="flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity justify-end">
                        <Button variant="secondary" size="icon" onClick={() => onReschedule(r.id)}><CalIcon className="w-4 h-4" /></Button>
                        <Button size="sm" onClick={() => onRegister(r.id)}>Registrar</Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted">Próximas Revisões</h2>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="icon" className="w-8 h-8" onClick={prevWeek}><ChevronLeft className="w-4 h-4"/></Button>
                <span className="text-xs font-bold text-ink-dark w-24 text-center">
                  {format(weekStart, 'dd MMM', { locale: ptBR })} - {format(weekEnd, 'dd MMM', { locale: ptBR })}
                </span>
                <Button variant="secondary" size="icon" className="w-8 h-8" onClick={nextWeek}><ChevronRight className="w-4 h-4"/></Button>
              </div>
            </div>
            
            <div className="grid grid-cols-7 gap-2">
              {weekDays.map(day => {
                const ds = format(day, 'yyyy-MM-dd');
                const dayRevs = records.filter(r => (r.status === 'completed' ? r.studyDate : r.scheduledDate) === ds);
                const isTodayStr = isSameDay(day, today);
                
                return (
                  <div key={ds} onClick={() => setSelectedDay(new Date(`${ds}T12:00:00`))} className={cn("flex flex-col items-center justify-start p-2 rounded-[16px] border cursor-pointer hover:bg-[#F9F8F5] transition-colors", isTodayStr ? "bg-pastel-primary/10 border-pastel-primary" : "bg-pastel-bg border-[#F0EDE8]")}>
                    <span className="text-[10px] uppercase font-bold text-ink-muted">{format(day, 'EEE', { locale: ptBR })}</span>
                    <span className={cn("font-display text-lg font-bold mb-2", isTodayStr ? "text-pastel-primary" : "text-ink-dark")}>{format(day, 'd')}</span>
                    
                    <div className="flex flex-col w-full gap-1">
                      {dayRevs.slice(0,3).map(e => {
                        const st = e.status;
                        const late = st !== 'completed' && isOverdue(e.scheduledDate);
                        const isCompleted = st === 'completed';
                        const colorClasses = isCompleted 
                          ? (e.revNum === 0 ? "bg-[#E9E5DE] text-ink-dark border-[#D1CDC7]" : "bg-pastel-primary/10 text-pastel-primary border-pastel-primary/20")
                          : late 
                            ? "bg-pastel-red/20 text-[#B87A7A] border-pastel-red/30" 
                            : "bg-pastel-blue/40 text-ink-dark border-[#B5C4D1]";

                        return (
                          <div key={e.id} className={cn("text-[9px] font-bold px-1 py-0.5 rounded border truncate text-center w-full", colorClasses)} title={e.topic}>
                            {e.revNum === 0 ? 'PE' : `R${e.revNum}`}
                          </div>
                        );
                      })}
                      {dayRevs.length > 3 && (
                        <div className="text-[9px] font-bold text-ink-muted text-center w-full">+{dayRevs.length - 3}</div>
                      )}
                      {dayRevs.length === 0 && (
                        <div className="h-4"></div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted mb-4">Temas Recentes</h2>
            {recent.length === 0 ? (
              <div className="text-center py-6 text-ink-muted text-sm">Nenhum estudo registrado</div>
            ) : (
              <div className="space-y-3">
                {recent.map(r => (
                  <div key={r.id} className="flex items-center gap-3 py-2 border-b border-[#F0EDE8] last:border-0 cursor-pointer hover:bg-pastel-bg/50 px-2 rounded-lg transition-colors" onClick={() => setSelectedDay(new Date(r.studyDate! + 'T12:00:00'))}>
                    <span className="text-xs font-bold bg-[#E9E5DE] px-2 py-1 rounded-[8px] text-ink-dark border border-[#D1CDC7]">{r.revNum === 0 ? 'PE' : `R${r.revNum}`}</span>
                    <span className="text-sm font-semibold flex-1 truncate">{r.topic}</span>
                    <span className={cn("font-display font-bold", (r.pct||0) >= 80 ? "text-pastel-primary" : (r.pct||0) >= 60 ? "text-[#D6AFA6]" : "text-[#B87A7A]")}>{r.pct}%</span>
                    <span className="text-xs text-ink-muted w-12 text-right">{fmtDate(r.studyDate)}</span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted">Metas Semanais</h2>
              <button onClick={onOpenGoals} className="text-xs text-pastel-primary font-bold hover:underline">Editar</button>
            </div>
            <div className="space-y-5">
              <ProgressBar label="Horas de Estudo" current={ws.hours.toFixed(1)} max={goals.weeklyHours} unit="h" pct={hoursProgress} color="bg-pastel-primary" />
              <ProgressBar label="Questões" current={ws.questions} max={goals.weeklyQuestions} unit="" pct={qProgress} color="bg-pastel-blue" />
              <ProgressBar label="% Acertos" current={ws.avgPct || 0} max={goals.targetPct} unit="%" pct={pctProgress} color={(ws.avgPct||0) >= goals.targetPct ? "bg-pastel-primary" : "bg-[#F2E3DB]"} />
            </div>
          </Card>
        </div>
      </div>

      <Modal 
        isOpen={!!selectedDay} 
        onClose={() => setSelectedDay(null)} 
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
                          <Button variant="secondary" size="icon" onClick={() => { setSelectedDay(null); onReschedule(e.id); }}><CalIcon className="w-4 h-4" /></Button>
                          <Button size="sm" onClick={() => { setSelectedDay(null); onRegister(e.id); }}>Registrar</Button>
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

function StatCard({ title, value, subtitle, color }: { title: string, value: string | number, subtitle: string, color: string }) {
  return (
    <Card className="relative overflow-hidden group">
      <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-[0.08] group-hover:scale-110 transition-transform ${color}`} />
      <div className="text-[10px] sm:text-xs font-bold text-ink-muted uppercase tracking-wider mb-2">{title}</div>
      <div className="font-display text-2xl sm:text-3xl font-bold text-ink-dark mb-1">{value}</div>
      <div className="text-xs text-ink-muted">{subtitle}</div>
    </Card>
  );
}

function ProgressBar({ label, current, max, unit, pct, color }: { label: string, current: string|number, max: number, unit: string, pct: number, color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs font-bold mb-1.5">
        <span className="text-ink-muted">{label}</span>
        <span className="text-ink-dark">{current}{unit} / {max}{unit}</span>
      </div>
      <div className="h-2 bg-pastel-bg rounded-full overflow-hidden border border-[#F0EDE8]">
        <div className={`h-full rounded-full ${color} transition-all duration-700 ease-out`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

// Helpers isolated to the component for now to avoid needing extra exports in utilities
function getWeeklyStats(completed: any[]) {
  const now = new Date();
  const dow = now.getDay();
  const weekStart = new Date(now);
  weekStart.setDate(now.getDate() - (dow === 0 ? 6 : dow - 1));
  const wsStr = weekStart.toISOString().split('T')[0];
  const thisWeek = completed.filter(r => r.studyDate && r.studyDate >= wsStr);
  
  const hours = thisWeek.reduce((a, r) => a + (r.duration || 0), 0) / 60;
  const questions = thisWeek.reduce((a, r) => a + (r.totalQ || 0), 0);
  const pcts = thisWeek.filter(r => r.totalQ > 0).map(r => r.pct);
  const avgPct = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
  return { hours, questions, avgPct };
}

function getStreak(completed: any[]) {
  if (!completed.length) return 0;
  const dates = [...new Set(completed.map(r => r.studyDate).filter(Boolean))].sort().reverse();
  let streak = 0;
  let cur = todayStr();
  for (const d of dates) {
    if (d === cur || d === addDaysLocal(cur, -1)) {
      if (d !== cur) cur = addDaysLocal(cur, -1);
      streak++;
      cur = addDaysLocal(cur, -1);
    } else break;
  }
  return streak;
}

function addDaysLocal(ds: string, n: number) {
  const d = new Date(ds + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.toISOString().split('T')[0];
}

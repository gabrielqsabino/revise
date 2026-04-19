import { useStore } from '../store';
import { Card, Button } from './ui/Layout';
import { Trophy, Flame, Target, Zap, Medal, UserPlus, Plus } from 'lucide-react';
import { cn } from '../lib/utils';

export function Groups({ onAddMember }: { onAddMember: () => void }) {
  const { records, goals, groups } = useStore();
  
  const completed = records.filter(r => r.status === 'completed');
  const myQ = completed.reduce((a, r) => a + (r.totalQ || 0), 0);
  const myPcts = completed.filter(r => r.totalQ && r.totalQ > 0).map(r => r.pct||0);
  const myAvgPct = myPcts.length ? Math.round(myPcts.reduce((a, b) => a + b, 0) / myPcts.length) : 0;
  
  // Quick streak calc
  const dates = [...new Set(completed.map(r => r.studyDate).filter(Boolean))].sort().reverse();
  const today = new Date().toISOString().split('T')[0];
  let myStreak = 0;
  let cur = today;
  const addD = (ds:string, n:number) => { const d=new Date(ds+'T12:00:00'); d.setDate(d.getDate()+n); return d.toISOString().split('T')[0]; };
  for (const d of dates) {
    if (d === cur || d === addD(cur, -1)) {
      if (d !== cur) cur = addD(cur, -1);
      myStreak++;
      cur = addD(cur, -1);
    } else break;
  }
  
  const myScore = Math.round(myStreak * 10 + myAvgPct * 0.5 + myQ / 5);

  const allMembers = [
    { name: goals.userName || 'Você', score: myScore, streak: myStreak, pct: myAvgPct, questions: myQ, isMe: true, avatar: (goals.userName || 'V').substring(0,2).toUpperCase() },
    ...(groups[0]?.members || []).map(m => ({ 
      name: m.name, 
      score: Math.round(m.streak * 10 + m.pct * 0.5 + m.questions / 5), 
      streak: m.streak, pct: m.pct, questions: m.questions, 
      isMe: false, avatar: m.avatar || m.name.substring(0,2).toUpperCase() 
    }))
  ].sort((a, b) => b.score - a.score);

  const badges = [
    { icon: Flame, name: 'Em Chamas', desc: '7 dias seguidos', earned: myStreak >= 7, color: 'text-pastel-red' },
    { icon: Target, name: 'Precisão', desc: 'Média > 80%', earned: myAvgPct >= 80, color: 'text-pastel-primary' },
    { icon: Zap, name: 'Maratonista', desc: '50 sessões', earned: completed.length >= 50, color: 'text-pastel-yellow' },
    { icon: Trophy, name: 'Campeão', desc: '1º no grupo', earned: allMembers.length > 0 && allMembers[0].isMe, color: 'text-[#E3C87A]' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-dark flex items-center gap-2">Revise Heads <Trophy className="w-6 h-6 text-[#E3C87A]" fill="currentColor"/></h1>
          <p className="text-ink-muted text-sm mt-1">Competição amigável com seus colegas</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" onClick={onAddMember}><UserPlus className="w-4 h-4 mr-1.5"/> Adicionar Membro</Button>
          <Button size="sm"><Plus className="w-4 h-4 mr-1.5"/> Criar Grupo</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="flex flex-col">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted mb-4 flex items-center gap-2"><Medal className="w-4 h-4"/> Leaderboard</h2>
          <div className="space-y-3">
            {allMembers.map((m, i) => (
              <div key={i} className={cn("p-4 rounded-[20px] border transition-colors flex items-center gap-4", m.isMe ? "bg-pastel-primary/5 border-pastel-primary/30" : "bg-pastel-surface border-[#F0EDE8]")}>
                <div className={cn("font-display text-xl font-bold w-6 text-center", i === 0 ? "text-[#E3C87A]" : i === 1 ? "text-[#B5B0AA]" : i === 2 ? "text-[#CD7F32]" : "text-ink-muted/30")}>{i+1}</div>
                <div className={cn("w-12 h-12 rounded-full flex items-center justify-center font-display font-bold text-lg border-2 shrink-0", m.isMe ? "bg-pastel-primary/20 text-pastel-primary border-pastel-primary" : "bg-[#E9E5DE] text-ink-muted border-[#F0EDE8]")}>{m.avatar}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-ink-dark flex items-center gap-2 truncate">
                    {m.name}
                    {m.isMe && <span className="text-[10px] bg-pastel-primary/20 text-pastel-primary px-2 py-0.5 rounded-full uppercase tracking-wider">Você</span>}
                  </div>
                  <div className="text-xs text-ink-muted flex items-center gap-3 mt-1 truncate">
                    <span className="flex items-center gap-1"><Flame className="w-3 h-3"/> {m.streak}d</span>
                    <span className="flex items-center gap-1"><Target className="w-3 h-3"/> {m.pct}%</span>
                    <span className="hidden sm:flex items-center gap-1"><Zap className="w-3 h-3"/> {m.questions}q</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-display text-2xl font-bold text-pastel-primary">{m.score}</div>
                  <div className="text-[10px] font-bold text-ink-muted uppercase tracking-wider">Pontos</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted mb-4">Conquistas</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {badges.map((b, i) => (
                <div key={i} className={cn("flex flex-col items-center text-center p-3 rounded-[20px] border transition-all", b.earned ? "bg-pastel-bg border-[#F0EDE8] opacity-100 scale-100" : "bg-pastel-bg/30 border-transparent opacity-40 scale-95 grayscale")}>
                  <b.icon className={cn("w-8 h-8 mb-2", b.earned ? b.color : "text-ink-muted")} />
                  <div className="text-xs font-bold text-ink-dark">{b.name}</div>
                  <div className="text-[10px] text-ink-muted leading-tight mt-1">{b.desc}</div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="bg-[#FCFBF8]">
            <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted mb-3">Como funciona a pontuação?</h2>
            <div className="text-sm text-ink-muted space-y-3">
              <div className="font-display font-bold text-pastel-primary text-base">Pontos = (Sequência × 10) + (% Acertos × 0.5) + (Questões ÷ 5)</div>
              <ul className="space-y-2">
                <li className="flex items-center gap-2"><Flame className="w-4 h-4 text-pastel-red"/> <strong className="text-ink-dark">Sequência:</strong> dias consecutivos de estudo.</li>
                <li className="flex items-center gap-2"><Target className="w-4 h-4 text-pastel-primary"/> <strong className="text-ink-dark">% Acertos:</strong> média geral.</li>
                <li className="flex items-center gap-2"><Zap className="w-4 h-4 text-pastel-yellow"/> <strong className="text-ink-dark">Questões:</strong> volume total resolvido.</li>
              </ul>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

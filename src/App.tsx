import { useState } from 'react';
import { useStore } from './store';
import { todayStr, genId, fmtDate, intervalLabel, getBoundedInterval, addDays } from './lib/utils';
// Cache invalidation comment: v2
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Calendar } from './components/Calendar';
import { Metrics } from './components/Metrics';
import { Pomodoro } from './components/Pomodoro';
import { Subjects } from './components/Subjects';
import { Modal, Input, Select, Button } from './components/ui/Layout';
import { Calendar as CalIcon } from 'lucide-react';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const { records, addRecord, updateRecord, goals, setGoals, subjects } = useStore();

  const [isStudyOpen, setIsStudyOpen] = useState(false);
  const [studyContextId, setStudyContextId] = useState<string | null>(null);
  
  const [isRescheduleOpen, setIsRescheduleOpen] = useState(false);
  const [rescheduleId, setRescheduleId] = useState<string | null>(null);
  
  const [isGoalsOpen, setIsGoalsOpen] = useState(false);

  // Form states...
  const [formDate, setFormDate] = useState(todayStr());
  const [formDuration, setFormDuration] = useState('');
  const [formArea, setFormArea] = useState('');
  const [formAreaOther, setFormAreaOther] = useState('');
  const [formTopic, setFormTopic] = useState('');
  const [formTotal, setFormTotal] = useState('');
  const [formCorrect, setFormCorrect] = useState('');
  const [formReviewNotes, setFormReviewNotes] = useState('');
  
  const [rescheduleDate, setRescheduleDate] = useState(todayStr());

  const [goalHours, setGoalHours] = useState(goals.weeklyHours);
  const [goalQ, setGoalQ] = useState(goals.weeklyQuestions);
  const [goalPct, setGoalPct] = useState(goals.targetPct);
  const [goalName, setGoalName] = useState(goals.userName);
  const [goalExamDate, setGoalExamDate] = useState(goals.examDate || '');

  const handleOpenStudy = (id: string | null = null) => {
    setStudyContextId(id);
    setFormDate(todayStr());
    setFormDuration('');
    setFormTotal('');
    setFormCorrect('');
    setFormReviewNotes('');
    if (id) {
      const rec = records.find(r => r.id === id);
      if (rec) {
        setFormArea(rec.area);
        setFormTopic(rec.topic);
        setFormReviewNotes(rec.reviewNotes || '');
      }
    } else {
      setFormArea('');
      setFormAreaOther('');
      setFormTopic('');
    }
    setIsStudyOpen(true);
  };

  const handleStudySubmit = () => {
    const areaVal = formArea === 'Outra' ? formAreaOther : formArea;
    const dur = parseInt(formDuration) || 0;
    const total = parseInt(formTotal) || 0;
    const correct = parseInt(formCorrect) || 0;

    if (!areaVal || !formTopic || !formDate || total === 0 || correct > total) return;
    const pct = Math.round((correct / total) * 100);

    if (studyContextId) {
      const rec = records.find(r => r.id === studyContextId);
      if (!rec) return;
      updateRecord(studyContextId, { studyDate: formDate, duration: dur, totalQ: total, correctQ: correct, pct, status: 'completed', reviewNotes: formReviewNotes });
      const nextDate = addDays(formDate, getBoundedInterval(pct, rec.revNum, formDate, goals.examDate));
      addRecord({
        id: genId(), parentId: rec.parentId || rec.id, area: rec.area, topic: rec.topic,
        studyDate: null, scheduledDate: nextDate, duration: null, totalQ: null, correctQ: null, pct: null,
        revNum: rec.revNum + 1, status: 'scheduled', reviewNotes: formReviewNotes
      });
    } else {
      const peId = genId();
      addRecord({
        id: peId, parentId: null, area: areaVal, topic: formTopic, studyDate: formDate, scheduledDate: formDate,
        duration: dur, totalQ: total, correctQ: correct, pct, revNum: 0, status: 'completed', reviewNotes: formReviewNotes
      });
      const nextDate = addDays(formDate, getBoundedInterval(pct, 0, formDate, goals.examDate));
      addRecord({
        id: genId(), parentId: peId, area: areaVal, topic: formTopic,
        studyDate: null, scheduledDate: nextDate, duration: null, totalQ: null, correctQ: null, pct: null,
        revNum: 1, status: 'scheduled', reviewNotes: formReviewNotes
      });
    }
    setIsStudyOpen(false);
  };

  const handleOpenReschedule = (id: string) => {
    setRescheduleId(id);
    setRescheduleDate(todayStr());
    setIsRescheduleOpen(true);
  };

  const handleRescheduleSubmit = () => {
    if (rescheduleId && rescheduleDate) {
      updateRecord(rescheduleId, { scheduledDate: rescheduleDate });
      setIsRescheduleOpen(false);
    }
  };

  const handleGoalsSubmit = () => {
    setGoals({ weeklyHours: goalHours, weeklyQuestions: goalQ, targetPct: goalPct, userName: goalName, examDate: goalExamDate });
    setIsGoalsOpen(false);
  };

  const Page = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard onNewStudy={() => handleOpenStudy(null)} onRegister={handleOpenStudy} onReschedule={handleOpenReschedule} onOpenGoals={() => { setGoalHours(goals.weeklyHours); setGoalQ(goals.weeklyQuestions); setGoalPct(goals.targetPct); setGoalName(goals.userName); setGoalExamDate(goals.examDate || ''); setIsGoalsOpen(true); }} />;
      case 'calendar': return <Calendar onNewStudy={() => handleOpenStudy(null)} onRegister={handleOpenStudy} onReschedule={handleOpenReschedule} />;
      case 'metrics': return <Metrics />;
      case 'pomodoro': return <Pomodoro onSave={() => handleOpenStudy(null)} />;
      case 'subjects': return <Subjects />;
      default: return <Dashboard onNewStudy={() => handleOpenStudy(null)} onRegister={handleOpenStudy} onReschedule={handleOpenReschedule} onOpenGoals={() => { setGoalHours(goals.weeklyHours); setGoalQ(goals.weeklyQuestions); setGoalPct(goals.targetPct); setGoalName(goals.userName); setGoalExamDate(goals.examDate || ''); setIsGoalsOpen(true); }} />;
    }
  };

  // derived pct display
  const parsedTotal = parseInt(formTotal) || 0;
  const parsedCorrect = parseInt(formCorrect) || 0;
  const currPct = parsedTotal > 0 ? Math.round((parsedCorrect / parsedTotal) * 100) : 0;
  const pctColor = currPct >= 80 ? 'text-pastel-green' : currPct >= 60 ? 'text-pastel-yellow' : 'text-[#D87C7C]';

  return (
    <div className="flex h-screen bg-pastel-bg text-ink-dark overflow-hidden font-sans">
      <Sidebar activePage={activePage} onNavigate={setActivePage} onNewStudy={() => handleOpenStudy(null)} />
      <main className="flex-1 overflow-y-auto p-4 md:p-8 pb-24 md:pb-8">
        <div className="max-w-6xl mx-auto h-full">
          <Page />
        </div>
      </main>

      <Modal isOpen={isStudyOpen} onClose={() => setIsStudyOpen(false)} title={`Registrar ${studyContextId ? 'Revisão' : 'PE'}`}
        footer={<><Button variant="ghost" onClick={() => setIsStudyOpen(false)}>Cancelar</Button><Button onClick={handleStudySubmit}>Salvar</Button></>}
      >
        <div className="space-y-4 pt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Data</label><Input type="date" value={formDate} onChange={e => setFormDate(e.target.value)} /></div>
            <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Tempo (min)</label><Input type="number" placeholder="50" value={formDuration} onChange={e => setFormDuration(e.target.value)} /></div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-ink-muted">Área</label>
            <Select value={formArea} onChange={e => { setFormArea(e.target.value); setFormTopic(''); }} disabled={!!studyContextId}>
              <option value="">Selecionar área...</option>
              {subjects.map(s => <option key={s.id} value={s.name}>{s.name}</option>)}
              <option value="Outra">Outra (Digitar livremente)</option>
            </Select>
          </div>
          {formArea === 'Outra' && !studyContextId && <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Especifique a Área</label><Input value={formAreaOther} onChange={e => setFormAreaOther(e.target.value)} placeholder="Ex: Direito Penal" /></div>}
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-ink-muted">Tema</label>
            <Input list="theme-suggestions" value={formTopic} onChange={e => setFormTopic(e.target.value)} disabled={!!studyContextId} placeholder="Digite ou selecione o tema" />
            <datalist id="theme-suggestions">
              {subjects.find(s => s.name === formArea)?.themes.map(t => (
                <option key={t.id} value={t.name} />
              ))}
            </datalist>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Questões</label><Input type="number" placeholder="30" value={formTotal} onChange={e => setFormTotal(e.target.value)} /></div>
            <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Corretas</label><Input type="number" placeholder="21" value={formCorrect} onChange={e => setFormCorrect(e.target.value)} /></div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] uppercase font-bold text-ink-muted">Anotações para a próxima revisão (Opcional)</label>
            <textarea 
              className="w-full flex min-h-[80px] rounded-xl border border-[#F0EDE8] bg-white px-3 py-2 text-sm text-ink-dark placeholder:text-[#A09D98] focus:outline-none focus:ring-2 focus:ring-pastel-primary focus:border-transparent transition-all disabled:opacity-50 resize-y"
              placeholder="Ex: Focar mais em prazos decadenciais, revisar súmula..."
              value={formReviewNotes}
              onChange={e => setFormReviewNotes(e.target.value)}
            />
          </div>
          {parsedTotal > 0 && (
            <div className="bg-pastel-bg border border-[#F0EDE8] rounded-[16px] p-4 text-center">
              <div className="text-xs font-bold text-ink-muted uppercase mb-1">% de Acertos</div>
              <div className={`font-display text-4xl font-bold ${pctColor}`}>{currPct}%</div>
              <div className="mt-2 text-xs font-bold text-pastel-primary bg-pastel-primary/10 py-1.5 px-3 rounded-lg flex items-center justify-center gap-1.5"><CalIcon className="w-3.5 h-3.5"/> Próxima rev: {intervalLabel(currPct)}</div>
            </div>
          )}
        </div>
      </Modal>

      <Modal isOpen={isRescheduleOpen} onClose={() => setIsRescheduleOpen(false)} title="Reprogramar Revisão"
        footer={<><Button variant="ghost" onClick={() => setIsRescheduleOpen(false)}>Cancelar</Button><Button onClick={handleRescheduleSubmit}>Salvar</Button></>}
      >
        <div className="space-y-4 pt-2">
          <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Nova Data</label><Input type="date" value={rescheduleDate} onChange={e => setRescheduleDate(e.target.value)} /></div>
        </div>
      </Modal>

      <Modal isOpen={isGoalsOpen} onClose={() => setIsGoalsOpen(false)} title="Metas Semanais"
        footer={<><Button variant="ghost" onClick={() => setIsGoalsOpen(false)}>Cancelar</Button><Button onClick={handleGoalsSubmit}>Salvar</Button></>}
      >
        <div className="space-y-4 pt-2">
          <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Horas de Estudo (semana)</label><Input type="number" value={goalHours} onChange={e => setGoalHours(parseInt(e.target.value)||0)} /></div>
          <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Questões (semana)</label><Input type="number" value={goalQ} onChange={e => setGoalQ(parseInt(e.target.value)||0)} /></div>
          <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">% Acertos Alvo</label><Input type="number" value={goalPct} onChange={e => setGoalPct(parseInt(e.target.value)||0)} /></div>
          <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Seu Nome (Ranking)</label><Input value={goalName} onChange={e => setGoalName(e.target.value)} /></div>
          <div className="space-y-1"><label className="text-[10px] uppercase font-bold text-ink-muted">Data da Prova (Opcional)</label><Input type="date" value={goalExamDate} onChange={e => setGoalExamDate(e.target.value)} /></div>
        </div>
      </Modal>
    </div>
  );
}

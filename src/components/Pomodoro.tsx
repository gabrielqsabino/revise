import { useState, useEffect, useRef } from 'react';
import { Card, Button, Input } from './ui/Layout';
import { Play, Pause, RotateCcw, SkipForward, Save } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

type Mode = 'work' | 'short' | 'long';

export function Pomodoro({ onSave }: { onSave?: () => void }) {
  const [settings, setSettings] = useState({ work: 25, short: 5, long: 15 });
  const [mode, setMode] = useState<Mode>('work');
  const [timeLeft, setTimeLeft] = useState(settings.work * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessions, setSessions] = useState(0);

  const getModeMins = (m: Mode) => {
    if (m === 'work') return settings.work;
    if (m === 'short') return settings.short;
    return settings.long;
  };

  useEffect(() => {
    let int: any;
    if (isRunning && timeLeft > 0) {
      int = setInterval(() => {
        setTimeLeft(t => t - 1);
      }, 1000);
    } else if (isRunning && timeLeft === 0) {
      handleComplete();
    }
    return () => clearInterval(int);
  }, [isRunning, timeLeft]);

  const handleComplete = () => {
    setIsRunning(false);
    beep();
    if (mode === 'work') {
      const newSess = sessions + 1;
      setSessions(newSess);
      if (newSess >= 4) {
        setSessions(0);
        switchMode('long');
      } else {
        switchMode('short');
      }
    } else {
      switchMode('work');
    }
  };

  const switchMode = (m: Mode) => {
    setIsRunning(false);
    setMode(m);
    setTimeLeft(getModeMins(m) * 60);
  };

  const reset = () => {
    setIsRunning(false);
    setTimeLeft(getModeMins(mode) * 60);
  };

  const toggleTimer = (e?: React.MouseEvent) => {
    e?.preventDefault();
    setIsRunning(r => !r);
  };

  const beep = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 880;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start(); osc.stop(ctx.currentTime + 0.8);
    } catch(e) {}
  };

  const m = Math.floor(timeLeft / 60);
  const s = timeLeft % 60;
  const tStr = `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

  return (
    <div className="flex flex-col items-center justify-center max-w-xl mx-auto h-full px-4 gap-6">
      <div className="flex gap-2 bg-pastel-surface p-1.5 rounded-full border border-[#F0EDE8]">
        <ModeBtn active={mode==='work'} onClick={()=>switchMode('work')} label="🍅 Foco" />
        <ModeBtn active={mode==='short'} onClick={()=>switchMode('short')} label="☕ Curta" />
        <ModeBtn active={mode==='long'} onClick={()=>switchMode('long')} label="🌙 Longa" />
      </div>

      <div 
        className="flex items-center justify-center cursor-pointer select-none py-10"
        onClick={toggleTimer}
      >
        <div className="text-center flex flex-col items-center pointer-events-none">
          <div className="font-display text-7xl font-bold tracking-tight text-ink-dark">{tStr}</div>
          <div className="text-sm font-bold text-ink-muted uppercase tracking-widest mt-2">
            {mode === 'work' ? 'Tempo de Foco' : mode === 'short' ? 'Pausa Curta' : 'Pausa Longa'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <button onClick={reset} className="w-14 h-14 flex items-center justify-center text-ink-muted hover:bg-pastel-surface rounded-full transition-colors border border-transparent hover:border-[#F0EDE8] active:scale-95">
          <RotateCcw className="w-6 h-6" />
        </button>
        <button 
          onClick={toggleTimer}
          className={cn(
            "w-20 h-20 flex items-center justify-center text-white rounded-[2rem] transition-all shadow-md hover:scale-105 active:scale-95",
            mode === 'work' ? 'bg-pastel-primary' : mode === 'short' ? 'bg-[#B5C4D1]' : 'bg-[#D6AFA6]'
          )}
        >
          {isRunning ? <Pause className="w-8 h-8 fill-current" /> : <Play className="w-8 h-8 fill-current ml-1" />}
        </button>
        <button onClick={handleComplete} className="w-14 h-14 flex items-center justify-center text-ink-muted hover:bg-pastel-surface rounded-full transition-colors border border-transparent hover:border-[#F0EDE8] active:scale-95">
          <SkipForward className="w-6 h-6" />
        </button>
      </div>

      <div className="flex gap-3 my-2">
        {[0,1,2,3].map(i => (
          <div key={i} className={cn("w-2.5 h-2.5 rounded-full transition-colors", i < sessions ? 'bg-pastel-primary' : 'bg-[#F0EDE8]')} />
        ))}
      </div>

      {onSave && (
        <Button onClick={onSave} className="w-full sm:w-auto mt-2">
          <Save className="w-4 h-4 mr-2"/>
          Salvar Pomodoro
        </Button>
      )}

      <Card className="w-full mt-4">
        <h3 className="text-xs font-bold text-ink-muted uppercase tracking-wider mb-4 text-center">Configurações (minutos)</h3>
        <div className="grid grid-cols-3 gap-3">
          <SettingInput label="Foco" value={settings.work} onChange={(v) => { setSettings(s=>({...s, work: v})); if(mode==='work') setTimeLeft(v*60); }} />
          <SettingInput label="Curta" value={settings.short} onChange={(v) => { setSettings(s=>({...s, short: v})); if(mode==='short') setTimeLeft(v*60); }} />
          <SettingInput label="Longa" value={settings.long} onChange={(v) => { setSettings(s=>({...s, long: v})); if(mode==='long') setTimeLeft(v*60); }} />
        </div>
      </Card>
    </div>
  );
}

function ModeBtn({ active, onClick, label }: { active: boolean, onClick: ()=>void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "px-5 py-2 rounded-full text-sm font-bold transition-colors",
        active ? "bg-pastel-bg text-ink-dark shadow-sm border border-[#F0EDE8]" : "text-ink-muted hover:text-ink-dark"
      )}
    >
      {label}
    </button>
  );
}

function SettingInput({ label, value, onChange }: { label: string, value: number, onChange: (v:number)=>void }) {
  return (
    <div className="flex flex-col gap-1 items-center">
      <label className="text-[10px] font-bold text-ink-muted uppercase">{label}</label>
      <Input 
        type="number" 
        value={value} 
        onChange={e => onChange(parseInt(e.target.value)||1)}
        className="text-center font-display font-bold px-2 py-1.5"
        min={1} max={90}
      />
    </div>
  )
}

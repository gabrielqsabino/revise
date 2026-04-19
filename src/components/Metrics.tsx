import { useState } from 'react';
import { useStore } from '../store';
import { todayStr, addDays, getInterval, fmtDate } from '../lib/utils';
import { Card, Button, Modal } from './ui/Layout';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, Area, ComposedChart } from 'recharts';
import { BarChart2 } from 'lucide-react';
import { cn } from '../lib/utils';

export function Metrics() {
  const { records, resetAllMetrics } = useStore();
  const [filterDays, setFilterDays] = useState<number>(30);
  const [resetConfirm, setResetConfirm] = useState(false);

  const getMetricsData = () => {
    const since = filterDays > 0 ? addDays(todayStr(), -filterDays) : '2000-01-01';
    return records.filter(r => r.status === 'completed' && r.studyDate && r.studyDate >= since);
  };

  const data = getMetricsData();
  const totalQ = data.reduce((a, r) => a + (r.totalQ || 0), 0);
  const totalC = data.reduce((a, r) => a + (r.correctQ || 0), 0);
  const avgPct = totalQ > 0 ? Math.round((totalC / totalQ) * 100) : 0;
  const areas = [...new Set(data.map(r => r.area))].length;

  // Chart data
  const areaMap: Record<string, number> = {};
  data.forEach(r => {
    areaMap[r.area] = (areaMap[r.area] || 0) + (r.totalQ || 0);
  });
  const areaChartData = Object.keys(areaMap).map(area => ({ area, value: areaMap[area] })).sort((a,b) => b.value - a.value);

  const trendData = [...data]
    .filter(r => r.totalQ && r.totalQ > 0)
    .sort((a, b) => (a.studyDate || '').localeCompare(b.studyDate || ''))
    .map(r => ({ date: fmtDate(r.studyDate), pct: r.pct }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl md:text-3xl font-bold text-ink-dark">Métricas</h1>
          <p className="text-ink-muted text-sm mt-1">Acompanhe sua evolução detalhada</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {[7, 30, 90, 0].map(days => (
            <button
              key={days}
              onClick={() => setFilterDays(days)}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-bold transition-colors border",
                filterDays === days 
                  ? "bg-pastel-primary text-white border-pastel-primary" 
                  : "bg-pastel-surface text-ink-muted border-[#EFEFEF] hover:bg-pastel-bg"
              )}
            >
              {days === 0 ? 'Tudo' : `${days} dias`}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard title="Questões Feitas" value={totalQ} subtitle="no período" />
        <MetricCard title="Média de Acertos" value={`${avgPct}%`} subtitle={`${totalC} acertos`} />
        <MetricCard title="Áreas Focadas" value={areas} subtitle="diferentes" />
        <MetricCard title="Sessões" value={data.length} subtitle="registros concluídos" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="h-80 flex flex-col">
          <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted mb-4">Questões por Área</h2>
          <div className="flex-1 min-h-0">
            {areaChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={areaChartData} margin={{ left: -20, bottom: -10 }}>
                  <XAxis dataKey="area" tick={{ fontSize: 10, fill: '#8B9491' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#8B9491' }} axisLine={false} tickLine={false} />
                  <Tooltip cursor={{ fill: 'rgba(0,0,0,0.02)' }} contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Bar dataKey="value" fill="#8ABCAE" radius={[4, 4, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}
          </div>
        </Card>

        <Card className="h-80 flex flex-col">
           <h2 className="text-sm font-display font-bold uppercase tracking-wider text-ink-muted mb-4">Evolução de Acertos (%)</h2>
          <div className="flex-1 min-h-0">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={trendData} margin={{ left: -20, bottom: -10 }}>
                  <defs>
                    <linearGradient id="colorPct" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#AAC9E2" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#AAC9E2" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#8B9491' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#8B9491' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                  <Area type="monotone" dataKey="pct" stroke="none" fillOpacity={1} fill="url(#colorPct)" />
                  <Line type="monotone" dataKey="pct" stroke="#AAC9E2" strokeWidth={3} dot={{ r: 4, fill: '#AAC9E2', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <EmptyChart />
            )}
          </div>
        </Card>
      </div>

      <div className="pt-8 border-t border-[#F0EDE8] flex flex-col items-center justify-center">
        <p className="text-xs text-ink-muted mb-3 text-center max-w-sm">Deseja zerar as métricas e recomeçar sua trajetória de estudos? Essa ação afeta as áreas e todos os registros.</p>
        <Button 
          variant="secondary" 
          onClick={() => setResetConfirm(true)}
          className="text-pastel-red bg-pastel-red/10 border-transparent hover:bg-pastel-red hover:text-white"
        >
          Resetar Todas as Métricas
        </Button>
      </div>

      <Modal isOpen={resetConfirm} onClose={() => setResetConfirm(false)} title="Resetar Todas as Métricas"
        footer={
          <>
            <Button variant="ghost" onClick={() => setResetConfirm(false)}>Cancelar</Button>
            <Button className="bg-pastel-red hover:bg-pastel-red text-white" onClick={() => { resetAllMetrics(); setResetConfirm(false); }}>Sim, Resetar Tudo</Button>
          </>
        }>
        <div className="pt-2 text-sm text-ink-dark">
          Você tem certeza de que deseja apagar absolutamente <strong className="text-pastel-red">tudo</strong> (áreas, metas e registros)?
          <p className="mt-2 text-ink-muted font-bold">Esta ação não poderá ser desfeita.</p>
        </div>
      </Modal>
    </div>
  );
}

function MetricCard({ title, value, subtitle }: { title: string, value: string|number, subtitle: string }) {
  return (
    <Card className="text-center py-6 border-[#EFEFEF]">
      <div className="text-[10px] md:text-xs font-bold text-ink-muted uppercase tracking-wider mb-2">{title}</div>
      <div className="font-display text-2xl md:text-4xl font-bold text-ink-dark mb-1">{value}</div>
      <div className="text-xs text-ink-muted">{subtitle}</div>
    </Card>
  );
}

function EmptyChart() {
  return (
    <div className="w-full h-full flex items-center justify-center text-ink-muted text-sm flex-col">
      <BarChart2 className="w-8 h-8 mb-2 opacity-20" />
      Sem dados suficientes
    </div>
  );
}

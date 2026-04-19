import { useState } from 'react';
import { useStore, Subject } from '../store';
import { Card, Button, Input, Modal } from './ui/Layout';
import { Plus, Edit2, Trash2, ChevronDown, ChevronRight } from 'lucide-react';
import { genId } from '../lib/utils';
import { cn } from '../lib/utils';

export function Subjects() {
  const { subjects, setSubjects, deleteSubjectWithRecords, deleteThemeWithRecords } = useStore();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subName, setSubName] = useState('');
  
  const [expanded, setExpanded] = useState<string[]>([]);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: 'sub' | 'theme', subId: string, themeId?: string, title: string } | null>(null);

  const handleOpenNew = () => {
    setEditingId(null);
    setSubName('');
    setIsOpen(true);
  };

  const handleOpenEdit = (s: Subject) => {
    setEditingId(s.id);
    setSubName(s.name);
    setIsOpen(true);
  };

  const handleSaveSub = () => {
    if (!subName.trim()) return;
    if (editingId) {
      setSubjects(prev => prev.map(s => s.id === editingId ? { ...s, name: subName } : s));
    } else {
      setSubjects(prev => [...prev, { id: genId(), name: subName, themes: [] }]);
    }
    setIsOpen(false);
  };

  const handleDeleteSub = (id: string, name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteConfirm({ type: 'sub', subId: id, title: name });
  };

  const toggleExpand = (id: string) => {
    setExpanded(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const handleAddTheme = (subId: string, themeName: string) => {
    if (!themeName.trim()) return;
    setSubjects(prev => prev.map(s => {
      if (s.id !== subId) return s;
      return { ...s, themes: [...s.themes, { id: genId(), name: themeName }] };
    }));
  };

  const handleDeleteTheme = (subId: string, themeId: string, name: string) => {
    setDeleteConfirm({ type: 'theme', subId, themeId, title: name });
  };

  const confirmDeletion = () => {
    if (!deleteConfirm) return;
    if (deleteConfirm.type === 'sub') {
      deleteSubjectWithRecords(deleteConfirm.subId);
    } else if (deleteConfirm.type === 'theme' && deleteConfirm.themeId) {
      deleteThemeWithRecords(deleteConfirm.subId, deleteConfirm.themeId);
    }
    setDeleteConfirm(null);
  };

  const handleEditTheme = (subId: string, themeId: string, newName: string) => {
    if (!newName.trim()) return;
    setSubjects(prev => prev.map(s => {
      if (s.id !== subId) return s;
      return { ...s, themes: s.themes.map(t => t.id === themeId ? { ...t, name: newName } : t) };
    }));
  };

  const handleToggleThemeStatus = (subId: string, themeId: string, field: 'seen' | 'reviewed') => {
    setSubjects(prev => prev.map(s => {
      if (s.id !== subId) return s;
      return { ...s, themes: s.themes.map(t => t.id === themeId ? { ...t, [field]: !t[field] } : t) };
    }));
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto h-full">
      <div className="flex items-center justify-between">
        <h1 className="text-xl md:text-3xl font-display font-bold text-ink-dark">Minhas Matérias</h1>
        <Button onClick={handleOpenNew} className="shadow-sm">
          <Plus className="w-4 h-4 mr-2" />
          Nova Área
        </Button>
      </div>

      <div className="grid gap-4">
        {subjects.length === 0 ? (
          <div className="text-center py-16 bg-pastel-surface rounded-[24px] border border-[#F0EDE8]">
            <p className="text-ink-muted text-sm px-6">Você ainda não tem matérias cadastradas.<br/>Clique em "Nova Área" para começar, assim você poderá organizá-las nos seus estudos.</p>
          </div>
        ) : (
          subjects.map(s => (
            <Card key={s.id} className="p-0 overflow-hidden">
              <div 
                className="flex items-center justify-between p-4 cursor-pointer hover:bg-[#F9F8F5] transition-colors"
                onClick={() => toggleExpand(s.id)}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-pastel-primary/10 text-pastel-primary flex items-center justify-center">
                    {expanded.includes(s.id) ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                  </div>
                  <h3 className="font-bold text-lg text-ink-dark">{s.name}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); handleOpenEdit(s); }}><Edit2 className="w-4 h-4" /></Button>
                  <Button variant="ghost" size="icon" onClick={(e) => handleDeleteSub(s.id, s.name, e)} className="text-pastel-red hover:bg-pastel-red/10"><Trash2 className="w-4 h-4" /></Button>
                </div>
              </div>

              {expanded.includes(s.id) && (
                <div className="p-4 border-t border-[#F0EDE8] bg-[#F9F8F5]">
                  <h4 className="text-xs font-bold text-ink-muted uppercase tracking-wider mb-3">Temas de {s.name}</h4>
                  <div className="space-y-2">
                    {s.themes.map(t => (
                      <ThemeItem 
                        key={t.id} 
                        theme={t} 
                        onEdit={(newName) => handleEditTheme(s.id, t.id, newName)}
                        onDelete={() => handleDeleteTheme(s.id, t.id, t.name)}
                        onToggleSeen={() => handleToggleThemeStatus(s.id, t.id, 'seen')}
                        onToggleReviewed={() => handleToggleThemeStatus(s.id, t.id, 'reviewed')}
                      />
                    ))}
                    <AddThemeInput onAdd={(val) => handleAddTheme(s.id, val)} />
                  </div>
                </div>
              )}
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title={editingId ? "Editar Área" : "Nova Área"} 
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsOpen(false)}>Cancelar</Button>
            <Button onClick={handleSaveSub}>Salvar</Button>
          </>
        }>
        <div className="pt-2">
          <label className="text-[10px] uppercase font-bold text-ink-muted mb-1 block">Nome da Área/Disciplina</label>
          <Input autoFocus value={subName} onChange={(e) => setSubName(e.target.value)} placeholder="Ex: Direito Constitucional, Clínica Médica..." />
        </div>
      </Modal>

      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirmar Exclusão"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteConfirm(null)}>Cancelar</Button>
            <Button className="bg-pastel-red hover:bg-pastel-red text-white" onClick={confirmDeletion}>Sim, excluir</Button>
          </>
        }>
        <div className="pt-2 text-sm text-ink-dark">
          Você tem certeza de que deseja excluir <strong>{deleteConfirm?.title}</strong>?
          <p className="mt-2 text-pastel-red font-bold">Aviso: Todo o histórico de estudos e as revisões associadas a este item serão apagados para sempre.</p>
        </div>
      </Modal>
    </div>
  );
}

function ThemeItem({ theme, onEdit, onDelete, onToggleSeen, onToggleReviewed }: { theme: { id: string, name: string, seen?: boolean, reviewed?: boolean }, onEdit: (val: string) => void, onDelete: () => void, onToggleSeen: () => void, onToggleReviewed: () => void }) {
  const [isEditing, setIsEditing] = useState(false);
  const [val, setVal] = useState(theme.name);

  const handleSave = () => {
    onEdit(val);
    setIsEditing(false);
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-2 rounded-lg bg-white border border-[#F0EDE8] shadow-sm gap-2">
      {isEditing ? (
        <div className="flex-1 flex items-center gap-2 mr-2">
          <Input value={val} onChange={e => setVal(e.target.value)} autoFocus onKeyDown={e => e.key === 'Enter' && handleSave()} />
          <Button size="sm" onClick={handleSave}>OK</Button>
        </div>
      ) : (
        <div className="flex-1 font-medium text-ink-dark text-sm break-all">{theme.name}</div>
      )}
      
      {!isEditing && (
        <div className="flex items-center gap-1 shrink-0 bg-pastel-surface px-2 py-1 rounded-md border border-[#F0EDE8]/50">
          <button 
            onClick={onToggleSeen} 
            className={cn("px-2 py-1 text-xs font-bold rounded-md transition-colors", theme.seen ? "bg-pastel-blue text-white" : "text-ink-muted hover:bg-pastel-blue/20")}
          >
            Visto
          </button>
          <button 
            onClick={onToggleReviewed} 
            className={cn("px-2 py-1 text-xs font-bold rounded-md transition-colors", theme.reviewed ? "bg-pastel-green text-white" : "text-ink-muted hover:bg-pastel-green/20")}
          >
            Revisado
          </button>
          <div className="w-px h-4 bg-[#F0EDE8] mx-1"></div>
          <button onClick={() => setIsEditing(true)} className="p-1 text-ink-muted hover:text-ink-dark hover:bg-pastel-bg rounded-md"><Edit2 className="w-3.5 h-3.5" /></button>
          <button onClick={onDelete} className="p-1 text-pastel-red/70 hover:text-pastel-red hover:bg-pastel-red/10 rounded-md"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
      )}
    </div>
  );
}

function AddThemeInput({ onAdd }: { onAdd: (val: string) => void }) {
  const [val, setVal] = useState('');

  const submit = () => {
    onAdd(val);
    setVal('');
  };

  return (
    <div className="flex items-center gap-2 mt-3 pt-2 border-t border-[#F0EDE8]">
      <Input value={val} onChange={e => setVal(e.target.value)} placeholder="Novo tema..." onKeyDown={e => e.key === 'Enter' && submit()} className="text-sm py-1.5" />
      <Button size="sm" variant="secondary" onClick={submit} className="shrink-0"><Plus className="w-4 h-4 mr-1" /> Adicionar</Button>
    </div>
  );
}

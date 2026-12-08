import { useCallback, useEffect, useState } from 'react';
import type {
  ActivityEntry,
  DailyCareState,
  JournalEntry,
  NavTab,
  SleepEntry,
  ToastMessage,
  WaterEntry,
} from './types/health';
import {
  calculateDailySummary,
  formatDateIndo,
  generateEntryId,
  getCurrentTimeHHMM,
  toLocalDateISO,
} from './utils/healthLogic';
import { loadDailyCareState, saveDailyCareState } from './utils/storage';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { WaterTrackerView } from './components/WaterTrackerView';
import { SleepTrackerView } from './components/SleepTrackerView';
import { ActivityTrackerView } from './components/ActivityTrackerView';
import { HealthJournalView } from './components/HealthJournalView';
import { HealthTipsView } from './components/HealthTipsView';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  const [state, setState] = useState<DailyCareState>(() => loadDailyCareState());
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const todayISO = toLocalDateISO();
  const todayFormatted = formatDateIndo(todayISO);
  const summary = calculateDailySummary(state, todayISO);

  useEffect(() => {
    saveDailyCareState(state);
  }, [state]);

  const showToast = useCallback(
    (text: string, variant: ToastMessage['variant'] = 'success') => {
      const id = generateEntryId('toast');
      setToasts((prev) => [...prev.slice(-2), { id, text, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // User name
  const handleUpdateUserName = (newName: string) => {
    setState((prev) => ({ ...prev, userName: newName }));
    showToast('Nama panggilan berhasil diperbarui');
  };

  // Water handlers
  const handleAddWater = (entry: Omit<WaterEntry, 'id'>) => {
    const newEntry: WaterEntry = { ...entry, id: generateEntryId('w') };
    setState((prev) => ({
      ...prev,
      waterEntries: [newEntry, ...prev.waterEntries],
    }));
    showToast(`Catatan air ${entry.amountMl} ml berhasil disimpan`);
  };

  const handleQuickAddWater = (amountMl: number) => {
    handleAddWater({
      date: todayISO,
      time: getCurrentTimeHHMM(),
      amountMl,
      note: 'Catat cepat dari Dashboard',
    });
  };

  const handleUpdateWater = (updated: WaterEntry) => {
    setState((prev) => ({
      ...prev,
      waterEntries: prev.waterEntries.map((item) =>
        item.id === updated.id ? updated : item
      ),
    }));
    showToast('Catatan air minum berhasil diperbarui');
  };

  const handleDeleteWater = (id: string) => {
    setState((prev) => ({
      ...prev,
      waterEntries: prev.waterEntries.filter((item) => item.id !== id),
    }));
    showToast('Catatan air minum berhasil dihapus', 'info');
  };

  const handleUpdateWaterGoal = (goalMl: number) => {
    setState((prev) => ({
      ...prev,
      goals: { ...prev.goals, waterMl: goalMl },
    }));
    showToast(`Target air harian diperbarui menjadi ${goalMl.toLocaleString('id-ID')} ml`);
  };

  // Sleep handlers
  const handleAddSleep = (entry: Omit<SleepEntry, 'id'>) => {
    const newEntry: SleepEntry = { ...entry, id: generateEntryId('s') };
    setState((prev) => ({
      ...prev,
      sleepEntries: [newEntry, ...prev.sleepEntries],
    }));
    showToast('Catatan tidur berhasil disimpan');
  };

  const handleUpdateSleep = (updated: SleepEntry) => {
    setState((prev) => ({
      ...prev,
      sleepEntries: prev.sleepEntries.map((item) =>
        item.id === updated.id ? updated : item
      ),
    }));
    showToast('Catatan tidur berhasil diperbarui');
  };

  const handleDeleteSleep = (id: string) => {
    setState((prev) => ({
      ...prev,
      sleepEntries: prev.sleepEntries.filter((item) => item.id !== id),
    }));
    showToast('Catatan tidur berhasil dihapus', 'info');
  };

  // Activity handlers
  const handleAddActivity = (entry: Omit<ActivityEntry, 'id'>) => {
    const newEntry: ActivityEntry = { ...entry, id: generateEntryId('a') };
    setState((prev) => ({
      ...prev,
      activityEntries: [newEntry, ...prev.activityEntries],
    }));
    showToast('Catatan aktivitas fisik berhasil disimpan');
  };

  const handleUpdateActivity = (updated: ActivityEntry) => {
    setState((prev) => ({
      ...prev,
      activityEntries: prev.activityEntries.map((item) =>
        item.id === updated.id ? updated : item
      ),
    }));
    showToast('Catatan aktivitas berhasil diperbarui');
  };

  const handleDeleteActivity = (id: string) => {
    setState((prev) => ({
      ...prev,
      activityEntries: prev.activityEntries.filter((item) => item.id !== id),
    }));
    showToast('Catatan aktivitas berhasil dihapus', 'info');
  };

  const handleUpdateActivityGoal = (goalMinutes: number) => {
    setState((prev) => ({
      ...prev,
      goals: { ...prev.goals, activityMinutes: goalMinutes },
    }));
    showToast(`Target aktivitas harian diperbarui menjadi ${goalMinutes} menit`);
  };

  // Journal handlers
  const handleAddJournal = (entry: Omit<JournalEntry, 'id'>) => {
    const newEntry: JournalEntry = { ...entry, id: generateEntryId('j') };
    setState((prev) => ({
      ...prev,
      journalEntries: [newEntry, ...prev.journalEntries],
    }));
    showToast('Catatan jurnal tubuh berhasil disimpan');
  };

  const handleUpdateJournal = (updated: JournalEntry) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.map((item) =>
        item.id === updated.id ? updated : item
      ),
    }));
    showToast('Catatan jurnal tubuh berhasil diperbarui');
  };

  const handleDeleteJournal = (id: string) => {
    setState((prev) => ({
      ...prev,
      journalEntries: prev.journalEntries.filter((item) => item.id !== id),
    }));
    showToast('Catatan jurnal tubuh berhasil dihapus', 'info');
  };

  // Tips bookmark handler
  const handleToggleSaveTip = (tipId: string) => {
    const exists = state.savedTipIds.includes(tipId);
    setState((prev) => ({
      ...prev,
      savedTipIds: exists
        ? prev.savedTipIds.filter((id) => id !== tipId)
        : [...prev.savedTipIds, tipId],
    }));
    showToast(
      exists ? 'Tips dihapus dari daftar simpanan' : 'Tips kesehatan berhasil disimpan',
      exists ? 'info' : 'success'
    );
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        overallProgress={summary.overallProgressPercent}
        todayFormatted={todayFormatted}
      >
        {activeTab === 'dashboard' && (
          <DashboardView
            state={state}
            todayISO={todayISO}
            onNavigate={setActiveTab}
            onQuickAddWater={handleQuickAddWater}
            onUpdateUserName={handleUpdateUserName}
          />
        )}

        {activeTab === 'water' && (
          <WaterTrackerView
            entries={state.waterEntries}
            todayISO={todayISO}
            goalMl={state.goals.waterMl}
            onAddEntry={handleAddWater}
            onUpdateEntry={handleUpdateWater}
            onDeleteEntry={handleDeleteWater}
            onUpdateGoal={handleUpdateWaterGoal}
          />
        )}

        {activeTab === 'sleep' && (
          <SleepTrackerView
            entries={state.sleepEntries}
            todayISO={todayISO}
            goalMinutes={state.goals.sleepMinutes}
            onAddEntry={handleAddSleep}
            onUpdateEntry={handleUpdateSleep}
            onDeleteEntry={handleDeleteSleep}
          />
        )}

        {activeTab === 'activity' && (
          <ActivityTrackerView
            entries={state.activityEntries}
            todayISO={todayISO}
            goalMinutes={state.goals.activityMinutes}
            onAddEntry={handleAddActivity}
            onUpdateEntry={handleUpdateActivity}
            onDeleteEntry={handleDeleteActivity}
            onUpdateGoal={handleUpdateActivityGoal}
          />
        )}

        {activeTab === 'journal' && (
          <HealthJournalView
            entries={state.journalEntries}
            todayISO={todayISO}
            onAddEntry={handleAddJournal}
            onUpdateEntry={handleUpdateJournal}
            onDeleteEntry={handleDeleteJournal}
          />
        )}

        {activeTab === 'tips' && (
          <HealthTipsView
            savedTipIds={state.savedTipIds}
            onToggleSaveTip={handleToggleSaveTip}
          />
        )}
      </AppShell>

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}

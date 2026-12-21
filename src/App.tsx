import { useEffect } from 'react';
import { activeProject, useAppState } from './lib/store';
import { ConfirmModal } from './components/ConfirmModal';
import { Dashboard } from './components/Dashboard';
import { ExportModal } from './components/ExportModal';
import { PreviewOverlay } from './components/PreviewOverlay';
import { SharedPreviewModal } from './components/SharedPreviewModal';
import { ShareModal } from './components/ShareModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { Studio } from './components/Studio';
import { Toasts } from './components/Toasts';

export function App() {
  const state = useAppState();
  const modal = state.modal;
  const isStudio = state.route.name === 'studio';
  const project = activeProject(state);

  useEffect(() => {
    if (isStudio && project) {
      document.title = `${project.name || 'Untitled site'} — NEXUS Studio`;
    } else if (state.route.name === 'dashboard') {
      const labels: Record<string, string> = {
        projects: 'Projects',
        templates: 'Templates',
        guide: 'Guide',
      };
      document.title = `${labels[state.route.tab]} — NEXUS Web Studio`;
    } else {
      document.title = 'NEXUS Web Studio — Design, build, ship';
    }
  }, [isStudio, project, state.route]);

  return (
    <div className="app-root">
      {isStudio ? <Studio /> : <Dashboard />}
      {state.preview && <PreviewOverlay />}
      {modal?.type === 'export' && <ExportModal />}
      {modal?.type === 'share' && <ShareModal />}
      {modal?.type === 'shortcuts' && <ShortcutsModal />}
      {modal?.type === 'shared' && <SharedPreviewModal />}
      {modal?.type === 'confirm' && <ConfirmModal />}
      <Toasts />
    </div>
  );
}

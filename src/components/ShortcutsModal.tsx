import { closeModal } from '../lib/store';
import { Icon } from './Icon';
import { Modal } from './Modal';

const GROUPS: { title: string; items: { keys: string[]; label: string }[] }[] = [
  {
    title: 'Editing',
    items: [
      { keys: ['Ctrl/⌘', 'Z'], label: 'Undo the last change' },
      { keys: ['Ctrl/⌘', 'Shift', 'Z'], label: 'Redo a change (or Ctrl + Y)' },
      { keys: ['Ctrl/⌘', 'D'], label: 'Duplicate the selected block' },
      { keys: ['Delete'], label: 'Delete the selected block' },
      { keys: ['Esc'], label: 'Deselect block or close an open panel' },
      { keys: ['Ctrl/⌘', 'S'], label: 'Save to this browser right now' },
    ],
  },
  {
    title: 'Canvas & preview',
    items: [
      { keys: ['Click'], label: 'Select a block on the canvas' },
      { keys: ['Double-click'], label: 'Edit text directly on the canvas' },
      { keys: ['Ctrl/⌘', 'Enter'], label: 'Finish inline text editing' },
      { keys: ['Esc'], label: 'Cancel inline text editing' },
      { keys: ['Esc'], label: 'Close the full-screen preview' },
    ],
  },
  {
    title: 'Help',
    items: [{ keys: ['?'], label: 'Open this shortcuts sheet' }],
  },
];

export function ShortcutsModal() {
  return (
    <Modal
      title="Keyboard shortcuts"
      subtitle="Work faster in the studio. On Windows and Linux use Ctrl; on macOS use ⌘."
      onClose={closeModal}
      size="md"
      footer={
        <button type="button" className="btn btn-primary" onClick={closeModal}>
          Got it
        </button>
      }
    >
      <div className="shortcuts-grid">
        {GROUPS.map((group) => (
          <section key={group.title} className="shortcuts-group">
            <h3>
              <Icon name="bolt" size={15} /> {group.title}
            </h3>
            <ul>
              {group.items.map((item) => (
                <li key={item.label + item.keys.join('+')}>
                  <span>{item.label}</span>
                  <span className="kbd-row">
                    {item.keys.map((key) => (
                      <kbd key={key}>{key}</kbd>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="section-note">
        <Icon name="info" size={13} /> Shortcuts are paused while you are typing in a field so your text editing keys behave
        normally.
      </p>
    </Modal>
  );
}

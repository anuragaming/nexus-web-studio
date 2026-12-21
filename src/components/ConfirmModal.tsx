import { closeModal, useAppState } from '../lib/store';
import { Icon } from './Icon';
import { Modal } from './Modal';

export function ConfirmModal() {
  const { modal } = useAppState();
  if (!modal || modal.type !== 'confirm') return null;
  const danger = modal.tone === 'danger';
  return (
    <Modal
      title={modal.title}
      onClose={closeModal}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={closeModal}>
            {modal.cancelLabel ?? 'Cancel'}
          </button>
          <button
            type="button"
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={() => {
              const run = modal.onConfirm;
              closeModal();
              run();
            }}
          >
            {danger && <Icon name="trash" size={16} />}
            {modal.confirmLabel}
          </button>
        </>
      }
    >
      <div className="confirm-body">
        <span className={`confirm-icon ${danger ? 'is-danger' : ''}`} aria-hidden="true">
          <Icon name={danger ? 'alert-triangle' : 'info'} size={22} />
        </span>
        <p className="confirm-message">{modal.message}</p>
      </div>
    </Modal>
  );
}

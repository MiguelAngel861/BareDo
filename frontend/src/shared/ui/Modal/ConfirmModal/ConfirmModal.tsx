import { useRef } from 'preact/hooks';
import { Button } from '../../Button/index.ts';
import { BaseModal } from '../BaseModal/index.ts';
import './ConfirmModal.css';

export interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const confirmBtnRef = useRef<HTMLButtonElement>(null);

  const handleActionsKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (key === 'arrowright' || key === 'l') {
      e.preventDefault();
      confirmBtnRef.current?.focus();
    } else if (key === 'arrowleft' || key === 'h') {
      e.preventDefault();
      cancelBtnRef.current?.focus();
    }
  };

  return (
    <BaseModal
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      className="confirm-modal-overlay"
      containerClassName="confirm-modal-container"
    >
      <h3 class="confirm-modal-title">{title}</h3>
      <p class="confirm-modal-desc">{message}</p>
      <div class="confirm-modal-actions" role="group" onKeyDown={handleActionsKeyDown}>
        <Button
          ref={cancelBtnRef}
          type="button"
          variant="secondary"
          size="md"
          data-autofocus="true"
          onClick={onCancel}
        >
          {cancelLabel}
        </Button>
        <Button ref={confirmBtnRef} type="button" variant="danger" size="md" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </BaseModal>
  );
}

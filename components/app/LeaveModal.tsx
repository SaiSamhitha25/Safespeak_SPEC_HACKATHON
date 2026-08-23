import React from 'react';

interface LeaveModalProps {
  isOpen: boolean;
  onConfirmLeave: () => void;
  onCancel: () => void;
}

export function LeaveModal({ isOpen, onConfirmLeave, onCancel }: LeaveModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      id="report-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
    >
      <div className="modal">
        <h2 className="modal__title" id="modal-title">
          Leave Conversation
        </h2>
        <p className="modal__sub">
          If you feel uncomfortable or wish to leave this room, you can close the conversation anytime. Your identity remains private.
        </p>
        <div className="modal__actions">
          <button
            className="btn btn--danger"
            id="btn-leave"
            onClick={onConfirmLeave}
          >
            Leave Room
          </button>
          <button
            className="btn btn--ghost"
            id="btn-cancel-modal"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

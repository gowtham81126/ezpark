import React from 'react'
import { createPortal } from 'react-dom'

function CancelConfirmationModal({
  isOpen,
  onConfirm,
  onClose,
  userType,
  title = 'Cancel Booking?',
  message = 'Are you sure you want to cancel this booking? This action cannot be undone.',
  confirmLabel = 'Yes, Cancel Booking',
  cancelLabel = 'No, Keep Booking',
  tone = 'danger',
}) {
  if (!isOpen) return null

  const isDanger = tone === 'danger'

  return createPortal(
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex justify-center overflow-y-auto z-50 p-4 animate-fade-in">
      <div className="my-auto bg-white rounded-2xl border border-slate-200 p-6 max-w-sm w-full text-center shadow-2xl">
        <div className={`w-12 h-12 rounded-2xl border flex items-center justify-center mx-auto mb-4 ${
          isDanger ? 'bg-red-50 border-red-200/80 text-red-600' : 'bg-blue-50 border-blue-200/80 text-blue-600'
        }`}>
          {isDanger ? (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </div>

        <h3 className="text-lg font-bold text-slate-900 mb-2">
          {title}
        </h3>

        <p className="text-sm text-slate-600 mb-6 leading-relaxed">
          {message}
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full py-2.5 text-white rounded-xl font-semibold text-sm transition-colors shadow-sm focus:outline-none focus-visible:ring-2 ${
              isDanger
                ? 'bg-red-600 hover:bg-red-700 focus-visible:ring-red-500'
                : 'bg-blue-600 hover:bg-blue-700 focus-visible:ring-blue-500'
            }`}
          >
            {confirmLabel}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 bg-slate-100 text-slate-700 rounded-xl font-semibold text-sm hover:bg-slate-200 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default CancelConfirmationModal

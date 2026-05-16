export default function Alert({ type = 'error', message, onClose }) {
  if (!message) return null;
  const styles = {
    error: 'bg-red-50 text-red-800 border-red-200',
    success: 'bg-green-50 text-green-800 border-green-200',
    info: 'bg-blue-50 text-blue-800 border-blue-200',
  };
  return (
    <div className={`mb-4 flex items-center justify-between rounded-lg border px-4 py-3 ${styles[type]}`}>
      <p className="text-sm">{message}</p>
      {onClose && (
        <button type="button" onClick={onClose} className="ml-4 text-lg leading-none opacity-60 hover:opacity-100">
          ×
        </button>
      )}
    </div>
  );
}

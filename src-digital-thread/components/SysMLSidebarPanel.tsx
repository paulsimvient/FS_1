import { useState, useEffect } from 'react';
import { useDigitalTestbed } from '../contexts/DigitalTestbedContext';

interface SysMLSidebarPanelProps {
  feature: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function SysMLSidebarPanel({ feature, isOpen, onClose }: SysMLSidebarPanelProps) {
  const { state } = useDigitalTestbed();
  const projectId = state.currentProject?.id;
  const [jsonValue, setJsonValue] = useState('{}');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!projectId || !feature || !isOpen) return;
    setLoading(true);
    fetch(`/api/sysml/${projectId}/${feature}`)
      .then(res => {
        if (!res.ok) throw new Error('Not found');
        return res.json();
      })
      .then(data => {
        setJsonValue(JSON.stringify(data.content, null, 2));
        setLoading(false);
      })
      .catch(() => {
        setJsonValue('{}');
        setLoading(false);
      });
  }, [projectId, feature, isOpen]);

  const handleSave = async () => {
    if (!projectId || !feature) return;
    setLoading(true);
    setError(null);
    setSuccess(false);
    try {
      const content = JSON.parse(jsonValue);
      const res = await fetch(`/api/sysml/${projectId}/${feature}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content })
      });
      if (!res.ok) throw new Error('Save failed');
      setSuccess(true);
    } catch (e) {
      setError('Invalid JSON or save failed');
    } finally {
      setLoading(false);
      setTimeout(() => setSuccess(false), 2000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-0 top-0 h-full w-96 bg-white shadow-lg z-50 flex flex-col border-l border-gray-200">
      <div className="flex items-center justify-between p-4 border-b">
        <h2 className="text-lg font-bold">SYSML Document ({feature})</h2>
        <button onClick={onClose} className="text-gray-500 hover:text-gray-800">✕</button>
      </div>
      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : (
          <textarea
            className="w-full h-96 border rounded p-2 font-mono text-sm"
            value={jsonValue}
            onChange={e => setJsonValue(e.target.value)}
            spellCheck={false}
          />
        )}
        {error && <div className="text-red-500 mt-2">{error}</div>}
        {success && <div className="text-green-600 mt-2">Saved!</div>}
      </div>
      <div className="p-4 border-t flex justify-end">
        <button
          onClick={handleSave}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          disabled={loading}
        >
          Save
        </button>
      </div>
    </div>
  );
} 
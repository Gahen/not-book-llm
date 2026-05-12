"use client";

import { useState, useEffect } from 'react';
import { Remarkable } from 'remarkable';

const md = new Remarkable({ html: false, typographer: true });

interface File {
  id: number;
  filename: string;
  original_name: string;
  mime_type: string;
  size: number;
  extracted_text: string | null;
  uploaded_at: string;
}

export default function Home() {
  const [files, setFiles] = useState<File[]>([]);
  const [message, setMessage] = useState('');
  const [response, setResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    fetchFiles();
  }, []);

  const fetchFiles = async () => {
    const res = await fetch('/api/files');
    const data = await res.json();
    if (data.files) setFiles(data.files);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    await fetch('/api/files', { method: 'POST', body: formData });
    await fetchFiles();
    setIsUploading(false);
    e.target.value = '';
  };

  const handleDelete = async (filename: string) => {
    await fetch(`/api/files?filename=${encodeURIComponent(filename)}`, { method: 'DELETE' });
    await fetchFiles();
  };

  const handleSubmit = async () => {
    if (!message.trim() || isLoading) return;

    setIsLoading(true);
    setResponse('');

    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message }),
    });

    const data = await res.json();
    setResponse(data.content || 'No response');
    setIsLoading(false);

    if (data.isPdf) {
      const pdfRes = await fetch('/api/pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: data.content }),
      });
      const blob = await pdfRes.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'response.pdf';
      a.click();
    }
  };

  const renderMarkdown = (text: string) => {
    const html = md.render(text);
    return <div dangerouslySetInnerHTML={{ __html: html }} />;
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6 text-gray-900">Document Assistant</h1>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4">Uploaded Files</h2>
          <div className="flex items-center gap-4 mb-4">
            <label className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer">
              Upload File
              <input
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleUpload}
                className="hidden"
                disabled={isUploading}
              />
            </label>
            {isUploading && <span className="text-sm text-gray-500">Processing...</span>}
          </div>
          <ul className="space-y-2">
            {files.map((f) => (
              <li
                key={f.id}
                className="flex justify-between items-center p-2 bg-gray-50 rounded"
              >
                <span className="text-sm">{f.original_name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-gray-500">
                    {(f.size / 1024).toFixed(1)} KB
                  </span>
                  <button
                    onClick={() => handleDelete(f.filename)}
                    className="text-xs text-red-500 hover:text-red-700"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
            {files.length === 0 && (
              <li className="text-sm text-gray-400 italic">No files uploaded</li>
            )}
          </ul>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <textarea
            className="w-full h-32 p-3 border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Ask a question about your documents..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit();
              }
            }}
          />
          <div className="flex justify-between items-center mt-4">
            <span className="text-sm text-gray-500">
              Press Enter to send, Shift+Enter for new line
            </span>
            <button
              onClick={handleSubmit}
              disabled={isLoading || !message.trim()}
              className="px-6 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
            >
              {isLoading ? 'Thinking...' : 'Send'}
            </button>
          </div>
        </div>

        {response && (
          <div className="bg-white rounded-lg shadow p-6 mt-6">
            <h2 className="text-lg font-semibold mb-4">Response</h2>
            <div className="prose max-w-none">{renderMarkdown(response)}</div>
          </div>
        )}
      </div>
    </div>
  );
}

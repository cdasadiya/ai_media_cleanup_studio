import { useState, useEffect } from 'react';
import { db } from '../db';
import { User, ApiConfig } from '../types';
import { 
  Key, Plus, Trash2, Copy, Check, Play, 
  Terminal, ShieldCheck, CornerDownRight, BookOpen 
} from 'lucide-react';

interface ApiDocsProps {
  user: User;
}

interface Endpoint {
  method: 'GET' | 'POST' | 'DELETE';
  path: string;
  desc: string;
  headers: Record<string, string>;
  body?: string;
  response: string;
}

export default function ApiDocs({ user }: ApiDocsProps) {
  const [keys, setKeys] = useState<ApiConfig[]>([]);
  const [newKeyName, setNewKeyName] = useState('');
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null);
  const [activeEndpointIdx, setActiveEndpointIdx] = useState<number | null>(0);
  const [testResult, setTestResult] = useState<string | null>(null);
  const [testingEndpointIdx, setTestingEndpointIdx] = useState<number | null>(null);

  const loadKeys = () => {
    setKeys(db.getApiKeys(user.id));
  };

  useEffect(() => {
    loadKeys();
  }, [user.id]);

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyName) return;
    db.createApiKey(user.id, newKeyName);
    setNewKeyName('');
    loadKeys();
  };

  const handleRevokeKey = (keyId: string) => {
    if (window.confirm('Are you sure you want to revoke this API key? Applications using it will lose access immediately.')) {
      db.revokeApiKey(keyId);
      loadKeys();
    }
  };

  const handleCopyKey = (keyText: string, keyId: string) => {
    navigator.clipboard.writeText(keyText);
    setCopiedKeyId(keyId);
    setTimeout(() => {
      setCopiedKeyId(null);
    }, 2000);
  };

  const apiEndpoints: Endpoint[] = [
    {
      method: 'POST',
      path: '/api/v1/auth/token',
      desc: 'Retrieve a bearer JWT session token using client keys.',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': 'your_amcs_live_key_here'
      },
      body: JSON.stringify({ email: user.email }, null, 2),
      response: JSON.stringify({
        status: 'success',
        token_type: 'Bearer',
        access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
        expires_in: 3600
      }, null, 2)
    },
    {
      method: 'POST',
      path: '/api/v1/media/upload',
      desc: 'Get a signed storage URL for uploading raw images or videos.',
      headers: {
        'Authorization': 'Bearer <access_token>',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ fileName: 'branding_overlay.png', fileSize: 1048576, fileType: 'image/png' }, null, 2),
      response: JSON.stringify({
        status: 'success',
        upload_url: 'https://aimc.supabase.co/storage/v1/object/sign/raw-uploads/user_123/branding_overlay.png?token=...',
        signed_expiry: '2026-07-03T18:00:00Z',
        job_id: 'job_raw_99a8b8'
      }, null, 2)
    },
    {
      method: 'POST',
      path: '/api/v1/cleanup/process',
      desc: 'Trigger the AI cleaning process on an uploaded asset with parameters.',
      headers: {
        'Authorization': 'Bearer <access_token>',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        job_id: 'job_raw_99a8b8',
        engine: 'lama',
        mask_regions: [{ x: 10, y: 15, width: 200, height: 80 }],
        conserve_metadata: true
      }, null, 2),
      response: JSON.stringify({
        status: 'processing',
        job_id: 'job_raw_99a8b8',
        engine_allocated: 'edge-worker-eu-west-1',
        estimated_seconds: 12
      }, null, 2)
    },
    {
      method: 'GET',
      path: '/api/v1/cleanup/status',
      desc: 'Check the real-time processing status and download linkages.',
      headers: {
        'Authorization': 'Bearer <access_token>'
      },
      response: JSON.stringify({
        job_id: 'job_raw_99a8b8',
        status: 'completed',
        progress: 100,
        cleaned_file_url: 'https://cdn.aimedia.io/processed/user_123/cleaned_branding_overlay.png?sig=...',
        watermark_count_removed: 1,
        processed_metadata: {
          width: 1920,
          height: 1080,
          original_format: 'PNG'
        }
      }, null, 2)
    }
  ];

  const handleTestEndpoint = (idx: number, endpoint: Endpoint) => {
    setTestingEndpointIdx(idx);
    setTestResult(null);
    
    // Simulate API HTTP call
    setTimeout(() => {
      setTestResult(endpoint.response);
      setTestingEndpointIdx(null);
    }, 900);
  };

  return (
    <div className="flex-1 flex flex-col xl:flex-row gap-6">
      {/* Left Column: API Key Generation */}
      <div className="w-full xl:w-80 shrink-0 flex flex-col gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-dark-800 flex flex-col">
          <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5" />
            <span>Developer API Keys</span>
          </span>

          <form onSubmit={handleCreateKey} className="flex gap-2 mb-4">
            <input
              type="text"
              placeholder="Key label, e.g. Production Node"
              value={newKeyName}
              onChange={(e) => setNewKeyName(e.target.value)}
              className="flex-1 bg-dark-900 border border-dark-700 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
            />
            <button
              type="submit"
              className="bg-brand-500 hover:bg-brand-600 text-white p-2 rounded-lg transition-all"
              title="Generate new token key"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>

          {/* List existing keys */}
          <div className="space-y-2 overflow-y-auto max-h-[220px]">
            {keys.map((k) => {
              const isCopied = copiedKeyId === k.id;
              return (
                <div 
                  key={k.id}
                  className="p-2.5 rounded-lg bg-dark-900/40 border border-dark-800 flex items-center justify-between text-xs transition-all hover:border-dark-700"
                >
                  <div className="overflow-hidden pr-2">
                    <span className="block font-bold text-slate-200 truncate">{k.name}</span>
                    <span className="block text-[10px] text-slate-500 font-mono select-none truncate">
                      {k.key.substring(0, 14)}••••••••••
                    </span>
                  </div>
                  
                  <div className="flex space-x-1.5 shrink-0">
                    <button
                      onClick={() => handleCopyKey(k.key, k.id)}
                      className="text-slate-500 hover:text-slate-200 p-1 rounded-lg hover:bg-dark-800 transition-all"
                      title="Copy Key to Clipboard"
                    >
                      {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleRevokeKey(k.id)}
                      className="text-slate-500 hover:text-red-400 p-1 rounded-lg hover:bg-dark-800 transition-all"
                      title="Revoke API Key"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {keys.length === 0 && (
              <span className="block text-[10px] text-slate-500 text-center py-4">
                No active API keys found. Write a label and click generate.
              </span>
            )}
          </div>

          <hr className="border-dark-800 my-4" />

          {/* Docs metadata */}
          <div className="bg-dark-950/60 rounded-xl p-3 border border-dark-800 text-[10px] text-slate-500 leading-normal space-y-2">
            <div className="flex items-start gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-brand-500 shrink-0 mt-0.5" />
              <span>Keys utilize secure SHA-256 signatures to authorize endpoint requests. Keep them confidential.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Interactive Swagger Endpoint layout */}
      <div className="flex-1 glass-panel rounded-2xl p-5 border border-dark-800/80 shadow-xl flex flex-col min-h-[500px]">
        <div className="flex items-center space-x-2 border-b border-dark-800 pb-3 mb-4">
          <BookOpen className="w-4.5 h-4.5 text-brand-400" />
          <h3 className="text-xs font-bold text-slate-200">Interactive OpenAPI Specification (v1.0.0)</h3>
        </div>

        <div className="flex-1 flex flex-col lg:flex-row gap-5 overflow-hidden">
          {/* Endpoint select list */}
          <div className="w-full lg:w-72 shrink-0 flex flex-col gap-2 overflow-y-auto pr-1">
            {apiEndpoints.map((ep, idx) => {
              const isActive = activeEndpointIdx === idx;
              return (
                <div
                  key={idx}
                  onClick={() => {
                    setActiveEndpointIdx(idx);
                    setTestResult(null);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                    isActive 
                      ? 'bg-brand-500/5 border-brand-500/30' 
                      : 'bg-dark-900/40 border-dark-800 hover:border-dark-700'
                  }`}
                >
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded text-white shrink-0 ${
                    ep.method === 'POST' ? 'bg-indigo-600' : ep.method === 'DELETE' ? 'bg-red-600' : 'bg-emerald-600'
                  }`}>
                    {ep.method}
                  </span>
                  
                  <div className="overflow-hidden">
                    <span className="block text-[11px] font-mono text-slate-200 font-bold truncate">{ep.path}</span>
                    <span className="block text-[10px] text-slate-500 truncate mt-0.5">{ep.desc}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Endpoint test panel */}
          {activeEndpointIdx !== null && (
            <div className="flex-1 bg-dark-950/40 rounded-xl p-4 border border-dark-800/80 flex flex-col justify-between overflow-y-auto max-h-[400px] lg:max-h-none">
              <div className="space-y-4">
                {/* Heading */}
                <div className="flex items-center space-x-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded text-white ${
                    apiEndpoints[activeEndpointIdx].method === 'POST' ? 'bg-indigo-600' : 'bg-emerald-600'
                  }`}>
                    {apiEndpoints[activeEndpointIdx].method}
                  </span>
                  <span className="font-mono text-xs font-bold text-slate-200">{apiEndpoints[activeEndpointIdx].path}</span>
                </div>

                <p className="text-slate-400 text-xs leading-relaxed">
                  {apiEndpoints[activeEndpointIdx].desc}
                </p>

                {/* Headers */}
                <div>
                  <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                    <CornerDownRight className="w-3.5 h-3.5" /> Request Headers
                  </span>
                  <div className="bg-dark-900 border border-dark-800 p-2.5 rounded-lg text-[10px] font-mono text-slate-400 space-y-1">
                    {Object.entries(apiEndpoints[activeEndpointIdx].headers).map(([k, v]) => (
                      <div key={k}><span className="text-slate-500">{k}:</span> {v}</div>
                    ))}
                  </div>
                </div>

                {/* Request Payload */}
                {apiEndpoints[activeEndpointIdx].body && (
                  <div>
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                      <CornerDownRight className="w-3.5 h-3.5" /> Request Body (JSON)
                    </span>
                    <pre className="bg-dark-900 border border-dark-800 p-3 rounded-lg text-[10px] font-mono text-brand-300 overflow-x-auto">
                      {apiEndpoints[activeEndpointIdx].body}
                    </pre>
                  </div>
                )}

                {/* Simulated test block */}
                {testResult ? (
                  <div>
                    <span className="block text-[10px] font-bold text-emerald-400 uppercase tracking-wide mb-1.5 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 shrink-0" /> Response Payload (HTTP 200 OK)
                    </span>
                    <pre className="bg-dark-900 border border-dark-800 p-3 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto shadow-inner">
                      {testResult}
                    </pre>
                  </div>
                ) : (
                  <div>
                    <span className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                      <CornerDownRight className="w-3.5 h-3.5" /> Expected Response Schema
                    </span>
                    <pre className="bg-dark-900 border border-dark-800 p-3 rounded-lg text-[10px] font-mono text-slate-500 overflow-x-auto">
                      {apiEndpoints[activeEndpointIdx].response}
                    </pre>
                  </div>
                )}
              </div>

              {/* Action Tester button */}
              <div className="pt-4 border-t border-dark-800/60 mt-4 flex justify-end shrink-0">
                <button
                  onClick={() => handleTestEndpoint(activeEndpointIdx, apiEndpoints[activeEndpointIdx])}
                  disabled={testingEndpointIdx !== null}
                  className="bg-brand-500 hover:bg-brand-600 disabled:bg-brand-500/50 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md shadow-brand-500/15 flex items-center gap-1.5"
                >
                  {testingEndpointIdx !== null ? (
                    <>
                      <Terminal className="w-3.5 h-3.5 animate-spin" />
                      <span>Sending payload request...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Execute Sandbox Request</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

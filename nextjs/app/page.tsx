'use client';

import { useMemo, useState } from 'react';

type Result = {
  name: string;
  status: 'idle' | 'uploading' | 'processing' | 'done' | 'error';
  output?: string;
  error?: string;
};

export default function HomePage() {
  const [files, setFiles] = useState<File[]>([]);
  const [results, setResults] = useState<Result[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const apiUrl = process.env.NEXT_PUBLIC_RMBG_API_URL ?? '';
  const apiKey = process.env.NEXT_PUBLIC_RMBG_API_KEY ?? '';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://rmbg.pro';

  const canSubmit = files.length > 0 && apiUrl && apiKey && !isProcessing;

  const configHint = useMemo(() => {
    if (!apiUrl || !apiKey) {
      return 'Set NEXT_PUBLIC_RMBG_API_URL and NEXT_PUBLIC_RMBG_API_KEY in .env.local to enable processing.';
    }
    return 'Ready to process images.';
  }, [apiUrl, apiKey]);

  const onFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.target.files ?? []);
    setFiles(selected);
    setResults(
      selected.map((file) => ({
        name: file.name,
        status: 'idle',
      }))
    );
  };

  const handleProcess = async () => {
    if (!canSubmit) return;

    setIsProcessing(true);
    const endpoint = `${apiUrl}/v1.0.1/remove_background?site_url=${encodeURIComponent(siteUrl)}`;

    const processFile = async (file: File, index: number) => {
      setResults((prev) => {
        const next = [...prev];
        next[index] = { ...next[index], status: 'uploading' };
        return next;
      });

      const formData = new FormData();
      formData.append('image', file);
      formData.append('return_type', 'base64');

      try {
        setResults((prev) => {
          const next = [...prev];
          next[index] = { ...next[index], status: 'processing' };
          return next;
        });

        const response = await fetch(endpoint, {
          method: 'POST',
          headers: {
            'X-API-KEY': apiKey,
          },
          body: formData,
        });

        if (!response.ok) {
          const errorText = await response.text();
          throw new Error(errorText || 'Request failed');
        }

        const data = await response.json();
        const output = `data:image/png;base64,${data.image_base64}`;

        setResults((prev) => {
          const next = [...prev];
          next[index] = { ...next[index], status: 'done', output };
          return next;
        });
      } catch (error) {
        setResults((prev) => {
          const next = [...prev];
          next[index] = {
            ...next[index],
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error',
          };
          return next;
        });
      }
    };

    for (let i = 0; i < files.length; i += 1) {
      await processFile(files[i], i);
    }

    setIsProcessing(false);
  };

  const requestExample = `const formData = new FormData();
formData.append('image', file);
formData.append('return_type', 'base64');

const response = await fetch(\"${apiUrl || 'https://api.rmbg.pro'}/v1.0.1/remove_background?site_url=${siteUrl}\", {
  method: 'POST',
  headers: { 'X-API-KEY': 'YOUR_API_KEY' },
  body: formData,
});

const data = await response.json();
const output = 'data:image/png;base64,' + data.image_base64;`;

  return (
    <>
      <div className="header">
        <h1>RMBG.PRO API Example</h1>
        <p>Remove image backgrounds with a simple Next.js (TypeScript) page.</p>
      </div>

      <div className="card">
        <h2 className="section-title">1. Configure your API key</h2>
        <p className="status">{configHint}</p>
        <div className="actions">
          <a className="button secondary" href="https://rmbg.pro/profile" target="_blank" rel="noreferrer">
            Get API KEY
          </a>
          <a className="button outline" href="https://rmbg.pro/pricing#plans" target="_blank" rel="noreferrer">
            View RMBG Plans
          </a>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">2. Upload images</h2>
        <div className="dropzone">
          <input type="file" accept="image/*" multiple onChange={onFileChange} />
          <p className="status">Choose one or more images to process.</p>
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">3. Remove background</h2>
        <button className="button" onClick={handleProcess} disabled={!canSubmit}>
          {isProcessing ? 'Processing...' : 'Remove Background'}
        </button>
        <p className="status">
          API endpoint: <span className="code">{`${apiUrl || 'NEXT_PUBLIC_RMBG_API_URL'}/v1.0.1/remove_background`}</span>
        </p>
      </div>

      <div className="card">
        <h2 className="section-title">Results</h2>
        {results.length === 0 && <p className="status">No images processed yet.</p>}
        <div className="preview">
          {results.map((result) => (
            <div key={result.name}>
              <p className="status">
                {result.name} · {result.status}
                {result.error ? ` · ${result.error}` : ''}
              </p>
              {result.output && <img src={result.output} alt={result.name} />}
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="section-title">Request example</h2>
        <pre className="code">{requestExample}</pre>
      </div>
    </>
  );
}

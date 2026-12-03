import React, { useState, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import {
  FileText,
  ImagePlus,
  Download,
  Trash2,
  ArrowUp,
  ArrowDown,
  Upload,
  ExternalLink,
} from 'lucide-react';

interface QueuedImage {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
}

export const PDFTools: React.FC = () => {
  const [tab, setTab] = useState<'img2pdf' | 'viewer'>('img2pdf');

  // Image to PDF state
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<'a4' | 'letter'>('a4');
  const [orientation, setOrientation] = useState<'portrait' | 'landscape'>('portrait');
  const [marginMm, setMarginMm] = useState<number>(10);
  const [generating, setGenerating] = useState(false);
  const [generatedPdfUrl, setGeneratedPdfUrl] = useState<string | null>(null);
  const [generatedSizeKb, setGeneratedSizeKb] = useState<number>(0);
  const [pdfError, setPdfError] = useState<string | null>(null);

  // PDF Viewer state
  const [viewerPdfUrl, setViewerPdfUrl] = useState<string | null>(null);
  const [viewerFileName, setViewerFileName] = useState<string>('');
  const [viewerFileSizeKb, setViewerFileSizeKb] = useState<number>(0);

  useEffect(() => {
    return () => {
      if (generatedPdfUrl) URL.revokeObjectURL(generatedPdfUrl);
    };
  }, [generatedPdfUrl]);

  useEffect(() => {
    return () => {
      if (viewerPdfUrl) URL.revokeObjectURL(viewerPdfUrl);
    };
  }, [viewerPdfUrl]);

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setPdfError(null);

    const loaded: QueuedImage[] = [];
    for (const file of files) {
      try {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read image'));
          reader.readAsDataURL(file);
        });
        const dims = await new Promise<{ width: number; height: number }>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve({ width: img.width, height: img.height });
          img.onerror = () => reject(new Error('Invalid image'));
          img.src = dataUrl;
        });
        loaded.push({
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          name: file.name,
          dataUrl,
          width: dims.width,
          height: dims.height,
        });
      } catch {
        setPdfError(`Could not load "${file.name}". Supported formats: PNG, JPG, WebP.`);
      }
    }

    setImages((prev) => [...prev, ...loaded]);
    e.target.value = '';
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    setImages((prev) => {
      const nextIdx = idx + dir;
      if (nextIdx < 0 || nextIdx >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[nextIdx]] = [copy[nextIdx], copy[idx]];
      return copy;
    });
  };

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const buildPDF = async () => {
    if (!images.length) return;
    setGenerating(true);
    setPdfError(null);

    try {
      const doc = new jsPDF({
        orientation,
        unit: 'mm',
        format: pageSize,
      });

      for (let i = 0; i < images.length; i++) {
        if (i > 0) doc.addPage(pageSize, orientation);
        const pageW = doc.internal.pageSize.getWidth();
        const pageH = doc.internal.pageSize.getHeight();
        const availW = Math.max(10, pageW - marginMm * 2);
        const availH = Math.max(10, pageH - marginMm * 2);

        const img = images[i];
        const ratio = Math.min(availW / img.width, availH / img.height);
        const drawW = img.width * ratio;
        const drawH = img.height * ratio;
        const x = (pageW - drawW) / 2;
        const y = (pageH - drawH) / 2;

        // Convert to JPEG/PNG canvas data URL to ensure jsPDF compatibility (handles WebP too)
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        const loadedImg = await new Promise<HTMLImageElement>((res, rej) => {
          const el = new Image();
          el.onload = () => res(el);
          el.onerror = rej;
          el.src = img.dataUrl;
        });
        ctx?.drawImage(loadedImg, 0, 0);
        const normalizedJpeg = canvas.toDataURL('image/jpeg', 0.92);

        doc.addImage(normalizedJpeg, 'JPEG', x, y, drawW, drawH);
      }

      const blob = doc.output('blob');
      if (generatedPdfUrl) URL.revokeObjectURL(generatedPdfUrl);
      const url = URL.createObjectURL(blob);
      setGeneratedPdfUrl(url);
      setGeneratedSizeKb(Math.max(1, Math.round(blob.size / 1024)));
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : 'PDF generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const downloadGeneratedPDF = () => {
    if (!generatedPdfUrl) return;
    const a = document.createElement('a');
    a.href = generatedPdfUrl;
    a.download = `all-tools-${Date.now()}.pdf`;
    a.click();
  };

  const handlePdfUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (viewerPdfUrl) URL.revokeObjectURL(viewerPdfUrl);
    const url = URL.createObjectURL(file);
    setViewerPdfUrl(url);
    setViewerFileName(file.name);
    setViewerFileSizeKb(Math.max(1, Math.round(file.size / 1024)));
    e.target.value = '';
  };

  return (
    <div className="space-y-5 animate-panel-enter max-w-5xl mx-auto">
      <div className="inline-flex p-1 rounded-xl bg-slate-200/70 dark:bg-slate-800/80">
        <button
          type="button"
          onClick={() => setTab('img2pdf')}
          className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            tab === 'img2pdf'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          Image to PDF
        </button>
        <button
          type="button"
          onClick={() => setTab('viewer')}
          className={`min-h-[40px] px-4 py-1.5 rounded-lg text-sm font-medium transition-all cursor-pointer ${
            tab === 'viewer'
              ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
              : 'text-slate-600 dark:text-slate-400'
          }`}
        >
          PDF Viewer
        </button>
      </div>

      {tab === 'img2pdf' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Selected Images ({images.length})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Processed 100% locally on your device
                </p>
              </div>
              <label className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
                <ImagePlus className="w-4 h-4" />
                <span>Add Images</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImagePick}
                  className="sr-only"
                />
              </label>
            </div>

            {pdfError && (
              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 p-3 text-xs text-rose-700 dark:text-rose-300">
                {pdfError}
              </div>
            )}

            {images.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                Add one or more PNG, JPG, or WebP photos to combine into a PDF document.
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[400px] overflow-y-auto pr-1">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800"
                  >
                    <img
                      src={img.dataUrl}
                      alt={img.name}
                      className="w-14 h-14 rounded-xl object-cover shrink-0 bg-white"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                        {img.name}
                      </p>
                      <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                        Page {idx + 1} · {img.width}×{img.height}
                      </p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveImage(idx, -1)}
                        disabled={idx === 0}
                        aria-label="Move up"
                        className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveImage(idx, 1)}
                        disabled={idx === images.length - 1}
                        aria-label="Move down"
                        className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 disabled:opacity-30 flex items-center justify-center cursor-pointer"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(img.id)}
                        aria-label="Remove image"
                        className="min-h-[40px] min-w-[40px] rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                PDF Layout Options
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Paper Size
                  </span>
                  <select
                    value={pageSize}
                    onChange={(e) => setPageSize(e.target.value as 'a4' | 'letter')}
                    className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="a4">A4 (210×297 mm)</option>
                    <option value="letter">US Letter</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Orientation
                  </span>
                  <select
                    value={orientation}
                    onChange={(e) => setOrientation(e.target.value as 'portrait' | 'landscape')}
                    className="mt-1 w-full min-h-[44px] px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
                  >
                    <option value="portrait">Portrait</option>
                    <option value="landscape">Landscape</option>
                  </select>
                </label>
              </div>
              <label className="block">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Page Margin ({marginMm} mm)
                </span>
                <input
                  type="range"
                  min={0}
                  max={25}
                  step={5}
                  value={marginMm}
                  onChange={(e) => setMarginMm(Number(e.target.value))}
                  className="mt-2 w-full accent-teal-600"
                />
              </label>
            </div>

            <div className="space-y-3 pt-2">
              <button
                type="button"
                disabled={!images.length || generating}
                onClick={buildPDF}
                className="w-full min-h-[48px] rounded-xl bg-slate-900 dark:bg-teal-500 text-white dark:text-slate-950 text-sm font-semibold hover:opacity-95 disabled:opacity-40 transition-opacity cursor-pointer"
              >
                {generating ? 'Generating PDF...' : `Generate PDF (${images.length} ${images.length === 1 ? 'page' : 'pages'})`}
              </button>

              {generatedPdfUrl && (
                <div className="rounded-2xl bg-teal-50/70 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 p-4 space-y-3">
                  <div className="flex items-center justify-between text-xs text-teal-800 dark:text-teal-200">
                    <span className="font-semibold">PDF Ready</span>
                    <span className="font-mono">{generatedSizeKb} KB</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={downloadGeneratedPDF}
                      className="flex-1 min-h-[44px] rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setViewerPdfUrl(generatedPdfUrl);
                        setViewerFileName('Generated Document.pdf');
                        setViewerFileSizeKb(generatedSizeKb);
                        setTab('viewer');
                      }}
                      className="min-h-[44px] px-3 rounded-xl border border-teal-300 dark:border-teal-700 text-teal-800 dark:text-teal-200 text-sm font-medium cursor-pointer"
                    >
                      Preview
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {viewerFileName || 'Local PDF Viewer'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {viewerFileName ? `${viewerFileSizeKb} KB · Local file preview` : 'Select a PDF from your device storage'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {viewerPdfUrl && (
                <a
                  href={viewerPdfUrl}
                  download={viewerFileName || 'document.pdf'}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 inline-flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open / Save</span>
                </a>
              )}
              <label className="min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer">
                <Upload className="w-4 h-4" />
                <span>Choose PDF</span>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handlePdfUpload}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {viewerPdfUrl ? (
            <div className="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 h-[540px]">
              <iframe
                src={viewerPdfUrl}
                title={viewerFileName || 'PDF Document'}
                className="w-full h-full"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-12 text-center">
              <FileText className="w-10 h-10 mx-auto text-slate-400 opacity-60 mb-3" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                Open any PDF document locally without uploading it anywhere.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

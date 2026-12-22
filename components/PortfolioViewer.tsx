import React, { useEffect, useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// Configure PDF worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
).toString();

const PDF_URL = 'https://znzzn7sflh66ipma.public.blob.vercel-storage.com/portfolio_Med.pdf';
const narrowScreen = '(max-width: 767px)';

const PortfolioViewer: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(() => matchMedia(narrowScreen).matches);

  useEffect(() => {
    const query = matchMedia(narrowScreen);
    const onChange = () => setIsMobile(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const failed = (
    <p className="viewer-note">
      The PDF could not be opened here. <a href={PDF_URL} target="_blank" rel="noopener noreferrer">Download it instead</a>
    </p>
  );

  return (
    <div className="viewer">
      <header>
        <button type="button" onClick={onBack}>Back</button>
        <h1 className="cond">ME in my school</h1>
        {isMobile ? (
          <div className="viewer-zoom">
            <button type="button" aria-label="Zoom out" disabled={scale <= 0.5} onClick={() => setScale(s => Math.max(0.5, s - 0.1))}>−</button>
            <span>{Math.round(scale * 100)}%</span>
            <button type="button" aria-label="Zoom in" onClick={() => setScale(s => s + 0.1)}>+</button>
          </div>
        ) : (
          <a href={PDF_URL} target="_blank" rel="noopener noreferrer">Open PDF</a>
        )}
      </header>

      {/* Phone browsers do not show PDFs inside a page, so they get one rendered page at a time. */}
      {isMobile ? (
        <>
          <div className="viewer-page">
            <Document
              file={PDF_URL}
              onLoadSuccess={({ numPages }) => { setNumPages(numPages); setPageNumber(1); }}
              loading={<p className="viewer-note">Loading PDF…</p>}
              error={failed}
            >
              <Page pageNumber={pageNumber} width={window.innerWidth - 32} scale={scale} renderTextLayer={false} renderAnnotationLayer={false} />
            </Document>
          </div>
          <footer>
            <button type="button" disabled={pageNumber <= 1} onClick={() => setPageNumber(n => n - 1)}>Previous</button>
            <span>Page {pageNumber} of {numPages || '…'}</span>
            <button type="button" disabled={pageNumber >= numPages} onClick={() => setPageNumber(n => n + 1)}>Next</button>
          </footer>
        </>
      ) : (
        <iframe src={PDF_URL} title="ME in my school (PDF)" />
      )}
    </div>
  );
};

export default PortfolioViewer;

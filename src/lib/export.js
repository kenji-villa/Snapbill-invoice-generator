import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Captures the invoice at its real A4 size (794px wide) and writes it into an A4 PDF.
// Taller invoices continue onto extra pages.
export async function exportPdf(element, filename) {
  const canvas = await html2canvas(element, {
    scale: 2,
    backgroundColor: '#ffffff',
    useCORS: true,
    onclone: (doc) => {
      // The on-screen preview is scaled to fit; capture it unscaled.
      const el = doc.querySelector('[data-capture]');
      if (el) el.style.transform = 'none';
    },
  });
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const imgH = (canvas.height * pageW) / canvas.width;
  const img = canvas.toDataURL('image/png');
  const pages = Math.max(1, Math.ceil(imgH / pageH - 0.01));
  for (let i = 0; i < pages; i++) {
    if (i > 0) pdf.addPage();
    pdf.addImage(img, 'PNG', 0, -i * pageH, pageW, imgH);
  }
  pdf.save(`${filename}.pdf`);
}

export const printInvoice = () => window.print();

// Reads a logo and shrinks it to at most 400px wide so it stays small in localStorage.
export function readLogo(file, maxW = 400) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if (!img.width || !img.height) return readImageAsDataUrl(file).then(resolve, reject);
      const scale = Math.min(1, maxW / img.width);
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('That file could not be read as an image.'));
    };
    img.src = url;
  });
}

export const readImageAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });
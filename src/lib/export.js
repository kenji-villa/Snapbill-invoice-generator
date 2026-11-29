import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

// Renders the on-screen invoice (an A4-proportioned element) into a single-page A4 PDF.
export async function exportPdf(element, filename) {
  const canvas = await html2canvas(element, { scale: 2, backgroundColor: null, useCORS: true });
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  const w = pdf.internal.pageSize.getWidth();
  const h = (canvas.height * w) / canvas.width;
  pdf.addImage(canvas.toDataURL('image/png'), 'PNG', 0, 0, w, Math.min(h, 297));
  pdf.save(`${filename}.pdf`);
}

export const printInvoice = () => window.print();

export const readImageAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });

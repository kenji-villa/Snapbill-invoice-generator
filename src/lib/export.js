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

export const readImageAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(file);
  });

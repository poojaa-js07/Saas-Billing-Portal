const PDFDocument = require('pdfkit');

/**
 * Generates a professional invoice PDF and returns it as a Buffer.
 * @param {Object} params
 * @param {Object} params.company - { name, address, phone, email, gstNumber, logoUrl }
 * @param {Object} params.customer - { name, email, phone, billingAddress, gstNumber }
 * @param {Object} params.invoice - { invoiceNumber, createdAt, dueDate, items, subtotal, discountTotal, gstTotal, grandTotal, amountPaid, status, termsAndConditions }
 */
const generateInvoicePDF = ({ company, customer, invoice }) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      const primary = '#4338CA';
      const gray = '#6B7280';

      // Header
      doc.fillColor(primary).fontSize(22).font('Helvetica-Bold').text(company.name || 'Company', 50, 50);
      doc.fillColor(gray).fontSize(9).font('Helvetica');
      doc.text(company.address || '', 50, 78);
      doc.text(`${company.email || ''}  ${company.phone || ''}`, 50, 92);
      if (company.gstNumber) doc.text(`GSTIN: ${company.gstNumber}`, 50, 106);

      doc.fillColor(primary).fontSize(26).font('Helvetica-Bold').text('INVOICE', 350, 50, { align: 'right' });
      doc.fillColor(gray).fontSize(10).font('Helvetica');
      doc.text(`Invoice #: ${invoice.invoiceNumber}`, 350, 82, { align: 'right' });
      doc.text(`Date: ${new Date(invoice.createdAt || Date.now()).toLocaleDateString()}`, 350, 96, { align: 'right' });
      if (invoice.dueDate) {
        doc.text(`Due: ${new Date(invoice.dueDate).toLocaleDateString()}`, 350, 110, { align: 'right' });
      }

      doc.moveTo(50, 130).lineTo(545, 130).strokeColor('#E5E7EB').stroke();

      // Bill To
      doc.fillColor('#111827').fontSize(11).font('Helvetica-Bold').text('Bill To:', 50, 145);
      doc.font('Helvetica').fontSize(10).fillColor(gray);
      doc.text(customer.name || '', 50, 162);
      if (customer.billingAddress) doc.text(customer.billingAddress, 50, 176, { width: 250 });
      if (customer.email) doc.text(customer.email, 50, 204);
      if (customer.phone) doc.text(customer.phone, 50, 218);
      if (customer.gstNumber) doc.text(`GSTIN: ${customer.gstNumber}`, 50, 232);

      // Status badge
      const statusColor = invoice.status === 'Paid' ? '#059669' : invoice.status === 'Cancelled' ? '#DC2626' : '#D97706';
      doc.roundedRect(450, 145, 95, 24, 4).fillAndStroke(statusColor, statusColor);
      doc.fillColor('#FFFFFF').fontSize(10).font('Helvetica-Bold').text(invoice.status.toUpperCase(), 450, 152, { width: 95, align: 'center' });

      // Table header
      let y = 260;
      doc.rect(50, y, 495, 24).fill('#F3F4F6');
      doc.fillColor('#111827').fontSize(9).font('Helvetica-Bold');
      doc.text('Item', 58, y + 7);
      doc.text('Qty', 280, y + 7, { width: 40, align: 'right' });
      doc.text('Price', 330, y + 7, { width: 60, align: 'right' });
      doc.text('GST%', 400, y + 7, { width: 40, align: 'right' });
      doc.text('Total', 460, y + 7, { width: 75, align: 'right' });
      y += 24;

      doc.font('Helvetica').fontSize(9).fillColor('#374151');
      invoice.items.forEach((item) => {
        doc.text(item.name, 58, y + 7, { width: 210 });
        doc.text(String(item.quantity), 280, y + 7, { width: 40, align: 'right' });
        doc.text(`₹${item.price.toFixed(2)}`, 330, y + 7, { width: 60, align: 'right' });
        doc.text(`${item.gstPercent || 0}%`, 400, y + 7, { width: 40, align: 'right' });
        doc.text(`₹${item.total.toFixed(2)}`, 460, y + 7, { width: 75, align: 'right' });
        y += 22;
        doc.moveTo(50, y).lineTo(545, y).strokeColor('#F3F4F6').stroke();
      });

      // Totals
      y += 15;
      const totalsX = 350;
      doc.font('Helvetica').fontSize(10).fillColor(gray);
      doc.text('Subtotal:', totalsX, y, { width: 100 });
      doc.text(`₹${invoice.subtotal.toFixed(2)}`, 460, y, { width: 75, align: 'right' });
      y += 18;
      doc.text('Discount:', totalsX, y, { width: 100 });
      doc.text(`-₹${invoice.discountTotal.toFixed(2)}`, 460, y, { width: 75, align: 'right' });
      y += 18;
      doc.text('GST:', totalsX, y, { width: 100 });
      doc.text(`+₹${invoice.gstTotal.toFixed(2)}`, 460, y, { width: 75, align: 'right' });
      y += 20;
      doc.moveTo(totalsX, y).lineTo(545, y).strokeColor('#E5E7EB').stroke();
      y += 8;
      doc.font('Helvetica-Bold').fontSize(12).fillColor('#111827');
      doc.text('Grand Total:', totalsX, y, { width: 100 });
      doc.text(`₹${invoice.grandTotal.toFixed(2)}`, 460, y, { width: 75, align: 'right' });
      y += 20;
      doc.font('Helvetica').fontSize(10).fillColor(gray);
      doc.text('Amount Paid:', totalsX, y, { width: 100 });
      doc.text(`₹${(invoice.amountPaid || 0).toFixed(2)}`, 460, y, { width: 75, align: 'right' });
      y += 18;
      const balance = invoice.grandTotal - (invoice.amountPaid || 0);
      doc.font('Helvetica-Bold').fillColor(balance > 0 ? '#DC2626' : '#059669');
      doc.text('Balance Due:', totalsX, y, { width: 100 });
      doc.text(`₹${balance.toFixed(2)}`, 460, y, { width: 75, align: 'right' });

      // Terms
      y += 50;
      doc.font('Helvetica-Bold').fontSize(10).fillColor('#111827').text('Terms & Conditions', 50, y);
      doc.font('Helvetica').fontSize(9).fillColor(gray).text(invoice.termsAndConditions || 'Payment due within 15 days.', 50, y + 15, { width: 495 });

      doc.fontSize(8).fillColor('#9CA3AF').text('Generated by Billing Portal', 50, 780, { align: 'center', width: 495 });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = { generateInvoicePDF };

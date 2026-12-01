import type { ReceiptRecord } from './api'

const escapeHtml = (value: string | null | undefined) => (value || '')
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&#39;')

const money = (amount: number) => new Intl.NumberFormat('pt-AO', {
  style: 'currency',
  currency: 'AOA',
  minimumFractionDigits: 2,
}).format(amount)

const date = (value: string) => new Intl.DateTimeFormat('pt-AO', {
  dateStyle: 'long',
  timeStyle: 'short',
}).format(new Date(value))

export function openReceiptPdf(receipt: ReceiptRecord, target = window.open('', '_blank')) {
  if (!target) return false

  target.document.open()
  target.document.write(`<!doctype html>
    <html lang="pt">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Recibo ${receipt.receiptNumber}</title>
        <style>
          * { box-sizing: border-box; }
          body { margin: 0; padding: 40px; color: #20231f; font: 15px/1.55 Arial, sans-serif; }
          main { max-width: 760px; margin: 0 auto; }
          header { display: flex; justify-content: space-between; gap: 24px; padding-bottom: 24px; border-bottom: 2px solid #14532d; }
          h1 { margin: 0 0 6px; color: #14532d; font-size: 28px; }
          h2 { margin: 28px 0 10px; font-size: 14px; text-transform: uppercase; letter-spacing: .08em; color: #526158; }
          p { margin: 3px 0; }
          .number { text-align: right; }
          .amount { margin: 30px 0; padding: 22px; border-radius: 10px; background: #f1f7f2; color: #14532d; font-size: 25px; font-weight: 700; }
          .footer { margin-top: 44px; padding-top: 16px; border-top: 1px solid #d6ddd7; color: #657169; font-size: 12px; }
          @media print { body { padding: 0; } @page { size: A4; margin: 20mm; } }
          @media screen { body { background: #eef1ee; } main { padding: 40px; background: white; box-shadow: 0 4px 24px #0002; } }
        </style>
      </head>
      <body>
        <main>
          <header>
            <div>
              <h1>Comprovativo de pagamento</h1>
              <p>${escapeHtml(receipt.companyNameSnapshot)}</p>
              ${receipt.companyTaxIdSnapshot ? `<p>NIF: ${escapeHtml(receipt.companyTaxIdSnapshot)}</p>` : ''}
              ${receipt.companyAddressSnapshot ? `<p>${escapeHtml(receipt.companyAddressSnapshot)}</p>` : ''}
              ${receipt.companyPhoneSnapshot ? `<p>${escapeHtml(receipt.companyPhoneSnapshot)}</p>` : ''}
              ${receipt.companyEmailSnapshot ? `<p>${escapeHtml(receipt.companyEmailSnapshot)}</p>` : ''}
            </div>
            <div class="number">
              <strong>Recibo n.º ${receipt.receiptNumber}</strong>
              <p>${escapeHtml(date(receipt.issuedAt))}</p>
            </div>
          </header>
          <h2>Recebido de</h2>
          <p><strong>${escapeHtml(receipt.customerNameSnapshot)}</strong></p>
          ${receipt.customerPhoneSnapshot ? `<p>${escapeHtml(receipt.customerPhoneSnapshot)}</p>` : ''}
          ${receipt.customerEmailSnapshot ? `<p>${escapeHtml(receipt.customerEmailSnapshot)}</p>` : ''}
          ${receipt.customerAddressSnapshot ? `<p>${escapeHtml(receipt.customerAddressSnapshot)}</p>` : ''}
          <div class="amount">Valor recebido: ${escapeHtml(money(receipt.amount))}</div>
          <p>Este comprovativo confirma o recebimento do valor acima indicado.</p>
          <div class="footer">Documento emitido por ${escapeHtml(receipt.companyNameSnapshot)}.</div>
        </main>
      </body>
    </html>`)
  target.document.close()
  target.focus()
  window.setTimeout(() => {
    if (!target.closed) target.print()
  }, 500)
  return true
}

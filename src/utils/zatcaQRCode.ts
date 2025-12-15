import QRCode from 'qrcode';

interface ZATCAInvoiceData {
  sellerName: string;
  vatNumber: string;
  timestamp: string;
  totalWithVAT: number;
  vatAmount: number;
}

function toTLV(tag: number, value: string): Uint8Array {
  const valueBytes = new TextEncoder().encode(value);
  const length = valueBytes.length;

  return new Uint8Array([tag, length, ...valueBytes]);
}

export function generateZATCAQRData(data: ZATCAInvoiceData): string {
  const fields = [
    toTLV(1, data.sellerName),
    toTLV(2, data.vatNumber),
    toTLV(3, data.timestamp),
    toTLV(4, data.totalWithVAT.toFixed(2)),
    toTLV(5, data.vatAmount.toFixed(2))
  ];

  const totalLength = fields.reduce((sum, field) => sum + field.length, 0);
  const result = new Uint8Array(totalLength);

  let offset = 0;
  for (const field of fields) {
    result.set(field, offset);
    offset += field.length;
  }

  return btoa(String.fromCharCode(...result));
}

export async function generateQRCodeImage(data: ZATCAInvoiceData): Promise<string> {
  const qrData = generateZATCAQRData(data);

  try {
    const qrCodeDataURL = await QRCode.toDataURL(qrData, {
      errorCorrectionLevel: 'M',
      type: 'image/png',
      width: 200,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    return qrCodeDataURL;
  } catch (error) {
    console.error('Error generating QR code:', error);
    return '';
  }
}

export function calculateVATAmount(subtotal: number, vatRate: number): number {
  return subtotal * (vatRate / 100);
}

export function calculateTotalWithVAT(subtotal: number, vatRate: number): number {
  return subtotal + calculateVATAmount(subtotal, vatRate);
}

import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';

async function extractTextPdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text;
}

async function extractTextDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

async function extractTextFromBuffer(buffer: Buffer, mimeType: string): Promise<string> {
  switch (mimeType) {
    case 'application/pdf':
      return extractTextPdf(buffer);
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return extractTextDocx(buffer);
    case 'text/plain':
      return buffer.toString('utf-8');
    default:
      return '';
  }
}

export { extractTextPdf, extractTextDocx, extractTextFromBuffer };

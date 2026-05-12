import { extractTextFromBuffer } from '@/lib/extractor';

describe('extractor', () => {
  it('should extract text from plain text buffer', async () => {
    const buffer = Buffer.from('Hello, world!');
    const text = await extractTextFromBuffer(buffer, 'text/plain');
    expect(text).toBe('Hello, world!');
  });

  it('should return empty string for unsupported mime types', async () => {
    const buffer = Buffer.from('test');
    const text = await extractTextFromBuffer(buffer, 'image/png');
    expect(text).toBe('');
  });
});

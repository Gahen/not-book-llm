import { generateFilename } from '@/lib/storage';

describe('storage', () => {
  it('should generate unique filenames', () => {
    const name1 = generateFilename('test.pdf');
    const name2 = generateFilename('test.pdf');
    expect(name1).not.toBe(name2);
    expect(name1.endsWith('.pdf')).toBe(true);
  });

  it('should preserve file extension', () => {
    const name = generateFilename('document.docx');
    expect(name.endsWith('.docx')).toBe(true);
  });
});

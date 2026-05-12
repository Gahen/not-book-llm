import { NextRequest, NextResponse } from 'next/server';
import { jsPDF } from 'jspdf';
import { Remarkable } from 'remarkable';

export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json();

    if (!content) {
      return NextResponse.json({ error: 'Content required' }, { status: 400 });
    }

    const md = new Remarkable();
    const html = md.render(content);
    const cleanText = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

    const doc = new jsPDF();
    const lines = doc.splitTextToSize(cleanText, 180);
    doc.text(lines, 15, 15);

    const pdfBuffer = doc.output('arraybuffer');

    return new NextResponse(pdfBuffer, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': 'attachment; filename="generated.pdf"',
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

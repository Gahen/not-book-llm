import { NextRequest, NextResponse } from 'next/server';
import { insertFile, listFiles, deleteFile } from '@/lib/database';
import { saveFile, deleteFileFromDisk, generateFilename } from '@/lib/storage';
import { extractTextFromBuffer } from '@/lib/extractor';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = generateFilename(file.name);
    const extractedText = await extractTextFromBuffer(buffer, file.type);

    saveFile(filename, buffer);
    const record = insertFile(file.name, filename, file.type, buffer.length, extractedText);

    return NextResponse.json({ file: record });
  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const files = listFiles();
    return NextResponse.json({ files });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const filename = searchParams.get('filename');

    if (!filename) {
      return NextResponse.json({ error: 'Filename required' }, { status: 400 });
    }

    deleteFileFromDisk(filename);
    deleteFile(filename);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

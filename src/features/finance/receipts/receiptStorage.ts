import { Directory, File, Paths } from 'expo-file-system';

import { createId } from '@/lib/id';

import type { PreparedImage } from './receiptImage';

function folder(): Directory {
  return new Directory(Paths.document, 'receipts');
}

export async function saveReceiptImage(image: PreparedImage): Promise<string> {
  const dir = folder();
  if (!dir.exists) dir.create({ intermediates: true });
  const target = new File(dir, `${createId()}.jpg`);
  await new File(image.uri).copy(target);
  return target.uri;
}

export async function receiptImageUri(ref: string): Promise<string | null> {
  try {
    const file = new File(ref);
    return file.exists ? file.uri : null;
  } catch {
    return null;
  }
}

export async function deleteReceiptImage(ref: string): Promise<void> {
  try {
    const file = new File(ref);
    if (file.exists) file.delete();
  } catch {
    return;
  }
}

export async function deleteAllReceiptImages(): Promise<void> {
  try {
    const dir = folder();
    if (dir.exists) dir.delete();
  } catch {
    return;
  }
}

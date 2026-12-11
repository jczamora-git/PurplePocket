import { Directory, File, Paths } from 'expo-file-system';
import { Platform } from 'react-native';

export async function persistExpensePhoto(sourceUri: string): Promise<string> {
  if (Platform.OS === 'web') {
    return sourceUri;
  }

  try {
    const photosDir = new Directory(Paths.document, 'expense-photos');
    if (!photosDir.exists) {
      photosDir.create({ intermediates: true, idempotent: true });
    }

    const extMatch = /\.([a-zA-Z0-9]+)(?:\?|$)/.exec(sourceUri);
    const ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
    const filename = `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}.${ext}`;
    const destFile = new File(photosDir, filename);
    const srcFile = new File(sourceUri);
    srcFile.copy(destFile);
    return destFile.uri;
  } catch {
    // Fallback to sourceUri if copy fails
    return sourceUri;
  }
}

export function deletePersistedPhoto(uri?: string): void {
  if (!uri || Platform.OS === 'web') return;
  try {
    const f = new File(uri);
    if (f.exists) {
      f.delete();
    }
  } catch {
    // Ignore cleanup errors
  }
}

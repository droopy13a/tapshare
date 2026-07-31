import { Filesystem, Directory } from '@capacitor/filesystem';

export class FileService {
  async saveFile(file: File) {
    try {
      const buffer = await file.arrayBuffer();
      // Capacitor Filesystem write expects base64 string
      const base64Data = this.arrayBufferToBase64(buffer);

      const savedFile = await Filesystem.writeFile({
        path: `TapShare/${file.name}`,
        data: base64Data,
        directory: Directory.Documents,
        recursive: true
      });
      console.log('File saved to:', savedFile.uri);
      return savedFile.uri;
    } catch (e) {
      console.error('Error saving file natively:', e);
      // Fallback for Web/Desktop
      this.triggerWebDownload(file);
    }
  }

  private arrayBufferToBase64(buffer: ArrayBuffer) {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return window.btoa(binary);
  }

  private triggerWebDownload(file: File) {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}

export const fileService = new FileService();

export class NFCService {
  private ndef: any = null;
  private abortController: AbortController | null = null;

  constructor() {
    if ('NDEFReader' in window) {
      // @ts-ignore
      this.ndef = new NDEFReader();
    }
  }

  isSupported(): boolean {
    return this.ndef !== null;
  }

  async shareSession(sessionId: string): Promise<void> {
    if (this.isSupported()) {
      try {
        await this.ndef.write({
          records: [{ recordType: "text", data: sessionId }]
        });
        console.log("NFC: Session ID shared.");
      } catch (error) {
        console.error("NFC Write Error:", error);
        throw error;
      }
    } else {
      // Mocked fallback for development
      console.log("NFC not supported, mocking share for session:", sessionId);
      return new Promise((resolve) => {
        setTimeout(() => {
          console.log("Mocked NFC share complete");
          resolve();
        }, 2000);
      });
    }
  }

  async readSession(onRead: (sessionId: string) => void): Promise<void> {
    if (this.isSupported()) {
      try {
        this.abortController = new AbortController();
        await this.ndef.scan({ signal: this.abortController.signal });
        
        this.ndef.onreading = (event: any) => {
          const decoder = new TextDecoder();
          for (const record of event.message.records) {
            if (record.recordType === "text") {
              const textData = decoder.decode(record.data);
              onRead(textData);
              this.stopListening();
              return;
            }
          }
        };
      } catch (error) {
        console.error("NFC Scan Error:", error);
        throw error;
      }
    } else {
      // Mocked fallback for development
      console.log("NFC not supported, mocking read...");
      // In a real mock, we might wait for a button click, but we'll just simulate a delayed read
      // We will rely on UI buttons to trigger the mock in the browser.
      // So this method doesn't auto-trigger unless we want it to.
      // We'll leave it pending for the UI to trigger manually via a dev override.
    }
  }

  stopListening() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }
}

export const nfcService = new NFCService();

export class TimeHelpers {
  static async sleep(ms: number) {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }
}

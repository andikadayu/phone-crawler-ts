export class StringHelper {
  static toTitleCase(str: string): string {
    return str
      .toLowerCase()
      .split(" ")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  static isOnArrayString(
    arr: string[],
    str: string,
    lowerString?: boolean
  ): boolean {
    if (lowerString) {
      str = str.toLowerCase();
      arr = arr.map((item) => item.toLowerCase());
    }
    return arr.includes(str);
  }
}

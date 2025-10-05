import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class FileHelper {
  static saveToCsvFile(arr: any[], filename: string): void {
    // Save to public folder
    const filePath = path.join(__dirname, "..", "..", "public/csv", filename);
    if (arr.every((item) => typeof item === "string")) {
      const csv = arr
        .map((item) => `"${String(item).replace(/"/g, '""')}"`)
        .join("\n");
      fs.writeFileSync(filePath, csv);
      return;
    } else if (typeof arr[0] === "object") {
      const headers = Object.keys(arr[0]).join(",");
      const csv =
        headers +
        "\n" +
        arr
          .map((item) =>
            Object.values(item)
              .map((value) => `"${String(value).replace(/"/g, '""')}"`)
              .join(",")
          )
          .join("\n");
      fs.writeFileSync(filePath, csv);
      return;
    } else if (typeof arr[0] === "number") {
      const csv = arr
        .map((item) => `"${String(item).replace(/"/g, '""')}"`)
        .join("\n");
      fs.writeFileSync(filePath, csv);
      return;
    } else {
      throw new Error("Array must contain objects, strings, or numbers.");
    }
  }

  static saveToJsonFile(data: any, filename: string): void {
    const filePath = path.join(__dirname, "..", "..", "public/json", filename);
    const json = JSON.stringify(data, null, 2);
    fs.writeFileSync(filePath, json);
  }

  static readCsvFile(fileName: string): any[] {
    const filePath = path.join(__dirname, "..", "..", "public/csv", fileName);
    const data = fs.readFileSync(filePath, "utf-8");
    const lines = data.split("\n").filter((line) => line.trim() !== "");
    if (lines.length === 0) return [];

    if (lines[0]?.includes(",")) {
      // Has headers, parse as objects
      const headers = lines[0]
        ?.split(",")
        .map((header) => header.replace(/"/g, "").trim());
      const result = lines.slice(1).map((line) => {
        const values = line
          .split(",")
          .map((value) => value.replace(/"/g, "").trim());
        const obj: any = {};
        headers?.forEach((header, index) => {
          obj[header] = values[index];
        });
        return obj;
      });
      return result;
    } else {
      // No headers, parse as array of strings
      return lines.map((line) => line.replace(/"/g, "").trim());
    }
  }

  static readJsonFile(fileName: string): any {
    const filePath = path.join(__dirname, "..", "..", "public/json", fileName);
    const data = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(data);
  }

  static readJsonFileWithModel<T>(fileName: string): T | null {
    const filePath = path.join(__dirname, "..", "..", "public/json", fileName);
    if (fs.existsSync(filePath)) {
      const data = fs.readFileSync(filePath, "utf-8");
      return JSON.parse(data) as T;
    } else {
      return null;
    }
  }
}

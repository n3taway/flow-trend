import fs from "fs";
import path from "path";
import type { UserData, Config } from "./types";

const DATA_DIR = path.join(process.cwd(), "data", "tweets");
const CONFIG_PATH = path.join(process.cwd(), "config.json");

export function getConfig(): Config {
  const raw = fs.readFileSync(CONFIG_PATH, "utf-8");
  return JSON.parse(raw);
}

export function getAllUserData(): UserData[] {
  if (!fs.existsSync(DATA_DIR)) return [];

  const files = fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json"));

  return files.map((file) => {
    const raw = fs.readFileSync(path.join(DATA_DIR, file), "utf-8");
    return JSON.parse(raw) as UserData;
  });
}

export function getUserData(username: string): UserData | null {
  const filePath = path.join(DATA_DIR, `${username}.json`);
  if (!fs.existsSync(filePath)) return null;

  const raw = fs.readFileSync(filePath, "utf-8");
  return JSON.parse(raw) as UserData;
}

export function getAllUsernames(): string[] {
  if (!fs.existsSync(DATA_DIR)) return [];

  return fs
    .readdirSync(DATA_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => f.replace(".json", ""));
}

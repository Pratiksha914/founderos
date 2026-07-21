import { promises as fs } from "fs";
import path from "path";

export interface User {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface Report {
  id: string;
  user_id: string;
  title: string;
  business_name: string;
  industry: string;
  prompt: string;
  report_json: any;
  created_at: string;
  updated_at: string;
  is_favorite?: boolean;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: "user" | "model";
  content: string;
  created_at: string;
}

interface Schema {
  users: User[];
  reports: Report[];
  chats: ChatMessage[];
}

let DB_DIR = path.join(process.cwd(), "data");
let DB_FILE = path.join(DB_DIR, "db.json");

let dbCache: Schema | null = null;
let initPromise: Promise<Schema> | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function ensureDb() {
  if (dbCache) return dbCache;
  
  if (!initPromise) {
    initPromise = (async () => {
      // First try standard path
      try {
        await fs.mkdir(DB_DIR, { recursive: true });
        // Try a test write to verify real write permissions
        const testFile = path.join(DB_DIR, `.write-test-${Math.random().toString(36).substring(2, 9)}`);
        await fs.writeFile(testFile, "test", "utf-8");
        await fs.unlink(testFile);
      } catch (err: any) {
        console.warn("Standard DB directory not fully writable, falling back to /tmp/data:", err.message);
        // Fallback to /tmp which is guaranteed to be writable in Cloud Run and other serverless environments
        DB_DIR = path.join("/tmp", "data");
        DB_FILE = path.join(DB_DIR, "db.json");
        try {
          await fs.mkdir(DB_DIR, { recursive: true });
        } catch (tmpErr: any) {
          console.error("Failed to create fallback /tmp/data directory:", tmpErr.message);
        }
      }

      try {
        const data = await fs.readFile(DB_FILE, "utf-8");
        dbCache = JSON.parse(data);
        return dbCache!;
      } catch (err) {
        // File doesn't exist or is invalid JSON, initialize it
        const initialSchema: Schema = {
          users: [],
          reports: [],
          chats: []
        };
        try {
          const tempFile = `${DB_FILE}.${Math.random().toString(36).substring(2, 9)}.tmp`;
          await fs.writeFile(tempFile, JSON.stringify(initialSchema, null, 2), "utf-8");
          await fs.rename(tempFile, DB_FILE);
          dbCache = initialSchema;
        } catch (writeErr) {
          console.error("Error writing initial db file, falling back to in-memory storage:", writeErr);
          dbCache = initialSchema;
        }
        return dbCache!;
      }
    })();
  }
  
  return initPromise;
}

async function saveDb(data: Schema) {
  dbCache = data;
  
  // Chain the write on the end of the current write queue to prevent overlapping IO
  const currentWrite = writeQueue.then(async () => {
    try {
      const tempFile = `${DB_FILE}.${Math.random().toString(36).substring(2, 9)}.tmp`;
      await fs.writeFile(tempFile, JSON.stringify(data, null, 2), "utf-8");
      await fs.rename(tempFile, DB_FILE);
    } catch (err) {
      console.error("Failed to write to database file sequentially:", err);
    }
  });
  
  writeQueue = currentWrite;
  await currentWrite;
}

export const db = {
  users: {
    async create(user: Omit<User, "id" | "created_at">): Promise<User> {
      const data = await ensureDb();
      const newUser: User = {
        ...user,
        id: Math.random().toString(36).substring(2, 11),
        created_at: new Date().toISOString(),
      };
      data.users.push(newUser);
      await saveDb(data);
      return newUser;
    },

    async findByEmail(email: string): Promise<User | undefined> {
      const data = await ensureDb();
      return data.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    },

    async findById(id: string): Promise<User | undefined> {
      const data = await ensureDb();
      return data.users.find((u) => u.id === id);
    },
  },

  reports: {
    async create(report: Omit<Report, "id" | "created_at" | "updated_at">): Promise<Report> {
      const data = await ensureDb();
      const newReport: Report = {
        ...report,
        id: Math.random().toString(36).substring(2, 11),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        is_favorite: false,
      };
      data.reports.push(newReport);
      await saveDb(data);
      return newReport;
    },

    async findMany(userId: string): Promise<Report[]> {
      const data = await ensureDb();
      return data.reports.filter((r) => r.user_id === userId);
    },

    async findById(id: string): Promise<Report | undefined> {
      const data = await ensureDb();
      return data.reports.find((r) => r.id === id);
    },

    async update(id: string, updates: Partial<Omit<Report, "id" | "user_id" | "created_at">>): Promise<Report | undefined> {
      const data = await ensureDb();
      const index = data.reports.findIndex((r) => r.id === id);
      if (index === -1) return undefined;

      const updatedReport = {
        ...data.reports[index],
        ...updates,
        updated_at: new Date().toISOString(),
      };
      data.reports[index] = updatedReport;
      await saveDb(data);
      return updatedReport;
    },

    async delete(id: string): Promise<boolean> {
      const data = await ensureDb();
      const initialLength = data.reports.length;
      data.reports = data.reports.filter((r) => r.id !== id);
      if (data.reports.length !== initialLength) {
        await saveDb(data);
        return true;
      }
      return false;
    },

    async duplicate(id: string): Promise<Report | undefined> {
      const data = await ensureDb();
      const original = data.reports.find((r) => r.id === id);
      if (!original) return undefined;

      const duplicated: Report = {
        ...original,
        id: Math.random().toString(36).substring(2, 11),
        title: `${original.title} (Copy)`,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      data.reports.push(duplicated);
      await saveDb(data);
      return duplicated;
    },
  },

  chats: {
    async create(userId: string, role: "user" | "model", content: string): Promise<ChatMessage> {
      const data = await ensureDb();
      const newMessage: ChatMessage = {
        id: Math.random().toString(36).substring(2, 11),
        user_id: userId,
        role,
        content,
        created_at: new Date().toISOString(),
      };
      data.chats.push(newMessage);
      await saveDb(data);
      return newMessage;
    },

    async getHistory(userId: string): Promise<ChatMessage[]> {
      const data = await ensureDb();
      return data.chats.filter((c) => c.user_id === userId);
    },

    async clearHistory(userId: string): Promise<boolean> {
      const data = await ensureDb();
      data.chats = data.chats.filter((c) => c.user_id !== userId);
      await saveDb(data);
      return true;
    }
  }
};

export interface User {
  id: string;
  full_name: string;
  email: string;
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

export type ModuleType =
  | "validator"
  | "swot"
  | "roadmap"
  | "marketing"
  | "pricing"
  | "persona"
  | "risk"
  | "competitor"
  | "pitch";

export interface ModuleConfig {
  id: ModuleType;
  title: string;
  description: string;
  longDescription: string;
  iconName: string;
  color: string;
  fields: {
    name: string;
    label: string;
    type: "text" | "textarea" | "select";
    placeholder?: string;
    options?: string[];
    required?: boolean;
  }[];
}

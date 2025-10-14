import { User } from "./user";

export interface Settings {
  id: number;
  user_id: string;
  allow_notifications: boolean | null;
  dark_mode: boolean | null;
  preferred_stores: string | null;
  custom_store_notification: boolean;
  otp_on:boolean;
  created_at: Date;
  updated_at: Date;
  user: User;
}
import { Settings } from "react-native";
import { Store } from "./stores";

export interface StoreSettings {
  id: number;
  store_id: number;
  settings_id: number;
  created_at: Date;
  store: Store;
  settings: Settings;
}
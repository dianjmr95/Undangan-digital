export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Base = {
  id: string;
  created_at: string;
  updated_at: string;
};

export type Profile = Base & {
  user_id: string;
  full_name: string | null;
  is_admin: boolean;
};

export type Guest = Base & {
  name: string;
  slug: string;
  phone: string | null;
  label: string | null;
  qr_token: string;
  checked_in_at: string | null;
};

export type RSVP = Base & {
  guest_id: string | null;
  full_name: string;
  whatsapp: string;
  attendance_count: number;
  attendance_status: "hadir" | "tidak_hadir";
  message: string | null;
};

export type Wish = Base & {
  guest_id: string | null;
  name: string;
  message: string;
};

export type Gallery = Base & {
  image_url: string;
  caption: string | null;
  sort_order: number;
};

export type EventInfo = Base & {
  event_type: "akad" | "resepsi";
  title: string;
  event_date: string;
  start_time: string | null;
  end_time: string | null;
  venue_name: string;
  venue_address: string;
  map_embed_url: string | null;
};

export type GiftAccount = Base & {
  bank_name: string;
  account_name: string;
  account_number: string;
  qris_image_url: string | null;
};

export type LoveStory = Base & {
  title: string;
  story_date: string;
  description: string;
  sort_order: number;
};

export type Setting = Base & {
  key: string;
  value: Json;
  is_public: boolean;
};

export type Database = {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile>; Update: Partial<Profile>; Relationships: [] };
      guests: { Row: Guest; Insert: Partial<Guest>; Update: Partial<Guest>; Relationships: [] };
      rsvp: { Row: RSVP; Insert: Partial<RSVP>; Update: Partial<RSVP>; Relationships: [] };
      wishes: { Row: Wish; Insert: Partial<Wish>; Update: Partial<Wish>; Relationships: [] };
      gallery: { Row: Gallery; Insert: Partial<Gallery>; Update: Partial<Gallery>; Relationships: [] };
      events: { Row: EventInfo; Insert: Partial<EventInfo>; Update: Partial<EventInfo>; Relationships: [] };
      gift_accounts: {
        Row: GiftAccount;
        Insert: Partial<GiftAccount>;
        Update: Partial<GiftAccount>;
        Relationships: [];
      };
      love_story: { Row: LoveStory; Insert: Partial<LoveStory>; Update: Partial<LoveStory>; Relationships: [] };
      settings: { Row: Setting; Insert: Partial<Setting>; Update: Partial<Setting>; Relationships: [] };
    };
    Views: {
      admin_stats: {
        Row: {
          total_guests: number;
          total_rsvp: number;
          total_hadir: number;
          total_tidak_hadir: number;
        };
      };
    };
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};

// --- Utility ---
export type Result<T> = { data: T; error: null } | { data: null; error: string }

// --- Auth (re-exported so screens never import from @supabase/supabase-js directly) ---
export type { Session, User } from '@supabase/supabase-js'

// --- Domain ---
export type StorageType = 'garage' | 'basement' | 'outdoor' | 'locker' | 'other'
export type AccessibilityType = 'daily' | 'weekly' | '24/7'
export type ListingFeature = 'security_cameras' | 'climate_controlled' | 'well_lit'
export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'ended'

export interface UserProfile {
  id: string
  name: string
  avatar_url: string | null
  contact_info: string | null
  created_at: string
}

export interface Listing {
  id: string
  host_id: string
  title: string
  description: string
  type: StorageType
  size_sqft: number
  price_per_month: number
  address: string
  lat: number
  lng: number
  is_available: boolean
  accessibility: AccessibilityType | null
  features: ListingFeature[]
  created_at: string
}

export interface ListingWithHost extends Listing {
  users: UserProfile
}

export interface Booking {
  id: string
  listing_id: string
  guest_id: string
  status: BookingStatus
  created_at: string
}

export interface Review {
  id: string
  booking_id: string
  reviewer_id: string
  reviewee_id: string
  rating: 1 | 2 | 3 | 4 | 5
  body: string
  created_at: string
}


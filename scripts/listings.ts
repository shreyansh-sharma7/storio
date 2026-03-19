import { supabase } from "@/lib/supabase";
import type { AccessibilityType, Listing, ListingFeature, ListingWithHost, Result, StorageType } from "@/lib/types";
import { decode } from "base64-arraybuffer";

export type CreateListingInput = {
  title: string;
  description: string;
  type: StorageType;
  size_sqft: number;
  price_per_month: number;
  address: string;
  accessibility: AccessibilityType | null;
  features: ListingFeature[];
};

export async function createListing(
  input: CreateListingInput,
): Promise<Result<Listing>> {
  const { data: sessionData } = await supabase.auth.getSession();
  const userId = sessionData.session?.user.id;
  if (!userId) return { data: null, error: "Not authenticated." };

  const { data, error } = await supabase
    .from("listings")
    .insert({ ...input, host_id: userId, lat: 0, lng: 0 })
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function getListing(id: string): Promise<Result<ListingWithHost>> {
  const { data, error } = await supabase
    .from("listings")
    .select("*, users(*)")
    .eq("id", id)
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function getListingsForHost(
  hostId: string,
): Promise<Result<Listing[]>> {
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("host_id", hostId)
    .order("created_at", { ascending: false });

  if (error) return { data: null, error: error.message };
  return { data: data ?? [], error: null };
}

export async function searchListings(): Promise<Result<Listing[]>> {
  const { data, error } = await supabase
    .from("listings")
    .select("*")
    .eq("is_available", true)
    .order("created_at", { ascending: false });

  if (error) return { data: null, error: error.message };
  return { data: data ?? [], error: null };
}

export async function updateListing(
  id: string,
  updates: Partial<CreateListingInput>,
): Promise<Result<Listing>> {
  const { data, error } = await supabase
    .from("listings")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

export async function deleteListing(id: string): Promise<Result<null>> {
  const { error } = await supabase.from("listings").delete().eq("id", id);
  if (error) return { data: null, error: error.message };
  return { data: null, error: null };
}

type PhotoInput = { base64: string; ext: string }

// Uploads photos to listing-photos/<listingId>/<filename> and returns their public URLs
export async function uploadListingPhotos(
  listingId: string,
  photos: PhotoInput[]
): Promise<Result<string[]>> {
  const publicUrls: string[] = []

  for (let i = 0; i < photos.length; i++) {
    const { base64, ext } = photos[i]
    const path = `${listingId}/${Date.now()}_${i}.${ext}`

    const { error: uploadError } = await supabase.storage
      .from('listing-photos')
      .upload(path, decode(base64), { contentType: `image/${ext}` })

    if (uploadError) return { data: null, error: uploadError.message }

    const { data: urlData } = supabase.storage
      .from('listing-photos')
      .getPublicUrl(path)

    publicUrls.push(urlData.publicUrl)
  }

  return { data: publicUrls, error: null }
}

// Lists all files under listing-photos/<listingId>/ and returns their public URLs
export async function getListingPhotoUrls(listingId: string): Promise<Result<string[]>> {
  const { data: files, error } = await supabase.storage
    .from('listing-photos')
    .list(listingId)

  if (error) return { data: null, error: error.message }
  if (!files || files.length === 0) return { data: [], error: null }

  const urls = files.map((file) =>
    supabase.storage.from('listing-photos').getPublicUrl(`${listingId}/${file.name}`).data.publicUrl
  )

  return { data: urls, error: null }
}

export async function toggleAvailability(
  id: string,
  isAvailable: boolean,
): Promise<Result<Listing>> {
  const { data, error } = await supabase
    .from("listings")
    .update({ is_available: isAvailable })
    .eq("id", id)
    .select()
    .single();

  if (error) return { data: null, error: error.message };
  return { data, error: null };
}

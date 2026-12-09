import { useEffect, useState } from "react";
import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";
import { uploadModeratedPhoto } from "@/lib/moderatedPhoto";
import { supabase } from "@/lib/supabase";

type Memory = { milestone_days: number; blurb: string; photo_url: string | null; is_public: boolean; photoPreview?: string };

const memoryColumns = "milestone_days,blurb,photo_url,is_public";
const previewLifetime = 300;

export function useMilestoneMemories(userId?: string) {
  const [loaded, setLoaded] = useState(false);
  const [memories, setMemories] = useState<Record<number, Memory>>({});
  const [activeDays, setActiveDays] = useState<number | null>(null);
  const [blurb, setBlurb] = useState("");
  const [photoPath, setPhotoPath] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setLoaded(false);
    setMemories({});
    setActiveDays(null);
    if (!userId) return;
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.from("milestone_memories").select(memoryColumns).eq("user_id", userId);
      if (!active) return;
      if (error) throw error;
      const paths = (data || []).flatMap(memory => memory.photo_url && !memory.photo_url.includes("://") ? [memory.photo_url] : []);
      const { data: previews } = paths.length
        ? await supabase.storage.from("milestone-photos").createSignedUrls(paths, previewLifetime)
        : { data: [] };
      if (!active) return;
      const urls = new Map((previews || []).map(item => [item.path, item.signedUrl]));
      setMemories(Object.fromEntries((data || []).map(memory => [
        memory.milestone_days, { ...memory, photoPreview: urls.get(memory.photo_url) || undefined },
      ])));
      setLoaded(true);
    };
    void load().catch(() => {
      if (active) Alert.alert("Memories unavailable", "Reopen the app to try loading your memories again.");
    });
    return () => { active = false; };
  }, [userId]);

  const closeMemory = () => { if (!saving) setActiveDays(null); };

  const openMemory = (milestoneDays: number) => {
    if (!userId) return Alert.alert("Sign in", "Sign in to save milestone memories.");
    if (!loaded || saving) return;
    const existing = memories[milestoneDays];
    setActiveDays(milestoneDays);
    setBlurb(existing?.blurb || "");
    const path = existing?.photo_url || "";
    setPhotoPath(path);
    setPhotoPreview(existing?.photoPreview || "");
    setIsPublic(!!existing?.is_public);
  };

  const choosePhoto = async () => {
    if (!userId || !loaded || activeDays === null || saving) return;
    setSaving(true);
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return Alert.alert("V1CE", "Photo access is required to add a milestone picture.");
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 0.85 });
      if (result.canceled || !result.assets[0]) return;
      const response = await fetch(result.assets[0].uri);
      if (!response.ok) throw new Error("Could not read the selected photo.");
      const { path, url } = await uploadModeratedPhoto(await response.arrayBuffer(), "milestone");
      setPhotoPath(path);
      setPhotoPreview(url);
    } catch (error: any) {
      Alert.alert("V1CE", error?.message || "Couldn't add that photo.");
    } finally {
      setSaving(false);
    }
  };

  const saveMemory = async () => {
    if (!userId || !loaded || activeDays === null || saving) return;
    setSaving(true);
    if (isPublic && !photoPath) { setSaving(false); return Alert.alert("V1CE", "Add a photo before making this memory public."); }
    const publicCount = Object.values(memories).filter(memory => memory.is_public && memory.photo_url && memory.milestone_days !== activeDays).length;
    if (isPublic && publicCount >= 3) { setSaving(false); return Alert.alert("V1CE", "You can share up to three public photos. Make one private first."); }
    try {
      const payload = {
        user_id: userId, milestone_days: activeDays, blurb: blurb.trim().slice(0, 50),
        photo_url: photoPath || null, is_public: isPublic, updated_at: new Date().toISOString(),
      };
      const { data, error } = await supabase.from("milestone_memories").upsert(payload, { onConflict: "user_id,milestone_days" }).select(memoryColumns).single();
      if (error) throw error;
      setMemories(previous => ({ ...previous, [activeDays]: { ...data, photoPreview: photoPreview || undefined } }));
      setActiveDays(null);
    } catch (error) {
      Alert.alert("V1CE", error instanceof Error ? error.message : "Couldn't save that memory.");
    } finally {
      setSaving(false);
    }
  };

  return { memories, activeDays, blurb, setBlurb, photoPath, photoPreview, isPublic, setIsPublic, saving, loaded, openMemory, closeMemory, choosePhoto, saveMemory };
}

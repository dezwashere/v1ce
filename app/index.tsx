// Standalone local design fixture only; original onboarding remains unchanged.
import { Redirect } from "expo-router";
import { useAuth } from "@/context/AuthContext";
export const ONBOARDING_VERSION = "3";
export const ONBOARDING_VERSION_KEY = "v1ce_onboarding_version";
export default function DesignEntry() { const {profile,isLoading}=useAuth(); if(isLoading)return null; return <Redirect href={profile?"/(tabs)":"/onboarding"}/>; }

import { createContext } from 'preact';
import { useContext } from 'preact/hooks';

export const ProfileContext = createContext(null);
export const ReloadContext = createContext(() => {});
export const useProfile = () => useContext(ProfileContext);
/** Recharge le profil actif après une modification (priorités, réglages…). */
export const useReloadProfile = () => useContext(ReloadContext);

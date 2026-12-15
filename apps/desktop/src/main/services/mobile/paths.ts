import { dirname, join } from 'path'
import { FORGE_PLUGIN_DIR } from '../agents/instructions'

/** Expo's own skills (resources/expo-plugin, see VENDOR.md), next to Forge's built-in skills. */
export const EXPO_PLUGIN_DIR = join(dirname(FORGE_PLUGIN_DIR), 'expo-plugin')
export const EXPO_SKILLS_DIR = join(EXPO_PLUGIN_DIR, 'skills')

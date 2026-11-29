/**
 * Authoring helpers. They return their input unchanged but give full type
 * checking and editor autocompletion inside content files.
 */
import type { ExperienceEntry, Project } from '@/types/content';

export const defineProject = (project: Project): Project => project;

export const defineExperience = (entries: ExperienceEntry[]): ExperienceEntry[] => entries;

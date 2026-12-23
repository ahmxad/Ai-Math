import { createContext } from 'solid-js';
import type { Curriculum } from '../services/content.ts';

export const CurriculumContext = createContext<Curriculum>();

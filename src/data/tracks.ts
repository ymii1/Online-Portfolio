import type { PersonaTheme } from '../context/ThemeContext';

export interface EraTrack {
  id: PersonaTheme;
  title: string;
  artist: string;
  src: string;
}

export const TRACK_ORDER: PersonaTheme[] = ['p3', 'p4', 'p5'];

export const ERA_TRACKS: Record<PersonaTheme, EraTrack> = {
  p3: {
    id: 'p3',
    title: "IT'S GOING DOWN NOW",
    artist: 'Persona 3',
    src: '/audio/p3.mp3',
  },
  p4: {
    id: 'p4',
    title: 'REACH OUT TO THE TRUTH',
    artist: 'Persona 4',
    src: '/audio/p4.mp3',
  },
  p5: {
    id: 'p5',
    title: 'LAST SURPRISE',
    artist: 'Persona 5',
    src: '/audio/p5.mp3',
  },
};

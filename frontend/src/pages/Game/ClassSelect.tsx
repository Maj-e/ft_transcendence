/**
 * ClassSelect.tsx — Character selection screen.
 *
 * Fetches the player's characters from the database and displays them
 * as cards. The player picks one of their profile characters (used as
 * an instance copy for the game session, not the original).
 */

import React, { useState, useEffect } from 'react';
import type { CharacterClass } from './types';
import { THEME } from './types';
import { apiFetch } from '../../lib/api';
import { getCurrentUser } from '../../lib/auth';
import HeroCard from '../Heroes/HeroCard';

/* ──────────────────────────────────────────────
 * Types
 * ────────────────────────────────────────────── */

export interface CharacterData {
  /* Base stats */
  str: number;
  dex: number;
  con: number;
  int: number;
  melee: number;
  ranged: number;
  magic: number;
  /* Derived */
  maxHP: number;
  movement: number;
  magicPoints: number;
  talentPoints: number;
  /* Progression */
  talents: string[];         // all unlocked
  equippedTalents: string[]; // active/slotted
  spells: string[];          // all unlocked
  equippedSpells: string[];  // active/slotted
  /* Equipment */
  inventory: string[];
  equippedWeapons: string[];
  equippedPotion: string | null;
}

interface ClassSelectProps {
  playerName: string;
  onSelect: (classType: CharacterClass, charData?: CharacterData, characterId?: string) => void | Promise<void>;
  onBack?: () => void;
}

interface DBCharacter {
  id: string;
  name: string;
  className: string;
  class: string;
  str: number;
  dex: number;
  con: number;
  int: number;
  melee: number;
  ranged: number;
  magic: number;
  maxHP: number;
  movement: number;
  magicPoints: number;
  talentPoints: number;
  talents: string[];
  equippedTalents: string[];
  spells: string[];
  equippedSpells: string[];
  inventory: string[];
  equippedWeapons: string[];
  equippedPotion: string | null;
  stats: Record<string, number>;
}

/* ──────────────────────────────────────────────
 * Styles
 * ────────────────────────────────────────────── */

const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  background: THEME.bgGradient,
  padding: 24,
  fontFamily: "'Segoe UI', sans-serif",
};

const titleStyle: React.CSSProperties = {
  color: THEME.gold,
  fontSize: 32,
  fontWeight: 700,
  marginBottom: 8,
  textShadow: '0 2px 8px rgba(0,0,0,0.6)',
  letterSpacing: 2,
};

const subtitleStyle: React.CSSProperties = {
  color: THEME.textSecondary,
  fontSize: 14,
  marginBottom: 28,
};

/* ──────────────────────────────────────────────
 * MAIN EXPORT
 * ────────────────────────────────────────────── */

export default function ClassSelect({ playerName, onSelect, onBack }: ClassSelectProps) {
  const [characters, setCharacters] = useState<DBCharacter[]>([]);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [visibleCount, setVisibleCount] = useState(6);

  /* Fetch player's characters from the database */
  useEffect(() => {
    getCurrentUser().then(u => {
      const headers: Record<string, string> = {};
      if (u?.id) headers['x-user-id'] = u.id;
      apiFetch('/api/player/me/characters', { headers })
        .then(res => res.ok ? res.json() : [])
        .then((data: any[]) => {
          setCharacters(data.map(h => ({
            ...h,
            class: h.className,
            stats: {
              STR: h.str, DEX: h.dex, CON: h.con, INT: h.int,
              Melee: h.melee, Ranged: h.ranged, Magic: h.magic,
            },
          })));
          setLoading(false);
        })
        .catch(() => { setCharacters([]); setLoading(false); });
    });
  }, []);

  const handleSelectHero = async (characterId: string) => {
    const hero = characters.find(c => c.id === characterId);
    if (!hero) return;
    setJoining(true);
    try {
      await onSelect(hero.className as CharacterClass, {
        str:             hero.str     ?? 5,
        dex:             hero.dex     ?? 5,
        con:             hero.con     ?? 5,
        int:             hero.int     ?? 5,
        melee:           hero.melee   ?? 0,
        ranged:          hero.ranged  ?? 0,
        magic:           hero.magic   ?? 0,
        maxHP:           hero.maxHP   ?? 0,
        movement:        hero.movement    ?? 0,
        magicPoints:     hero.magicPoints ?? 0,
        talentPoints:    hero.talentPoints ?? 0,
        talents:         hero.talents         ?? [],
        equippedTalents: hero.equippedTalents  ?? [],
        spells:          hero.spells           ?? [],
        equippedSpells:  hero.equippedSpells   ?? [],
        inventory:       hero.inventory        ?? [],
        equippedWeapons: hero.equippedWeapons  ?? [],
        equippedPotion:  hero.equippedPotion   ?? null,
      }, hero.id);
    } finally {
      setJoining(false);
    }
  };

  return (
    <div style={containerStyle}>
      {/* Back button */}
      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute',
            top: 24,
            left: 24,
            background: 'rgba(0,0,0,0.4)',
            border: `1px solid ${THEME.panelBorder}`,
            borderRadius: 8,
            color: THEME.parchment,
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            padding: '8px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            transition: 'background 0.15s',
            zIndex: 10,
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(196,163,90,0.25)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(0,0,0,0.4)'}
        >
          ← Back
        </button>
      )}
      <h1 style={titleStyle}>Choose Your Hero</h1>
      <p style={subtitleStyle}>Welcome, <span style={{ color: THEME.gold }}>{playerName}</span>. Select a character to begin.</p>

      {loading && (
        <p style={{ color: THEME.textSecondary, fontSize: 16 }}>Loading your characters...</p>
      )}

      {!loading && characters.length === 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
          <p style={{ color: '#f59e0b', fontSize: 16 }}>No characters found. Create one in your profile first!</p>
          <button
            style={{
              padding: '10px 32px',
              background: `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`,
              color: '#222',
              fontWeight: 700,
              fontSize: 15,
              border: 'none',
              borderRadius: 8,
              boxShadow: '0 2px 8px rgba(196,163,90,0.15)',
              cursor: 'pointer',
              marginTop: 8,
              transition: 'background 0.15s',
            }}
            onClick={() => window.location.assign('/heroes')}
          >
            Go to Heroes Page
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, justifyContent: 'center', maxWidth: 1200 }}>
        {characters.slice(0, visibleCount).map((hero) => (
          <div key={hero.id} className={joining ? 'opacity-50 pointer-events-none' : ''}>
            <HeroCard hero={hero} onSelect={handleSelectHero} />
          </div>
        ))}
      </div>

      {visibleCount < characters.length && (
        <button
          onClick={() => setVisibleCount(v => v + 6)}
          style={{
            marginTop: 28,
            padding: '12px 48px',
            background: `linear-gradient(135deg, ${THEME.gold}, ${THEME.goldLight})`,
            border: 'none',
            borderRadius: 8,
            color: THEME.bg,
            fontSize: 16,
            fontWeight: 700,
            cursor: 'pointer',
            letterSpacing: 1,
            boxShadow: `0 4px 16px rgba(196,163,90,0.4)`,
          }}
        >
          Show More
        </button>
      )}
    </div>
  );
}

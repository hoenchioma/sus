import { teamOf, type RoleId } from '@sus/engine';
import { RoleArt } from '../art/RoleArt';
import type { RoleGuide } from '../lib/guide';
import type { Skin } from '../skins';
import { TEAM_TEXT } from './ui';

/** The face of a role card: who you are (with a bit of lore), what you can do, how you win, and your team if you have one. */
export function RoleFace({ role, skin, guide, teammates, checks }: { role: RoleId; skin: Skin; guide: RoleGuide; teammates?: string[]; checks?: string[] }) {
  const team = teamOf(role);
  return (
    <div className="flex h-full flex-col items-center justify-center bg-gradient-to-b from-night-600 to-night-800 p-5 text-center">
      <RoleArt role={role} skin={skin.id} className="h-24 w-24" />
      <div className={`mt-1 text-xs font-black uppercase tracking-widest ${TEAM_TEXT[team]}`}>{skin.teams[team]}</div>
      <div className="text-2xl font-black leading-tight">{skin.roles[role].name}</div>
      {/* The story hints at the power; the power itself follows, in its own colour, so nobody has to read it out of the lore. */}
      <p className="mt-2 text-sm italic leading-snug text-mist">{skin.roles[role].lore}</p>
      <p className="mt-2 w-full rounded-2xl bg-sun/10 px-3 py-2 text-sm font-bold text-sun ring-1 ring-sun/30">⚡ {skin.roles[role].blurb}</p>
      {teammates && teammates.length > 0 && <p className="mt-2 text-sm font-bold text-mafia">Your team: {teammates.join(', ')}</p>}
      {checks && checks.length > 0 && (
        <ul className="mt-2 w-full rounded-2xl bg-night-900/60 p-2 text-left text-sm font-bold">
          {checks.map((c) => (
            <li key={c}>🔍 {c}</li>
          ))}
        </ul>
      )}
      <GuideLines guide={guide} className="mt-3" />
    </div>
  );
}

export function GuideLines({ guide, className = '' }: { guide: RoleGuide; className?: string }) {
  return (
    <ul className={`w-full space-y-1.5 text-left text-xs leading-snug text-mist ${className}`}>
      <li>🏆 {guide.win}</li>
      <li>🌙 {guide.night}</li>
      <li>💡 {guide.tip}</li>
    </ul>
  );
}

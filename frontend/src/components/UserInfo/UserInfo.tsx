import { useState } from "react";
import { getCurrentUser } from "../../lib/auth";
import { buildUrl } from "../../lib/api";
import { getToken } from "../../lib/auth";
import "./UserInfo.css";

interface AccountData {
  id: string;
  ftId: number;
  login: string;
  email: string;
  imageUrl: string | null;
  profileData: {
    firstName: string;
    lastName: string;
    displayName: string;
    poolYear: string | null;
    poolMonth: string | null;
    wallet: number;
    correctionPoints: number;
    cursusLevel: number;
    isStaff: boolean;
    coalition: string | null;
    approvedProjects: Array<{ id: number; name: string; slug: string; finalMark: number | null }>;
    projectScores: Record<string, number>;
  };
  createdAt: string;
  updatedAt: string;
  lastLoginAt: string | null;
}

interface CharacterData {
  id: string;
  userId: string;
  name: string;
  className: string;
  str: number;
  dex: number;
  int: number;
  con: number;
  melee: number;
  ranged: number;
  magic: number;
  maxHP: number;
  currentHP: number;
  magicPoints: number;
  talents: string[];
  inventory: string[];
  spells: string[];
  createdAt: string;
  updatedAt: string;
}

type Row = [string, string | number | null | undefined];

function fmt(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toISOString().replace("T", " ").slice(0, 19);
}

function Block({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="m-block">
      <div className="m-block-title">{title}</div>
      <table className="m-table">
        <tbody>
          {rows.map(([k, v], i) => (
            <tr key={i}>
              <td className="m-key">{k}</td>
              <td className="m-val">{v ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function UserInfo() {
  const [account, setAccount] = useState<AccountData | null>(null);
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      const authUser = await getCurrentUser();
      if (!authUser) throw new Error("No session");
      const token = getToken();
      const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

      const [aRes, cRes] = await Promise.all([
        fetch(buildUrl(`/api/users/${authUser.id}`), { headers }),
        fetch(buildUrl(`/api/player/characters/by-user/${authUser.id}`), { headers }),
      ]);

      setAccount(aRes.ok ? await aRes.json() : null);
      const charData = cRes.ok ? await cRes.json() : [];
      setCharacters(Array.isArray(charData) ? charData : charData ? [charData] : []);
      setShowModal(true);
    } catch (err: any) {
      setError(err.message);
      alert("Error al obtener info. ¿Sesión activa?");
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => setShowModal(false);

  return (
    <>
      <button className="m-btn" onClick={handleClick} disabled={loading}>
        {loading ? "..." : "User Info"}
      </button>

      {showModal && (
        <div className="m-overlay" onClick={closeModal}>
          <div className="m-modal" onClick={(e) => e.stopPropagation()}>
            <button className="m-close" onClick={closeModal}>X</button>

            {error && <div className="m-block"><p>Error: {error}</p></div>}

            {/* ── ACCOUNTS_DB ── */}
            <div className="m-section-header">accounts_db (users service)</div>

            {account ? (
              <>
                <Block title="Identity" rows={[
                  ["id", account.id],
                  ["ftId", account.ftId],
                  ["login", account.login],
                  ["email", account.email],
                  ["imageUrl", account.imageUrl],
                ]} />

                <Block title="Profile Data (JSONB)" rows={[
                  ["firstName", account.profileData.firstName],
                  ["lastName", account.profileData.lastName],
                  ["displayName", account.profileData.displayName],
                  ["coalition", account.profileData.coalition],
                  ["cursusLevel", account.profileData.cursusLevel],
                  ["wallet", account.profileData.wallet],
                  ["correctionPoints", account.profileData.correctionPoints],
                  ["poolYear", account.profileData.poolYear],
                  ["poolMonth", account.profileData.poolMonth],
                  ["isStaff", String(account.profileData.isStaff)],
                ]} />

                {account.profileData.approvedProjects?.length > 0 && (
                  <Block
                    title={`Approved Projects (${account.profileData.approvedProjects.length})`}
                    rows={account.profileData.approvedProjects.map((p) => [
                      p.name,
                      p.finalMark != null ? p.finalMark : "—",
                    ])}
                  />
                )}

                <Block title="Timestamps" rows={[
                  ["createdAt", fmt(account.createdAt)],
                  ["updatedAt", fmt(account.updatedAt)],
                  ["lastLoginAt", fmt(account.lastLoginAt)],
                ]} />
              </>
            ) : (
              <div className="m-block"><p>No account data</p></div>
            )}

            {/* ── PLAYER_DB ── */}
            <div className="m-section-header">player_db (player service)</div>

            {characters.length > 0 ? (
              characters.map((character) => (
                <div key={character.id}>
                  <Block title={`Character — ${character.className}`} rows={[
                    ["id", character.id],
                    ["userId", character.userId],
                    ["name", character.name],
                    ["className", character.className],
                  ]} />

                  <Block title="Base Stats" rows={[
                    ["str", character.str],
                    ["dex", character.dex],
                    ["int", character.int],
                    ["con", character.con],
                  ]} />

                  <Block title="Derived Stats" rows={[
                    ["melee", character.melee],
                    ["ranged", character.ranged],
                    ["magic", character.magic],
                    ["maxHP", character.maxHP],
                    ["currentHP", character.currentHP],
                    ["magicPoints", character.magicPoints],
                  ]} />

                  <Block title="Inventory (JSONB)" rows={
                    character.inventory.length > 0
                      ? character.inventory.map((item, i) => [`[${i}]`, item])
                      : [["—", "empty"]]
                  } />

                  <Block title="Talents (JSONB)" rows={
                    character.talents.length > 0
                      ? character.talents.map((t, i) => [`[${i}]`, t])
                      : [["—", "empty"]]
                  } />

                  <Block title="Spells (JSONB)" rows={
                    character.spells.length > 0
                      ? character.spells.map((s, i) => [`[${i}]`, s])
                      : [["—", "empty"]]
                  } />

                  <Block title="Timestamps" rows={[
                    ["createdAt", fmt(character.createdAt)],
                    ["updatedAt", fmt(character.updatedAt)],
                  ]} />
                </div>
              ))
            ) : (
              <div className="m-block"><p>No character data</p></div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

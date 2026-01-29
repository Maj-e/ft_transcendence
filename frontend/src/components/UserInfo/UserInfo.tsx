import { useState } from "react";
import { getCurrentUser } from "../../lib/auth";
import "./UserInfo.css";

interface RpgStats {
  strength: number;
  intelligence: number;
  charisma: number;
  luck: number;
  experience: number;
  level: number;
}

interface FtUserData {
  id: number;
  login: string;
  email: string;
  firstName: string;
  lastName: string;
  displayName: string;
  imageUrl: string | null;
  poolYear: string | null;
  poolMonth: string | null;
  wallet: number;
  correctionPoints: number;
  cursusLevel: number;
  isStaff: boolean;
}

interface UserData {
  id: string;
  login: string;
  displayName: string;
  imageUrl: string | null;
  role: string;
  rpgStats: RpgStats;
  ftData: FtUserData;
}

export default function UserInfo() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    try {
      const userData = await getCurrentUser();
      setUser(userData);
      setShowModal(true);
    } catch (error) {
      console.error("Error fetching user:", error);
      alert("Error al obtener información del usuario. ¿Has iniciado sesión?");
    } finally {
      setLoading(false);
    }
  };

  const closeModal = () => {
    setShowModal(false);
  };

  return (
    <>
      <button 
        className="user-info-btn" 
        onClick={handleClick}
        disabled={loading}
      >
        {loading ? "Cargando..." : "User Info"}
      </button>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            
            {user ? (
              <>
                <div className="user-header">
                  {user.imageUrl && (
                    <img 
                      src={user.imageUrl} 
                      alt={user.displayName} 
                      className="user-avatar"
                    />
                  )}
                  <div className="user-basic">
                    <h2>{user.displayName}</h2>
                    <p className="user-login">@{user.login}</p>
                    <span className={`user-role role-${user.role.toLowerCase()}`}>
                      {user.role}
                    </span>
                  </div>
                </div>

                <div className="info-sections">
                  {/* Datos de 42 */}
                  <section className="info-section">
                    <h3>📊 Datos de 42</h3>
                    <div className="info-grid">
                      <div className="info-item">
                        <span className="label">Email</span>
                        <span className="value">{user.ftData.email}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Piscina</span>
                        <span className="value">
                          {user.ftData.poolMonth} {user.ftData.poolYear}
                        </span>
                      </div>
                      <div className="info-item">
                        <span className="label">Nivel Cursus</span>
                        <span className="value">{user.ftData.cursusLevel.toFixed(2)}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Wallet</span>
                        <span className="value">₳ {user.ftData.wallet}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Correction Points</span>
                        <span className="value">{user.ftData.correctionPoints}</span>
                      </div>
                      <div className="info-item">
                        <span className="label">Staff</span>
                        <span className="value">{user.ftData.isStaff ? "Sí" : "No"}</span>
                      </div>
                    </div>
                  </section>

                  {/* RPG Stats */}
                  <section className="info-section">
                    <h3>⚔️ RPG Stats</h3>
                    <p className="stats-note">
                      Calculados desde tus datos de 42
                    </p>
                    <div className="rpg-stats">
                      <div className="stat-bar">
                        <span className="stat-name">💪 Strength</span>
                        <div className="stat-bar-bg">
                          <div 
                            className="stat-bar-fill strength" 
                            style={{ width: `${(user.rpgStats.strength / 20) * 100}%` }}
                          />
                        </div>
                        <span className="stat-value">{user.rpgStats.strength}</span>
                      </div>
                      <div className="stat-bar">
                        <span className="stat-name">🧠 Intelligence</span>
                        <div className="stat-bar-bg">
                          <div 
                            className="stat-bar-fill intelligence" 
                            style={{ width: `${(user.rpgStats.intelligence / 20) * 100}%` }}
                          />
                        </div>
                        <span className="stat-value">{user.rpgStats.intelligence}</span>
                      </div>
                      <div className="stat-bar">
                        <span className="stat-name">✨ Charisma</span>
                        <div className="stat-bar-bg">
                          <div 
                            className="stat-bar-fill charisma" 
                            style={{ width: `${(user.rpgStats.charisma / 20) * 100}%` }}
                          />
                        </div>
                        <span className="stat-value">{user.rpgStats.charisma}</span>
                      </div>
                      <div className="stat-bar">
                        <span className="stat-name">🍀 Luck</span>
                        <div className="stat-bar-bg">
                          <div 
                            className="stat-bar-fill luck" 
                            style={{ width: `${(user.rpgStats.luck / 20) * 100}%` }}
                          />
                        </div>
                        <span className="stat-value">{user.rpgStats.luck}</span>
                      </div>
                    </div>
                    <div className="rpg-level">
                      <span>Level {user.rpgStats.level}</span>
                      <span>XP: {user.rpgStats.experience}</span>
                    </div>
                  </section>
                </div>
              </>
            ) : (
              <div className="no-user">
                <p>No hay sesión activa</p>
                <p>Por favor, inicia sesión primero</p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

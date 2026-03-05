import React, { useState, useEffect } from "react";
import HeroModelViewer from "./HeroModelViewer";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../../lib/api";
import { getCurrentUser } from "../../lib/auth";

export default function BaseClassSelector() {
  const [baseClasses, setBaseClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    getCurrentUser().then(u => setUserId(u?.id ?? null));
  }, []);

  useEffect(() => {
    fetch('/src/pages/Heroes/characterClasses.json')
      .then(res => res.json())
      .then(data => {
        setBaseClasses(data);
        setLoading(false);
      })
      .catch(err => {
        setError("Failed to load base classes");
        setLoading(false);
      });
  }, []);

  const handleSelect = (className: string) => {
    setSelectedClass(className);
    setName("");
    setSubmitError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !selectedClass) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (userId) headers["x-user-id"] = userId;
      const res = await apiFetch("/api/player/me/characters", {
        method: "POST",
        headers,
        body: JSON.stringify({ name, className: selectedClass })
      });
      if (!res.ok) throw new Error("Failed to create character");
      const data = await res.json();
      // Redirect to HeroDetails page for the new character
      navigate(`/heroes/${data.id}`);
    } catch (err: any) {
      setSubmitError(err.message || "Unknown error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p className="text-gray-400">Loading base classes...</p>;
  if (error) return <p className="text-red-400">{error}</p>;

  return (
    <div className="mb-12 relative z-10">
      <h2 className="text-2xl font-bold mb-4">Choose a Base Class</h2>
      {!selectedClass ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
          {baseClasses.map(cls => (
            <div key={cls.className} className="flex relative z-10 flex-col items-center bg-gray-800 rounded-lg p-6 shadow-lg cursor-pointer hover:bg-gray-700 transition" onClick={() => handleSelect(cls.className)}>
              <HeroModelViewer classType={cls.className} />
              <div className="mt-4 w-full">
                <h3 className="text-xl font-bold mb-2 capitalize text-center">{cls.className}</h3>
                <ul className="text-sm text-gray-300 mb-2">
                  <li>STR: {cls.str}</li>
                  <li>DEX: {cls.dex}</li>
                  <li>CON: {cls.con}</li>
                  <li>INT: {cls.int}</li>
                  <li>Melee: {cls.melee}</li>
                  <li>Ranged: {cls.ranged}</li>
                  <li>Magic: {cls.magic}</li>
                  {cls.maxTalentPoints && <li>Max Talent Points: {cls.maxTalentPoints}</li>}
                  {cls.maxMagicPoints && <li>Max Magic Points: {cls.maxMagicPoints}</li>}
                  <li>Equipment: {cls.maxEquippedItems} items, {cls.maxEquippedWeapons} weapons, {cls.maxEquippedSpells} spells, {cls.maxEquippedTalents} talents</li>
                </ul>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <form className="relative flex flex-col items-center mt-8" onSubmit={handleSubmit}>
          <div className="relative z-0">
            <HeroModelViewer classType={selectedClass} />
          </div>
          <h3 className="relative z-10 text-xl font-bold mb-4 capitalize text-center">{selectedClass}</h3>
          <input
            type="text"
            className="relative z-10 px-4 py-2 rounded bg-gray-900 text-white border border-gray-700 mb-4 w-64 text-center"
            placeholder="Enter character name"
            value={name}
            onChange={e => setName(e.target.value)}
            disabled={submitting}
            required
          />
          <button
            type="submit"
            className="relative z-10 px-6 py-2 bg-green-500 hover:bg-green-600 text-white font-bold rounded transition shadow"
            disabled={submitting || !name}
          >
            {submitting ? "Creating..." : "Create Character"}
          </button>
          {submitError && <p className="text-red-400 mt-2">{submitError}</p>}
          <button
            type="button"
            className="relative z-10 mt-4 text-gray-400 underline"
            onClick={() => setSelectedClass(null)}
            disabled={submitting}
          >
            Back to class selection
          </button>
        </form>
      )}
    </div>
  );
}

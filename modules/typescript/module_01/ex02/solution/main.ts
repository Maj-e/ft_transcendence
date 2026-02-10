// Exercise 02 — The Sacred Enumeration (Solution)

// 1. Numeric enum
enum CharacterClass {
  Fighter,
  Mage,
  Ranger,
  Rogue,
  Barbarian,
}

// 2. String enum
enum SpellSchool {
  Fire = "fire",
  Ice = "ice",
  Lightning = "lightning",
  Arcane = "arcane",
  Heal = "heal",
}

// 3. String enum
enum GamePhase {
  Lobby = "lobby",
  CharacterSelect = "character_select",
  Battle = "battle",
  GameOver = "game_over",
}

// 4. String enum
enum EquipmentSlot {
  MainHand = "mainHand",
  OffHand = "offHand",
  Armor = "armor",
  Ring = "ring",
  Amulet = "amulet",
}

// 5. Phase message function
function getPhaseMessage(phase: GamePhase): string {
  switch (phase) {
    case GamePhase.Lobby:
      return "Waiting for players...";
    case GamePhase.CharacterSelect:
      return "Choose your hero!";
    case GamePhase.Battle:
      return "Fight!";
    case GamePhase.GameOver:
      return "Victory or defeat!";
  }
}

// --- Output ---

console.log("=== Character Classes ===");
console.log(`${CharacterClass.Fighter}: Fighter`);
console.log(`${CharacterClass.Mage}: Mage`);
console.log(`${CharacterClass.Ranger}: Ranger`);
console.log(`${CharacterClass.Rogue}: Rogue`);
console.log(`${CharacterClass.Barbarian}: Barbarian`);

console.log("=== Spell Schools ===");
console.log(`${SpellSchool.Fire}: Fire`);
console.log(`${SpellSchool.Ice}: Ice`);
console.log(`${SpellSchool.Lightning}: Lightning`);
console.log(`${SpellSchool.Arcane}: Arcane`);
console.log(`${SpellSchool.Heal}: Healing`);

console.log("=== Game Phase ===");
let currentPhase: GamePhase = GamePhase.Lobby;
console.log(`Current phase: ${currentPhase}`);
console.log(`Phase is: ${getPhaseMessage(currentPhase)}`);

currentPhase = GamePhase.CharacterSelect;
console.log(`Transitioning to: ${currentPhase}`);
console.log(`Phase is: ${getPhaseMessage(currentPhase)}`);

currentPhase = GamePhase.Battle;
console.log(`Transitioning to: ${currentPhase}`);
console.log(`Phase is: ${getPhaseMessage(currentPhase)}`);

currentPhase = GamePhase.GameOver;
console.log(`Transitioning to: ${currentPhase}`);
console.log(`Phase is: ${getPhaseMessage(currentPhase)}`);

// 6. Equipment Record
const equipment: Record<EquipmentSlot, string> = {
  [EquipmentSlot.MainHand]: "Flamebrand",
  [EquipmentSlot.OffHand]: "Tower Shield",
  [EquipmentSlot.Armor]: "Dragon Scale Mail",
  [EquipmentSlot.Ring]: "Ring of Strength",
  [EquipmentSlot.Amulet]: "empty",
};

console.log("=== Equipment Slots ===");
console.log("Aldric's Equipment:");
for (const [slot, item] of Object.entries(equipment)) {
  console.log(`  ${slot}: ${item}`);
}

// 7. Reverse mapping (only works on numeric enums)
console.log("=== Enum Reverse Mapping ===");
console.log(`CharacterClass[0] = ${CharacterClass[0]}`);
console.log(`CharacterClass[2] = ${CharacterClass[2]}`);
console.log(`CharacterClass["Fighter"] = ${CharacterClass["Fighter"]}`);

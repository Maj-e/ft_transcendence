// Exercise 00 — The Immutable Artifact (Solution)

interface Artifact {
  readonly id: number;
  readonly name: string;
  readonly category: string;
  enchantment?: string;
  charges?: number;
}

interface HeroProfile {
  readonly id: string;
  readonly name: string;
  title: string;
  nickname?: string;
  guild?: string;
}

const artifacts: Artifact[] = [
  { id: 1, name: "Excalibur", category: "Legendary Sword", enchantment: "Holy Fire" },
  { id: 2, name: "Staff of Wisdom", category: "Ancient Staff", enchantment: "Arcane Insight", charges: 10 },
  { id: 3, name: "Iron Shield", category: "Common Shield" },
];

const heroes: HeroProfile[] = [
  { id: "HUMAN-001", name: "Aldric", title: "Dragon Slayer", nickname: "The Brave", guild: "Order of the Silver Dawn" },
  { id: "ELF-042", name: "Lyra", title: "Archmage" },
];

console.log("=== Artifact Registry ===");
for (const artifact of artifacts) {
  console.log(`[${String(artifact.id).padStart(3, "0")}] ${artifact.name} — ${artifact.category}`);
  console.log(`  Enchantment: ${artifact.enchantment ?? "none"}`);
  console.log(`  Charges: ${artifact.charges ?? "unlimited"}`);
}

for (const hero of heroes) {
  console.log("=== Hero Profile ===");
  console.log(`${hero.name} [${hero.id}]`);
  console.log(`Title: ${hero.title}`);
  console.log(`Nickname: ${hero.nickname ?? "none"}`);
  console.log(`Guild: ${hero.guild ?? "none"}`);
}

// These would cause compile errors if uncommented:
// artifacts[0].name = "Broken Sword";  // ❌ Cannot assign to 'name' because it is a read-only property
// heroes[0].id = "HUMAN-999";          // ❌ Cannot assign to 'id' because it is a read-only property

console.log("=== Readonly Test ===");
console.log("Cannot modify artifact.name — readonly property!");
console.log("Cannot modify hero.id — readonly property!");

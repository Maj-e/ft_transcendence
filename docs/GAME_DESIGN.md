# 🎮 Game Design Document --- Sistema de Combate RPG (42)

## 1) Filosofía del sistema

-   Números pequeños\
-   Tiradas siempre relevantes\
-   Progresión ligada a progreso real en 42\
-   PvP tipo battle royale\
-   Especialización \> inflación

------------------------------------------------------------------------

## 2) Entidades

### Stats

-   STR (Fuerza)
-   DEX (Destreza)
-   CON (Constitución)
-   INT (Inteligencia)

### Skills

-   Melee
-   Ranged
-   Magic

------------------------------------------------------------------------

## 3) Rangos

**Stats** - MVP: 1--10\
- Inicial: 5

**Skills** - MVP: 0--5

------------------------------------------------------------------------

## 4) Modificadores

Stat_Mod = Stat - 5

------------------------------------------------------------------------

## 5) Vida

MaxHP = 15 + (CON \* 2)

------------------------------------------------------------------------

## 6) Defensa

ArmorClass = 10 + DEX_Mod + Bonuses

> DEX_Mod usa DEX efectivo (base + bonuses de talentos/items).

------------------------------------------------------------------------

## 7) Ataque

MeleeAttack = Melee + STR_Mod\
RangedAttack = Ranged + DEX_Mod\
MagicAttack = Magic + INT_Mod

------------------------------------------------------------------------

## 8) Tirada de ataque

1d20 + AttackValue \>= ArmorClass

-   1 natural → fallo\
-   20 natural → impacto

------------------------------------------------------------------------

## 9) Daño

1d6 + Stat_Mod

------------------------------------------------------------------------

## 10) Movimiento

Movement = 6 + DEX_Mod

------------------------------------------------------------------------

## 11) Iniciativa

Initiative = DEX_Mod

------------------------------------------------------------------------

## 12) Clases Iniciales

### Knight

STR 7\
DEX 5\
CON 7\
INT 4\
Melee 2

### Ranger

STR 5\
DEX 7\
CON 5\
INT 5\
Ranged 2

### Rogue

STR 5\
DEX 8\
CON 4\
INT 5\
Melee 1\
Ranged 1

### Mage

STR 4\
DEX 5\
CON 4\
INT 8\
Magic 2

### Barbarian

STR 8\
DEX 5\
CON 6\
INT 3\
Melee 3

------------------------------------------------------------------------

## 13) Progreso 42 → Puntos

Puntos = 2 + floor((nota - 80) / 10)

------------------------------------------------------------------------

## 14) Proyectos estimados

≈ 24 proyectos Common Core

-   Mínimo: 48 puntos\
-   Medio: 96 puntos\
-   Excelente: 144 puntos

------------------------------------------------------------------------

## 15) Coste de mejoras

+1 Stat = 1 punto\
+1 Skill = 1 punto

Límites:

Stat \<= 10\
Skill \<= 5

------------------------------------------------------------------------

## 16) Límites de seguridad

-   Ataque \<= 15\
-   AC \<= 20

------------------------------------------------------------------------

## 17) Orden de implementación

1)  BaseClass\
2)  Clases\
3)  Combate\
4)  Progresión\
5)  Equipo\
6)  Talentos

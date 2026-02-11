export type LobbyStatus =
    | "waiting"
    | "in-game"
    | "finished";

export interface LobbyPlayer {
    id: string;
    name: string;
    characterId?: string;
    ready: boolean;
}
import { Stats } from "../models/Character";

export function cloneStats(stats: Stats): Stats {
    return { ...stats };
}

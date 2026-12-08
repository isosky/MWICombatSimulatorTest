export function createAdditionalGuildShrineBuffs(guildShrine = {}) {
    const buffs = [];
    const scholarLevel = Number(guildShrine.scholar) || 0;
    const rarityLevel = Number(guildShrine.rarity) || 0;

    if (scholarLevel > 0) {
        buffs.push({
            uniqueHrid: "/buff_uniques/scholar_guild_buff",
            typeHrid: "/buff_types/wisdom",
            ratioBoost: 0,
            ratioBoostLevelBonus: 0,
            flatBoost: 0.005 * scholarLevel,
            flatBoostLevelBonus: 0,
            startTime: "0001-01-01T00:00:00Z",
            duration: 0,
        });
    }

    if (rarityLevel > 0) {
        buffs.push({
            uniqueHrid: "/buff_uniques/rarity_guild_buff",
            typeHrid: "/buff_types/rare_find",
            ratioBoost: 0.015 * rarityLevel,
            ratioBoostLevelBonus: 0,
            flatBoost: 0,
            flatBoostLevelBonus: 0,
            startTime: "0001-01-01T00:00:00Z",
            duration: 0,
        });
    }

    return buffs;
}

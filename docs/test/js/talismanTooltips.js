(function () {
    const specialStatKeys = new Set([
        "weaken", "fury", "parry", "mayhem", "pierce", "curse", "ripple",
        "bloom", "blaze", "smite", "shatter", "overkill", "echo", "fortify",
        "consistency",
    ]);

    function localized(key, english, chinese) {
        return i18next.language?.startsWith("zh") ? chinese : english;
    }

    function statDescription(statKey) {
        const zh = i18next.language?.startsWith("zh");
        if (statKey.includes("accuracy")) {
            return localized(statKey, "Increases hit chance for this combat style.", "提高对应战斗类型的攻击命中率。");
        }
        if (statKey.endsWith("_damage")) {
            return localized(statKey, "Increases the maximum damage of this combat style.", "提高对应战斗类型的最大伤害。");
        }
        if (statKey.endsWith("_evasion")) {
            return localized(statKey, "Increases the chance to evade attacks of this combat style.", "提高对应战斗类型的闪避率。");
        }
        if (statKey === "elemental_amplify") {
            return localized(statKey, "Increases water, nature, and fire damage.", "提高水、自然和火系伤害。");
        }
        if (statKey.endsWith("_amplify")) {
            return localized(statKey, "Increases damage of the corresponding element.", "提高对应元素类型的伤害。");
        }
        if (statKey === "elemental_resistance") {
            return localized(statKey, "Increases water, nature, and fire resistance.", "提高水、自然和火系抗性。");
        }
        if (statKey.endsWith("_resistance") || statKey === "armor") {
            return localized(statKey, "Reduces damage of the corresponding type.", "降低对应类型受到的伤害。");
        }
        if (statKey === "elemental_penetration") {
            return localized(statKey, "Ignores part of all elemental resistances.", "穿透部分水、自然和火系抗性。");
        }
        if (statKey.endsWith("_penetration")) {
            return localized(statKey, "Ignores part of the corresponding resistance.", "穿透部分对应类型的抗性或护甲。");
        }
        if (statKey === "thorns") {
            return localized(statKey, "Reflects defensive damage when attacked, using physical or elemental thorns.", "被攻击时根据物理或元素荆棘反射防御伤害。");
        }
        if (statKey === "ability_haste") {
            return localized(statKey, "Reduces ability cooldowns.", "减少战斗技能冷却时间。");
        }
        if (statKey === "cast_speed") {
            return localized(statKey, "Increases ability casting speed.", "提高战斗技能施法速度。");
        }
        if (statKey === "attack_speed") {
            return localized(statKey, "Increases auto-attack speed.", "提高自动攻击速度。");
        }
        if (statKey === "max_hitpoints" || statKey === "max_manapoints") {
            return localized(statKey, "Increases the corresponding maximum resource.", "提高对应资源的最大值。");
        }
        if (statKey.endsWith("_experience")) {
            return localized(statKey, "Increases experience gained by the corresponding skill.", "提高对应技能获得的经验。");
        }
        return zh
            ? "提高该符石词条对应的战斗属性。"
            : "Increases the combat stat represented by this modifier.";
    }

    function getDescription(row) {
        const select = row.querySelector("td select");
        if (!select?.value) {
            return localized("empty", "Select a talisman modifier to show its effect.", "选择符石词条后可查看效果说明。");
        }

        const modifierName = select.options[select.selectedIndex]?.textContent || select.value;
        const statKey = select.value.split("/").pop();
        const value = row.cells[2]?.querySelector(".talisman-modifier-value")?.textContent?.trim()
            || row.cells[2]?.textContent?.trim()
            || "";
        const displayValue = value && value !== "未生效"
            ? value
            : localized("modifierValue", "the modifier value", "当前符石属性值");
        let description;

        if (specialStatKeys.has(statKey)) {
            description = i18next.t(`equipmentStatsText.${statKey}`, {
                value: displayValue,
                maxHitpoints: "10,000",
                defaultValue: statDescription(statKey),
            });
        } else {
            description = statDescription(statKey);
            if (value && value !== "未生效") {
                description = `${localized("value", "Current bonus", "当前加成")}: ${value}。${description}`;
            }
        }

        return description.startsWith(`${modifierName}:`)
            ? description
            : `${modifierName}: ${description}`;
    }

    function updateRow(row) {
        const valueCell = row.cells[2];
        const select = row.querySelector("td select");
        if (!valueCell || !select?.value) {
            const oldInfo = valueCell?.querySelector(".talisman-modifier-info");
            if (oldInfo) {
                const value = valueCell.querySelector(".talisman-modifier-value")?.textContent ?? "";
                valueCell.textContent = value;
            }
            return;
        }
        if (valueCell.querySelector(".talisman-modifier-info")) return;

        const existingText = valueCell.textContent;
        const value = document.createElement("span");
        value.className = "talisman-modifier-value";
        value.textContent = existingText;
        const info = document.createElement("span");
        info.className = "talisman-modifier-info";
        info.textContent = "ⓘ";
        info.tabIndex = 0;
        info.setAttribute("role", "note");
        info.setAttribute("aria-label", getDescription(row));
        info.title = getDescription(row);
        valueCell.replaceChildren(value, info);
    }

    function updateAllRows() {
        document.querySelectorAll("#talismanModifierRows tr").forEach((row) => {
            updateRow(row);
            const info = row.querySelector(".talisman-modifier-info");
            if (info) {
                const description = getDescription(row);
                info.title = description;
                info.setAttribute("aria-label", description);
            }
        });
    }

    function init() {
        const tableBody = document.getElementById("talismanModifierRows");
        if (!tableBody) return;

        tableBody.addEventListener("change", () => setTimeout(updateAllRows, 0));
        const observer = new MutationObserver(() => setTimeout(updateAllRows, 0));
        observer.observe(tableBody, { childList: true, subtree: true });
        window.i18next?.on("languageChanged", updateAllRows);
        updateAllRows();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();

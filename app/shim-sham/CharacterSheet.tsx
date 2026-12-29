"use client";

import { useCallback, useMemo, useState } from "react";
import { restPatch } from "@/lib/shim-sham/rules/runtime-reset";
import type { SheetPatch } from "@/lib/shim-sham/rules/patch";
import { useCharacterSheet } from "./hooks/useCharacterSheet";
import { deriveSheetViewModel } from "@/lib/shim-sham/sheet/sheet-view-model";
import { useSheetNotes } from "./hooks/useSheetNotes";
import { useSheetSave } from "./hooks/useSheetSave";
import { RollProvider, type CharmedLifeOptions } from "./context/RollContext";
import { hasCharmedLife } from "@/lib/shim-sham/rules/charmed-life";
import { UnlockGate } from "./components/UnlockGate";
import { formatRollSummary, type RollResult } from "@/lib/shim-sham/sheet/roll";
import { SHIM_SHAM_CONSUMABLES } from "@/lib/shim-sham/data/inventory";
import type { StrikeRollResult } from "@/lib/shim-sham/rules/strike-roll";
import { drawWeaponStrikePatch } from "@/lib/shim-sham/data/weapon-carry";
import { projectileMagazineKey } from "@/lib/shim-sham/rules/projectile-ammo";
import { appendSessionLogLine } from "@/lib/shim-sham/sheet/session-log";
import {
  DEFAULT_STRIKES_OPEN,
  type StrikesOpenOptions,
} from "@/lib/shim-sham/rules/strike-open-options";
import type { Panel } from "./types";
import { CharacterSheetView } from "./CharacterSheetView";
import { RestModal } from "./components/panels/RestModal";

export default function CharacterSheet() {
  const { sheet, kvConfigured, loading, needsUnlock, error, save, retryLoad } =
    useCharacterSheet();
  const [panel, setPanel] = useState<Panel>(null);
  const [strikesOpen, setStrikesOpen] = useState(false);
  const [strikesOpenOptions, setStrikesOpenOptions] =
    useState<StrikesOpenOptions>(DEFAULT_STRIKES_OPEN);
  const [areaWeaponsOpen, setAreaWeaponsOpen] = useState(false);
  const [hpDeltaInput, setHpDeltaInput] = useState("");
  const [creditInput, setCreditInput] = useState("");
  const [restOpen, setRestOpen] = useState(false);

  const {
    notesDraft,
    setNotesDraft,
    notesFocused,
    notesDraftRef,
    runtimeNotesRef,
  } = useSheetNotes(sheet?.runtime.notes);

  const saveSheet = useSheetSave(
    sheet,
    save,
    notesDraftRef,
    runtimeNotesRef,
    setNotesDraft,
  );

  const vm = useMemo(() => (sheet ? deriveSheetViewModel(sheet) : null), [sheet]);

  const level = sheet?.runtime.level;
  const inEncounter = sheet?.runtime.encounter ?? false;
  const charmedLife = useMemo<CharmedLifeOptions>(
    () => ({
      available: level != null && hasCharmedLife(level),
      inEncounter,
      onGainPanache: () => void saveSheet({ panache: true }),
    }),
    [level, inEncounter, saveSheet],
  );

  const handleRollResult = useCallback(
    (result: RollResult) => {
      const logLine = formatRollSummary(result);
      const nextNotes = appendSessionLogLine(notesDraftRef.current, logLine);
      notesDraftRef.current = nextNotes;
      runtimeNotesRef.current = nextNotes;
      setNotesDraft(nextNotes);

      const body: SheetPatch = { notes: nextNotes };
      if (result.kind === "check" && result.endsCover) {
        body.cover = "none";
      }
      void saveSheet(body);
    },
    [notesDraftRef, runtimeNotesRef, saveSheet, setNotesDraft],
  );

  /** Costs of making the attack, whatever its result: cover, panache, ammo, drawing the weapon. */
  const handleStrikeAttack = useCallback(
    (attack: StrikeRollResult) => {
      const body: SheetPatch = { cover: "none" };
      if (attack.damageMode === "finisher") {
        body.panache = false;
      }
      if (vm) {
        const magazineKey = projectileMagazineKey(attack.strikeId);
        if (magazineKey) {
          body[magazineKey] = Math.max(0, vm.runtime[magazineKey] - 1);
        }
        if (strikesOpenOptions.quickDraw) {
          const drawPatch = drawWeaponStrikePatch(
            vm.runtime,
            SHIM_SHAM_CONSUMABLES,
            attack.strikeId,
          );
          if (drawPatch?.weaponCarry) {
            body.weaponCarry = drawPatch.weaponCarry;
          }
        }
      }
      void saveSheet(body);
    },
    [saveSheet, strikesOpenOptions.quickDraw, vm],
  );

  const applyHpDelta = useCallback(
    (sign: -1 | 1) => {
      if (!vm) return;
      const trimmed = hpDeltaInput.trim();
      const parsed = parseInt(trimmed, 10);
      const amount = trimmed === "" || Number.isNaN(parsed) || parsed <= 0 ? 1 : parsed;
      void saveSheet({
        action: "hp-delta",
        delta: sign * amount,
        currentHp: vm.currentHp,
        forceFieldHp: vm.runtime.forceFieldHp,
      });
      setHpDeltaInput("");
    },
    [hpDeltaInput, saveSheet, vm],
  );

  const handleRest = useCallback(() => setRestOpen(true), []);
  const closeRest = useCallback(() => setRestOpen(false), []);

  const confirmRest = useCallback(
    (music: boolean) => {
      setRestOpen(false);
      if (!sheet) return;
      void saveSheet(restPatch(sheet.runtime, music));
    },
    [saveSheet, sheet],
  );

  if (needsUnlock) {
    return <UnlockGate onUnlocked={retryLoad} />;
  }

  if (loading) {
    return (
      <main style={{ padding: "2rem", textAlign: "center" }}>
        <p>Loading Shim Sham…</p>
      </main>
    );
  }

  if (!sheet || !vm) {
    return (
      <main style={{ padding: "2rem", textAlign: "center" }}>
        <p>{error ?? "Character not found."}</p>
      </main>
    );
  }

  return (
    <RollProvider
      onRollResult={handleRollResult}
      onStrikeAttack={handleStrikeAttack}
      charmedLife={charmedLife}
    >
      <CharacterSheetView
        vm={vm}
        kvConfigured={kvConfigured}
        error={error}
        panel={panel}
        onPanelChange={setPanel}
        strikesOpen={strikesOpen}
        strikesOpenOptions={strikesOpenOptions}
        onStrikesOpenChange={setStrikesOpen}
        onStrikesOpenOptionsChange={setStrikesOpenOptions}
        areaWeaponsOpen={areaWeaponsOpen}
        onAreaWeaponsOpenChange={setAreaWeaponsOpen}
        hpDeltaInput={hpDeltaInput}
        onHpDeltaInputChange={setHpDeltaInput}
        creditInput={creditInput}
        onCreditInputChange={setCreditInput}
        notesDraft={notesDraft}
        onNotesDraftChange={setNotesDraft}
        notesFocusedRef={notesFocused}
        save={saveSheet}
        onRest={handleRest}
        onApplyHpDelta={applyHpDelta}
      />
      {restOpen ? (
        <RestModal
          level={sheet.runtime.level}
          conModifier={sheet.level.attributes.CON}
          onConfirm={confirmRest}
          onClose={closeRest}
        />
      ) : null}
    </RollProvider>
  );
}

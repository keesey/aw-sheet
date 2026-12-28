"use client";

import { useState, type ReactNode } from "react";
import type {
  CharacterSheet,
  Consumable,
  GearContainer,
  InventoryContainer,
  InventoryItem,
  RuntimeState,
} from "@/lib/types";
import {
  formatBulkUnits,
  isOverburdenedByBulk,
  normalizeAdHocItems,
} from "@/lib/shim-sham/data/bulk";
import { compareByName } from "@/lib/shim-sham/sort";
import {
  getEquipmentGroups,
  HIDEAWAY_LIMB_CAPACITY,
  HIDEAWAY_LIMB_ID,
  hideawayLimbRoomForItems,
  hideawayLimbBulk,
  hideawayLimbContents,
  inventoryCloudStorageBulk,
  SHIM_SHAM_AMMUNITION,
} from "@/lib/shim-sham/data/inventory";
import {
  adjustStowedConsumable,
  carriedConsumableCount,
  CLOUD_STORAGE_BOND_LEVEL,
  cloudStorageCapacity,
  CLOUD_STORAGE_FEAT_URL,
  CLOUD_STORAGE_PARTNER,
  isEquipmentInCloudStorage,
  isStowableEquipment,
  normalizeCloudStorage,
  stowedConsumableCount,
  toggleEquipmentInCloudStorage,
} from "@/lib/shim-sham/data/cloud-storage";
import { INVENTORY_CONTAINERS } from "@/lib/shim-sham/data/containers";
import {
  adHocItemContainer,
  equipmentContainer,
  UPGRADE_PARENT_ITEM,
} from "@/lib/shim-sham/data/inventory-containers";
import {
  drawStrikesForInventoryItemPatch,
  drawWeaponStrikePatch,
  dropWeaponStrikePatch,
  isAlwaysDrawnStrike,
  primaryStrikeIdForInventoryItem,
  sheatheWeaponStrikePatch,
} from "@/lib/shim-sham/data/weapon-carry";
import {
  adjustProjectileMagazine,
  type ProjectileMagazineKey,
} from "@/lib/shim-sham/rules/projectile-ammo";
import { aonAmmunition } from "@/lib/shim-sham/aon";
import { bulkToUnits } from "@/lib/shim-sham/data/bulk";
import type { SaveFn } from "../../types";
import { AonLink } from "../AonLink";
import { BottomPanel } from "../BottomPanel";
import { InventoryActionButton } from "../inventory/InventoryActionButton";
import { InventoryCounter } from "../inventory/InventoryCounter";
import { InventoryEquipmentItem } from "../inventory/InventoryEquipmentItem";
import { InventoryTabs, inventoryTabId, inventoryTabPanelId } from "../inventory/InventoryTabs";
import { AdHocItemForm } from "../inventory/AdHocItemForm";
import { AdHocItemsList } from "../inventory/AdHocItemsList";

const CHEM_TANK_MAX = 8;
const ZERO_PISTOL_ID = "zero-pistol-item";

/** Weapons with a built-in magazine: inventory item id → runtime field and capacity. */
const MAGAZINE_BY_ITEM_ID: Record<string, { key: ProjectileMagazineKey; max: number }> = {
  "breaching-gun-item": {
    key: "breachingGunMagazine",
    max: SHIM_SHAM_AMMUNITION.breachingGun.magazineMax,
  },
  "crossbolter-item": {
    key: "crossbolterMagazine",
    max: SHIM_SHAM_AMMUNITION.crossbolter.magazineMax,
  },
};

const CONTAINER_LABEL = Object.fromEntries(
  INVENTORY_CONTAINERS.map((container) => [container.id, container.label]),
) as Record<InventoryContainer, string>;

type Section = { id: string; title: string; rows: ReactNode[] };

function InventorySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="inventory-section stat-card">
      <div className="action-group-title">{title}</div>
      {children}
    </section>
  );
}

/** Where each remaining unit of a consumable is. */
function consumableSplit(
  consumable: Consumable,
  runtime: RuntimeState,
  catalog: Consumable[],
  hideaway: Record<string, number>,
): Record<InventoryContainer, number> {
  const cloud = normalizeCloudStorage(runtime, catalog);
  const carried = carriedConsumableCount(consumable, runtime, cloud);
  const inHideaway = hideaway[consumable.id] ?? 0;
  return {
    held: 0,
    worn: 0,
    stowed: carried - inHideaway,
    hideaway: inHideaway,
    cloud: stowedConsumableCount(cloud, consumable.id),
    dropped: 0,
  };
}

export function InventoryPanel({
  data,
  runtime,
  strModifier,
  inventoryBulk,
  inventoryBulkMax,
  bulkBarPct,
  bulkBarFillColor,
  save,
  onClose,
}: {
  data: CharacterSheet["static"];
  runtime: CharacterSheet["runtime"];
  strModifier: number;
  inventoryBulk: number;
  inventoryBulkMax: number;
  bulkBarPct: number;
  bulkBarFillColor: string;
  save: SaveFn;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<InventoryContainer>("held");
  const [adHocContainer, setAdHocContainer] = useState<InventoryContainer>("held");
  const selectTab = (container: InventoryContainer) => {
    setTab(container);
    setAdHocContainer(container);
  };

  const catalog = data.consumableCatalog;
  const cloudBulk = inventoryCloudStorageBulk(data.inventory, catalog, runtime);
  const cloudBulkMax = cloudStorageCapacity(CLOUD_STORAGE_BOND_LEVEL);
  const hideaway = hideawayLimbContents(catalog, runtime);
  // Light items in the Hideaway Limb (10 L = 1 Bulk).
  const hideawayLight = Math.round(hideawayLimbBulk(catalog, runtime) * 10);
  const adHocItems = normalizeAdHocItems(runtime.adHocItems);
  const hideawayLimbUrl = data.inventory.find((item) => item.id === HIDEAWAY_LIMB_ID)?.url;
  const overburdened = isOverburdenedByBulk(inventoryBulk, strModifier);

  const toggleCloud = (itemId: string) =>
    void save((runtime) => {
      const cloud = normalizeCloudStorage(runtime, catalog);
      const wasInCloud = isEquipmentInCloudStorage(cloud, itemId);
      const cloudStorage = toggleEquipmentInCloudStorage(cloud, itemId);
      if (wasInCloud && !isEquipmentInCloudStorage(cloudStorage, itemId)) {
        // Gear leaving Cloud Storage arrives drawn.
        const item = data.inventory.find((candidate) => candidate.id === itemId);
        return {
          cloudStorage,
          ...drawStrikesForInventoryItemPatch({ ...runtime, cloudStorage }, catalog, itemId),
          ...(item?.equipmentGroup === "adventuring-gear"
            ? { gearContainer: { ...runtime.gearContainer, [itemId]: "held" as const } }
            : {}),
        };
      }
      return { cloudStorage };
    });

  const carryPatch =
    (
      strikeId: string,
      patch: typeof drawWeaponStrikePatch,
    ) =>
    () =>
      void save((runtime) => patch(runtime, catalog, strikeId) ?? {});

  const moveGear = (itemId: string, to: GearContainer) =>
    void save((runtime) => ({ gearContainer: { ...runtime.gearContainer, [itemId]: to } }));

  /** Draw, stow (to normal stowage or the Hideaway Limb) and wear adventuring gear. */
  const gearButtons = (item: InventoryItem, container: InventoryContainer): ReactNode[] => {
    if (item.equipmentGroup !== "adventuring-gear") return [];
    if (container === "cloud" || container === "dropped") return [];
    const buttons: ReactNode[] = [];
    if (container === "held") {
      const fitsInLimb = bulkToUnits(item.bulk) <= hideawayLimbRoomForItems(runtime);
      buttons.push(
        <InventoryActionButton
          key="stow"
          kind="single"
          label="Stow"
          title="Stow on your person (Interact)"
          onClick={() => moveGear(item.id, "stowed")}
        />,
        <InventoryActionButton
          key="limb"
          kind="single"
          label="Limb"
          title={
            fitsInLimb
              ? "Stow in the Hideaway Limb (Interact)"
              : "The Hideaway Limb has no room for this"
          }
          disabled={!fitsInLimb}
          onClick={() => moveGear(item.id, "hideaway")}
        />,
      );
    } else {
      buttons.push(
        <InventoryActionButton
          key="draw"
          kind="single"
          label="Draw"
          title="Draw (Interact)"
          onClick={() => moveGear(item.id, "held")}
        />,
      );
    }
    if (item.wearable && container !== "worn") {
      buttons.push(
        <InventoryActionButton
          key="wear"
          kind="single"
          label="Wear"
          title="Wear (Interact)"
          onClick={() => moveGear(item.id, "worn")}
        />,
      );
    }
    return buttons;
  };

  const equipmentControls = (item: InventoryItem, container: InventoryContainer): ReactNode => {
    const buttons: ReactNode[] = gearButtons(item, container);
    const strikeId = UPGRADE_PARENT_ITEM[item.id] ? null : primaryStrikeIdForInventoryItem(item.id);
    if (strikeId && !isAlwaysDrawnStrike(strikeId)) {
      if (container === "stowed") {
        buttons.push(
          <InventoryActionButton
            key="draw"
            kind="single"
            label="Draw"
            title="Draw (Interact)"
            onClick={carryPatch(strikeId, drawWeaponStrikePatch)}
          />,
        );
      } else if (container === "held") {
        buttons.push(
          <InventoryActionButton
            key="sheathe"
            kind="single"
            label="Sheathe"
            title="Sheathe (Interact)"
            onClick={carryPatch(strikeId, sheatheWeaponStrikePatch)}
          />,
          <InventoryActionButton
            key="drop"
            kind="free"
            label="Drop"
            title="Drop (Release)"
            onClick={carryPatch(strikeId, dropWeaponStrikePatch)}
          />,
        );
      } else if (container === "dropped") {
        buttons.push(
          <InventoryActionButton
            key="pick-up"
            kind="single"
            label="Pick Up"
            title="Pick up and draw (Interact)"
            onClick={carryPatch(strikeId, drawWeaponStrikePatch)}
          />,
        );
      }
    }
    if (isStowableEquipment(item.id) && container !== "dropped") {
      buttons.push(
        container === "cloud" ? (
          <InventoryActionButton
            key="cloud"
            kind="double"
            label="Get"
            title="Retrieve from Cloud Storage (2 Interact actions in play)"
            onClick={() => toggleCloud(item.id)}
          />
        ) : (
          <InventoryActionButton
            key="cloud"
            kind="single"
            label="Cloud"
            title="Stow in Cloud Storage (Interact)"
            onClick={() => toggleCloud(item.id)}
          />
        ),
      );
    }
    return buttons.length > 0 ? buttons : null;
  };

  /** Ammunition kept with a weapon: the Zero Pistol's chem tank, loaded projectile rounds. */
  const weaponAmmoRows = (item: InventoryItem, container: InventoryContainer): ReactNode[] => {
    const editable = container !== "cloud";
    if (item.id === ZERO_PISTOL_ID) {
      return [
        <InventoryEquipmentItem
          key={`${item.id}-chem-tank`}
          item={{
            name: "Chem Tank (Commercial)",
            bulk: SHIM_SHAM_AMMUNITION.chemTank.bulk,
            url: aonAmmunition("3-chem-tanks"),
            indented: true,
          }}
          controls={
            <InventoryCounter
              label="Chem tank charges"
              value={runtime.chemTankCharges}
              max={CHEM_TANK_MAX}
              onChange={
                editable
                  ? (delta) =>
                      void save((runtime) => ({
                        chemTankCharges: Math.max(
                          0,
                          Math.min(CHEM_TANK_MAX, runtime.chemTankCharges + delta),
                        ),
                      }))
                  : undefined
              }
            />
          }
        />,
      ];
    }
    const magazine = MAGAZINE_BY_ITEM_ID[item.id];
    if (magazine) {
      return [
        <InventoryEquipmentItem
          key={`${item.id}-loaded`}
          item={{
            name: "Projectile Ammo (loaded)",
            bulk: SHIM_SHAM_AMMUNITION.projectile.bulk,
            url: aonAmmunition("1-projectile-ammo"),
            indented: true,
          }}
          controls={
            <InventoryCounter
              label="Rounds loaded"
              value={runtime[magazine.key]}
              max={magazine.max}
              onChange={
                editable
                  ? (delta) =>
                      void save(
                        (runtime) => adjustProjectileMagazine(runtime, magazine.key, delta) ?? {},
                      )
                  : undefined
              }
            />
          }
        />,
      ];
    }
    return [];
  };

  const equipmentSections = (container: InventoryContainer): Section[] => {
    const items = data.inventory.filter(
      (item) => equipmentContainer(item, data.inventory, runtime, catalog) === container,
    );
    return getEquipmentGroups(items).map((group) => ({
      id: group.id,
      title: group.label,
      rows: group.items.flatMap((item) => [
        <InventoryEquipmentItem
          key={item.id}
          item={
            item.id === HIDEAWAY_LIMB_ID
              ? {
                  ...item,
                  notes: `${hideawayLight}/${HIDEAWAY_LIMB_CAPACITY * 10} L used`,
                }
              : item
          }
          controls={equipmentControls(item, container)}
        />,
        ...weaponAmmoRows(item, container),
      ]),
    }));
  };

  const spendConsumable = (c: Consumable) =>
    void save((runtime) => ({
      consumables: { ...runtime.consumables, [c.id]: (runtime.consumables[c.id] ?? 0) + 1 },
    }));
  const undoUseConsumable = (c: Consumable) =>
    void save((runtime) => ({
      consumables: {
        ...runtime.consumables,
        [c.id]: Math.max(0, (runtime.consumables[c.id] ?? 0) - 1),
      },
    }));
  const moveConsumableToCloud = (c: Consumable, delta: 1 | -1) =>
    void save((runtime) => {
      const cloud = normalizeCloudStorage(runtime, catalog);
      return {
        cloudStorage: adjustStowedConsumable(cloud, c, runtime.consumables[c.id] ?? 0, delta),
      };
    });

  const consumableRows = (
    container: InventoryContainer,
    group: Consumable["group"],
  ): ReactNode[] =>
    [...catalog]
      .filter((c) => c.group === group)
      .sort(compareByName)
      .flatMap((c) => {
        const split = consumableSplit(c, runtime, catalog, hideaway);
        const used = runtime.consumables[c.id] ?? 0;
        const count = split[container];
        // Keep a used-up item on the Stowed tab so its use can be undone.
        if (count <= 0 && !(container === "stowed" && used > 0)) return [];
        const remaining = c.quantity - used;
        const elsewhere = INVENTORY_CONTAINERS.filter(
          ({ id }) => id !== container && split[id] > 0,
        ).map(({ id }) => `${split[id]} ${CONTAINER_LABEL[id]}`);
        const notes = [`${remaining}/${c.quantity} left`, ...elsewhere].join(" · ");
        const carried = container === "stowed" || container === "hideaway";
        return [
          <InventoryEquipmentItem
            key={c.id}
            item={{ name: c.name, bulk: c.bulk, url: c.url, traits: [notes] }}
            controls={
              <>
                <span className="inventory-item__qty" title={`In ${CONTAINER_LABEL[container]}`}>
                  {count}
                </span>
                {carried ? (
                  <>
                    <InventoryActionButton
                      kind="single"
                      label="Cloud"
                      title="Stow in Cloud Storage (Interact)"
                      disabled={count <= 0}
                      onClick={() => moveConsumableToCloud(c, 1)}
                    />
                    <InventoryActionButton
                      kind="single"
                      label="Use"
                      title="Use item (Interact)"
                      disabled={count <= 0}
                      onClick={() => spendConsumable(c)}
                    />
                  </>
                ) : null}
                {container === "cloud" ? (
                  <InventoryActionButton
                    kind="double"
                    label="Get"
                    title="Retrieve from Cloud Storage (2 Interact actions in play)"
                    onClick={() => moveConsumableToCloud(c, -1)}
                  />
                ) : null}
                {container === "stowed" && used > 0 ? (
                  <button
                    type="button"
                    className="btn btn-icon"
                    aria-label={`Undo using ${c.name}`}
                    onClick={() => undoUseConsumable(c)}
                  >
                    ↩
                  </button>
                ) : null}
              </>
            }
          />,
        ];
      });

  /** Loose ammunition, kept in the Hideaway Limb (loaded rounds and the chem tank sit with their weapons). */
  const spareAmmoRows = (): ReactNode[] => [
    ...runtime.batteries.map((battery, i) => (
      <InventoryEquipmentItem
        key={battery.id}
        item={{
          name: "Battery (Commercial)",
          bulk: SHIM_SHAM_AMMUNITION.battery.bulk,
          url: aonAmmunition("2-batteries"),
        }}
        controls={
          <InventoryCounter
            label="Battery charges"
            value={battery.charges}
            max={battery.max}
            onChange={(delta) =>
              void save((runtime) => {
                const batteries = [...runtime.batteries];
                const current = batteries[i];
                if (!current) return {};
                batteries[i] = {
                  ...current,
                  charges: Math.max(0, Math.min(current.max, current.charges + delta)),
                };
                return { batteries };
              })
            }
          />
        }
      />
    )),
    <InventoryEquipmentItem
      key="projectile-spare"
      item={{
        name: "Projectile Ammo",
        bulk: SHIM_SHAM_AMMUNITION.projectile.bulk,
        url: aonAmmunition("1-projectile-ammo"),
      }}
      controls={
        <InventoryCounter
          label="Spare projectile rounds"
          value={runtime.projectileRounds}
          onChange={(delta) =>
            void save((runtime) => ({
              projectileRounds: Math.max(0, runtime.projectileRounds + delta),
            }))
          }
        />
      }
    />,
  ];

  const sectionsFor = (container: InventoryContainer): Section[] => {
    const adHoc = adHocItems.filter((item) => adHocItemContainer(item) === container);
    const sections: Section[] = [
      ...equipmentSections(container),
      { id: "medical", title: "Medical Items", rows: consumableRows(container, "medical") },
      { id: "grenades", title: "Grenades", rows: consumableRows(container, "grenade") },
      {
        id: "ammunition",
        title: "Ammunition",
        rows: container === "hideaway" ? spareAmmoRows() : [],
      },
      {
        id: "ad-hoc",
        title: "Ad Hoc",
        rows: adHoc.length > 0 ? [<AdHocItemsList key="ad-hoc" items={adHoc} save={save} />] : [],
      },
    ];
    return sections
      .filter((section) => section.rows.length > 0)
      .sort((a, b) => compareByName({ name: a.title }, { name: b.title }));
  };

  const sectionsByContainer = Object.fromEntries(
    INVENTORY_CONTAINERS.map(({ id }) => [id, sectionsFor(id)]),
  ) as Record<InventoryContainer, Section[]>;
  const counts = Object.fromEntries(
    INVENTORY_CONTAINERS.map(({ id }) => [
      id,
      sectionsByContainer[id].reduce(
        (total, section) =>
          total +
          (section.id === "ad-hoc"
            ? adHocItems.filter((item) => adHocItemContainer(item) === id).length
            : section.rows.length),
        0,
      ),
    ]),
  ) as Record<InventoryContainer, number>;
  const sections = sectionsByContainer[tab];

  const tabSummary: Record<InventoryContainer, ReactNode> = {
    held: "Drawn weapons and anything in hand.",
    worn: "Armor and its upgrades, augmentations and worn gear.",
    stowed: "Carried in pockets and packs.",
    hideaway: (
      <>
        {hideawayLimbUrl ? <AonLink href={hideawayLimbUrl}>Hideaway Limb</AonLink> : "Hideaway Limb"}
        : {hideawayLight}/{HIDEAWAY_LIMB_CAPACITY * 10} L · counts as carried
      </>
    ),
    cloud: (
      <>
        <AonLink href={CLOUD_STORAGE_FEAT_URL}>Cloud Storage</AonLink> ({CLOUD_STORAGE_PARTNER}):{" "}
        {formatBulkUnits(cloudBulk)}/{cloudBulkMax} Bulk · not carried · Get = 2 actions
      </>
    ),
    dropped: "On the ground; not carried.",
  };

  const roomError = (container: InventoryContainer, addedUnits: number): string | null => {
    switch (container) {
      case "cloud":
        return cloudBulk + addedUnits > cloudBulkMax
          ? `Cloud Storage holds up to ${cloudBulkMax} Bulk.`
          : null;
      case "hideaway":
        return addedUnits > hideawayLimbRoomForItems(runtime)
          ? `The Hideaway Limb holds up to ${HIDEAWAY_LIMB_CAPACITY} Bulk.`
          : null;
      case "dropped":
        return null;
      default:
        return inventoryBulk > inventoryBulkMax ||
          (addedUnits >= 1 && inventoryBulk + addedUnits > inventoryBulkMax)
          ? `Adding this item would exceed max bulk (${inventoryBulkMax}).`
          : null;
    }
  };

  return (
    <BottomPanel title="Equipment" onClose={onClose} fullScreen>
      <div className="inventory-layout">
        <div className="inventory-bulk">
          <div className="inventory-bulk__row">
            <div className="inventory-bulk__meta">
              <span className="inventory-bulk__stat">
                Bulk {formatBulkUnits(inventoryBulk)}/{inventoryBulkMax}
              </span>
              <span className="inventory-bulk__sep" aria-hidden>
                ·
              </span>
              <span className="inventory-bulk__note">Encumbered at {5 + strModifier}+</span>
            </div>
            <div className="inventory-bulk__bar hp-bar bulk-bar">
              <div
                className="bulk-bar-fill"
                style={{ width: `${bulkBarPct}%`, background: bulkBarFillColor }}
              />
            </div>
          </div>
          {overburdened ? (
            <p className="inventory-bulk__warning">
              Over max bulk — drop items before you can carry more.
            </p>
          ) : null}
        </div>

        <InventoryTabs active={tab} counts={counts} onSelect={selectTab} />

        <div
          className="inventory-tabpanel"
          role="tabpanel"
          id={inventoryTabPanelId(tab)}
          aria-labelledby={inventoryTabId(tab)}
        >
          <p className="inventory-tabpanel__summary">{tabSummary[tab]}</p>
          <div className="inventory-sections">
            {sections.length > 0 ? (
              sections.map((section) => (
                <InventorySection key={section.id} title={section.title}>
                  {section.rows}
                </InventorySection>
              ))
            ) : (
              <p className="inventory-tabpanel__empty">Nothing here.</p>
            )}
          </div>
        </div>

        <AdHocItemForm
          maxBulk={inventoryBulkMax}
          container={adHocContainer}
          onContainerChange={setAdHocContainer}
          roomError={roomError}
          save={save}
        />
      </div>
    </BottomPanel>
  );
}

export type ActiveCondition = {
  id: string;
  value?: number;
};

type AonLink = {
  name: string;
  url: string;
};

export type WeaponStrike = {
  id: string;
  name: string;
  mapAttacks: [number, number, number];
  damage: string;
  damageProfile: StrikeDamageProfile;
  /** Shown on its own line, e.g. "+1d8 deadly on crit". */
  critNote?: string;
  /** Weapon group critical specialization when expert+ (Weapon Expertise 5+). */
  critSpecialization?: string;
  /** Critical hit effects of installed upgrades, e.g. "1d10 persistent fire". */
  upgradeCritNotes?: string[];
  traits: string[];
  url: string;
  weaponUrl?: string;
  ranged?: boolean;
  /** First range increment in feet. */
  rangeIncrement?: number;
};

/** Structured damage for strike attack rolls. */
export type StrikeDamageProfile = {
  weaponDice: string;
  /** Extra damage from installed upgrades (doubled on a critical hit). */
  extraDamage?: { dice: string; type: string }[];
  flatBonus: number;
  damageType: string;
  preciseStrike: number;
  finisherDice: string;
  critNote?: string;
  /** e.g. "1d8" from "+1d8 deadly on crit". */
  critDice?: string;
  /** Critical specialization effect, if Shim Sham gets it with this weapon. */
  critSpecialization?: string;
  /** Critical hit effects of installed upgrades, e.g. "1d10 persistent fire". */
  upgradeCritNotes?: string[];
};

export type ProficiencyRank = "U" | "T" | "E" | "M" | "L";

export type AttributeKey = "STR" | "DEX" | "CON" | "INT" | "WIS" | "CHA";

export type SkillEntry = {
  name: string;
  /** Total check modifier, including statusBonus. */
  bonus: number;
  /** Status bonus already counted in bonus (e.g. Meyel's Melody), shown separately. */
  statusBonus?: number;
  proficiency: ProficiencyRank;
  url: string;
};

export type SaveId = "fort" | "reflex" | "will";

export type CoverLevel = "none" | "standard" | "greater";

export type CharacterAction = {
  id: string;
  name: string;
  cost: "free" | "single" | "double" | "triple" | "reaction";
  description: string;
  traits?: string[];
  url: string;
  bonus?: string;
  /** Status bonus already counted in bonus (e.g. Meyel's Melody), shown separately. */
  statusBonus?: number;
  /**
   * Circumstance bonus from a feat (not counted in bonus), shown separately.
   * Doesn't stack with Stylish Combatant's circumstance bonus — the higher applies.
   */
  circumstanceBonus?: number;
  /** The roll is this saving throw (offers Charmed Life first, then asks for the result). */
  savingThrow?: SaveId;
  /** A success on the saving throw reduces sickened by 1, or by 2 on a critical success. */
  reducesSickened?: boolean;
  combatBonus?: string;
  /** Omit from the sheet until this character level. */
  minLevel?: number;
  /** Omit from the sheet at this character level and above (e.g. superseded by a feat). */
  maxLevel?: number;
  /** A spell the action creates, shown with the rank it takes effect at. */
  spell?: { name: string; url: string; rank: number; /** e.g. "DC 31 Fort". */ save?: string };
  /** Listed in its own section (Piloting or Battle Station) instead of the main action list. */
  actionGroup?: "piloting" | "battle-station";
  /** Right-side control on the compact action row. */
  control?:
    | "accelerate"
    | "meyel-reroll"
    | "haste"
    | "slow"
    | "jetpack"
    | "force-field"
    | "dueling-parry"
    | "baton-parry"
    | "take-cover"
    | "prepare-to-aid"
    | "aid"
    | "drop-prone"
    | "stand"
    | "delay"
    | "return-to-initiative"
    | "strikes"
    | "area-weapons"
    | "reload"
    | "weapon-draw"
    | "weapon-sheathe"
    | "weapon-drop";
};

export type Consumable = {
  id: string;
  name: string;
  url: string;
  quantity: number;
  bulk: string;
  /** Inventory section: medical items (medpatches, hypopens, serums) or grenades. */
  group: "medical" | "grenade";
};

export type InventoryItem = {
  id: string;
  name: string;
  bulk: string;
  url?: string;
  traits?: string[];
  notes?: string;
  equipmentGroup?: "armor" | "weapon" | "augmentation" | "worn" | "adventuring-gear" | "valuable";
  /**
   * Where the item is kept when not in Cloud Storage, if not decided by its group
   * (e.g. a toolkit that's worn, gear kept in the Hideaway Limb).
   */
  container?: "worn" | "hideaway";
  /** Can be worn (e.g. a toolkit), so it can be moved to the Worn tab. */
  wearable?: boolean;
  indented?: boolean;
};

/** Inventory panel tabs: where an item is kept. */
export type InventoryContainer = "held" | "worn" | "stowed" | "hideaway" | "cloud" | "dropped";

/** Session-only inventory entries added from the inventory panel. */
export type AdHocInventoryItem = {
  id: string;
  name: string;
  bulk: string;
  url?: string;
  /** Defaults to stowed. */
  container?: InventoryContainer;
};

type ProgressionEntryKind = "feat" | "class-feature";

export type ProgressionFeat = {
  name: string;
  url: string;
  kind: ProgressionEntryKind;
};

export type LevelSnapshot = {
  level: number;
  attributes: Record<AttributeKey, number>;
  maxHp: number;
  ac: number;
  fort: number;
  reflex: number;
  will: number;
  perception: number;
  classDc: number;
  swimSpeed?: number;
  finisherDice: string;
};

/** Internal progression row with fields used when building strikes, not sent on the sheet API. */
export type ProgressionSnapshot = LevelSnapshot & {
  preciseStrike: number;
  feats: ProgressionFeat[];
};

/** Items stowed in UV Nova's Cloud Storage feat — not counted toward bulk. */
export type CloudStorageState = {
  equipmentIds: string[];
  consumables: Record<string, number>;
};

export type WeaponCarryState = "stowed" | "drawn" | "dropped";

/** Where a piece of adventuring gear is when it isn't in Cloud Storage. */
export type GearContainer = "held" | "worn" | "stowed" | "hideaway";

export type RuntimeState = {
  level: number;
  currentHp: number;
  panache: boolean;
  accelerate: boolean;
  jetpack: boolean;
  encounter: boolean;
  duelingParry: boolean;
  batonParry: boolean;
  cover: CoverLevel;
  credits: number;
  conditions: ActiveCondition[];
  forceFieldHp: number;
  forceFieldUsesUsed: number;
  /** True from Activate until Deactivate; independent of current temp HP. */
  forceFieldActive: boolean;
  meyelRerollUsed: boolean;
  /** Daily innate spells from Remix World's Rhythm. */
  hasteUsed: boolean;
  slowUsed: boolean;
  preparedToAid: boolean;
  delayed: boolean;
  /** Consumables used, by id (counted against the starting quantity). */
  consumables: Record<string, number>;
  /** Consumables acquired beyond the starting quantity, by id. */
  consumablesAcquired?: Record<string, number>;
  batteries: { id: string; charges: number; max: number }[];
  chemTankCharges: number;
  /** Spare projectile rounds (not loaded in a weapon magazine). */
  projectileRounds: number;
  breachingGunMagazine: number;
  crossbolterMagazine: number;
  notes: string;
  adHocItems: AdHocInventoryItem[];
  cloudStorage?: CloudStorageState;
  /** On-person weapon state by strike id (e.g. rapier, crossbolter). */
  weaponCarry?: Record<string, WeaponCarryState>;
  /** Adventuring gear moved from its usual place, by inventory item id. */
  gearContainer?: Record<string, GearContainer>;
};

export type CharacterSheet = {
  static: {
    name: string;
    nickname: string;
    deity: AonLink;
    ancestry: AonLink;
    heritage: AonLink;
    background: AonLink;
    class: AonLink;
    style: AonLink;
    languages: AonLink[];
    homeWorld: AonLink;
    portOfCall: AonLink;
    starship: AonLink;
    senses: AonLink[];
    anathema: string[];
    armor: AonLink;
    skills: SkillEntry[];
    /** Athletics modifier, even while untrained (when it is left out of skills). */
    athleticsBonus: number;
    weapons: WeaponStrike[];
    actions: CharacterAction[];
    inventory: InventoryItem[];
    consumableCatalog: Consumable[];
    planUrl: string;
  };
  level: LevelSnapshot;
  runtime: RuntimeState;
};

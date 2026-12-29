/** One-sentence AoN rule summaries — see each action link for full text. */
const ACTION_DESCRIPTIONS: Record<string, string> = {
  aid: "After preparing during your turn, grant an ally a circumstance bonus on their triggering check (or penalty on a critical failure).",
  "prepare-to-aid":
    "Use an action during your turn to prepare helping an ally; you can then Aid as a reaction when they act.",
  "cardiac-accelerator":
    "Once per 10 minutes when you Climb, Stride, or Swim, increase your Speed by 20 feet for that action.",
  delay:
    "Wait for the right moment to act; you're removed from initiative until you return at the end of another creature's turn.",
  "return-to-initiative":
    "Return to the initiative order as a free action at the end of another creature's turn.",
  "exemplary-finisher": "Step as a free action immediately after a finisher.",
  "meyel-reroll":
    "The first time each day that you critically fail a saving throw, reroll it as a free action.",
  "cast-haste":
    "Once per day, a creature within 30 feet is quickened for 1 minute; it can use the extra action each round only to Strike or Stride.",
  "cast-slow":
    "Once per day, a creature within 30 feet attempts a Fortitude save: slowed 1 for 1 round on a success, slowed 1 for 1 minute on a failure, or slowed 2 for 1 minute on a critical failure.",
  "opportune-riposte":
    "When an enemy within reach critically fails a Strike against you, Strike them or attempt to Disarm them.",
  "charmed-life":
    "When you attempt a saving throw but haven't rolled yet, gain a +2 circumstance bonus to that save; if you succeed, gain panache until the end of your next turn.",
  "arrest-a-fall":
    "When you fall, attempt an Acrobatics check or Reflex save (DC typically 15) to take no damage.",
  "force-field":
    "Three times per day, activate your tactical force field (14 temp HP, regen 3/turn, deadly-blow flat check DC 20) for 1 minute or until it is reduced to 0 Hit Points.",
  "magnetic-shielding":
    "Once per 10 minutes, when you would take physical damage from an attack, your living ink tattoo creates a shield cantrip (rank half your level, rounded up) until the start of your next turn, and you Shield Block the triggering attack with it; the shield doesn't end after the block.",
  "wayfinder-light":
    "Cast light on the wayfinder (1st-rank light spell).",
  "bipod-retrieve":
    "Retrieve the tactical bipod on your breaching gun as a free action (deploy still uses Interact).",
  "bipod-deploy":
    "Set up the tactical bipod in your square with a single Interact action; ignore kickback attack penalty while it is deployed.",
  jetpack: "Gain a fly Speed of 20 feet for 1 minute or until you Dismiss the effect.",
  "kip-up": "Stand up from prone. This movement doesn't trigger reactions.",
  "dismiss-jetpack": "End the jetpack fly Speed effect.",
  "area-fire-grenade":
    "Hit creatures in the area with a basic Reflex save against your class DC plus the weapon's tracking value.",
  "avert-gaze":
    "Gain a +2 circumstance bonus to saves against visual abilities until the start of your next turn.",
  "confident-finisher":
    "Make a Strike that deals half your precise strike damage to the target on a failure.",
  crawl:
    "Move 5 feet by crawling and remain prone (requires you to be prone with a Speed of at least 10 feet).",
  "dirty-trick": "Attempt a Thievery check against the target's Reflex DC.",
  demoralize:
    "Attempt an Intimidation check against a creature within 30 feet to frighten them.",
  "demoralize-performance":
    "Attempt a Performance check (Meyel's Melody) against the Will DC of a creature within 30 feet to frighten them.",
  "create-a-diversion":
    "Attempt a Performance check (Meyel's Melody) against the Perception DCs of creatures to become hidden to them until you act.",
  "disable-device":
    "Attempt a Thievery check to disarm a trap or other complex device.",
  "drop-prone": "Fall prone.",
  "dueling-parry":
    "Gain a +2 circumstance bonus to AC until the start of your next turn while you meet the requirements.",
  "targeting-finisher":
    "Strike; if you hit and deal damage, hinder a body part until the end of your next turn — Arm: enfeebled 2; Head: stupefied 2; Legs: −10-foot status penalty to Speeds. On a critical hit, also enfeebled 1, stupefied 1, or −5 feet for 1 minute.",
  "perfect-finisher": "Strike, rolling the attack roll twice and using the better result.",
  "mobile-finisher":
    "Stride (or Climb or Fly, if you have that Speed), then Strike.",
  "tumbling-theft":
    "When you critically succeed at Tumbling Through an enemy's space, Steal a light or negligible item on its person (not held or in a container) with a +1 circumstance bonus.",
  "chat-help":
    "When you roll initiative while Livestreaming, Recall Knowledge about a creature you and your audience can see, using Performance.",
  escape:
    "Attempt an Acrobatics check or unarmed attack roll against an effect's Escape DC to end grabbed, immobilized, or restrained on you.",
  fly: "Move up to your fly Speed through the air.",
  grapple: "Attempt an Athletics check against the target's Fortitude DC to grab them.",
  hide:
    "Attempt a Stealth check to become hidden from creatures you have cover or concealment against.",
  "high-jump":
    "Stride at least 10 feet, then attempt an Athletics check (typically DC 30) to Leap vertically.",
  "high-jump-quick":
    "Attempt an Athletics check (typically DC 30) to Leap vertically (Quick Jump: skip the initial Stride).",
  "long-jump":
    "Stride at least 10 feet, then attempt an Athletics check (typically DC 15) to Leap horizontally.",
  "long-jump-quick":
    "Attempt an Athletics check (typically DC 15) to Leap horizontally (Quick Jump: skip the initial Stride).",
  interact:
    "Use your hands to manipulate an object or the terrain, such as drawing a weapon or opening a door.",
  reload:
    "Refill the selected weapon's magazine from your spare projectile ammo (up to magazine capacity).",
  "grab-an-edge":
    "When you fall past an edge, attempt an Acrobatics check or Reflex save to grab it and stop your fall.",
  "leading-dance": "Attempt a Performance check against an adjacent enemy's Will DC.",
  leap:
    "Make a short horizontal or vertical jump (requires Speed 15+ for horizontal leaps; greater distances use Athletics).",
  "maneuver-in-flight":
    "Attempt an Acrobatics check to perform a difficult maneuver while flying (requires a fly Speed).",
  "maneuver-in-flight-aerobatics":
    "Attempt an Acrobatics check to perform a difficult maneuver while flying (requires a fly Speed). Aerobatics Mastery: combine two maneuvers in one action (DC of the hardest + 5), or three if legendary in Acrobatics (DC + 10).",
  "baton-parry": "Gain a +1 circumstance bonus to AC until the start of your next turn.",
  perform: "Attempt a Performance check to fascinate observers.",
  "palm-an-object":
    "Attempt a Thievery check to pick up a small unattended object without being noticed.",
  "point-out":
    "Indicate an undetected creature to allies so it becomes hidden to them instead of undetected.",
  ready:
    "Prepare a single action or free action with a trigger; your turn ends, and you can use it as a reaction if the trigger occurs before your next turn.",
  "recall-knowledge":
    "Attempt a skill check to remember knowledge about a topic; ask the GM one question (DC set by the GM).",
  release:
    "Release something you're holding; unlike most Manipulate actions, this doesn't trigger reactions such as Reactive Strike.",
  reposition:
    "Attempt an Athletics check against the target's Fortitude DC to move a creature or object.",
  request:
    "Attempt a Diplomacy check to make a request of a friendly or helpful creature.",
  retch:
    "Attempt a Fortitude save against the DC of the effect that sickened you; on a success reduce Sickened by 1 (by 2 on a critical success).",
  seek:
    "Scan an area for hidden creatures or objects; the GM rolls a secret Perception check against Stealth or detection DCs.",
  "sense-motive":
    "Assess one creature for deception; the GM rolls a secret Perception check against its Deception DC or another appropriate DC.",
  sneak:
    "Stride up to half your Speed while attempting a Stealth check to stay undetected.",
  stand: "Stand up from being prone.",
  steal: "Attempt a Thievery check to take a small object from another creature without being noticed.",
  step:
    "Carefully move 5 feet using your land Speed (requires Speed 10+; doesn't trigger move reactions or work in difficult terrain).",
  stride: "Move up to your Speed.",
  swim: "Attempt an Athletics check to move up to 10 feet through water.",
  strike:
    "Attack with a weapon you're wielding or an unarmed attack, rolling against the target's AC.",
  "draw-weapon": "Draw a weapon on your person (Interact). Cannot draw from Cloud Storage.",
  sheathe: "Sheathe a drawn weapon (Interact).",
  "drop-weapon": "Drop a drawn weapon (free action).",
  "quick-draw":
    "Draw a stowed weapon and Strike with it in one action (Quick Draw).",
  "take-cover":
    "Gain standard cover (+2 AC) or greater cover (+4 AC) until you move, attack, become unconscious, or end the effect.",
  "tumble-through":
    "Stride up to your Speed and attempt an Acrobatics check to move through an enemy's space.",
  "tumble-through-teamwork":
    "Stride up to your Speed and attempt an Acrobatics check to move through an enemy's space. On a success, an ally adjacent to that enemy can Step as a reaction, staying adjacent to it (Tumbling Teamwork).",
  trip: "Attempt an Athletics check against the target's Reflex DC to knock them prone.",
  "drive-single":
    "Attempt a Piloting check to move the vehicle up to its Speed with normal turning.",
  board:
    "Board through a point of entry, or disembark if already aboard; while the vehicle is in motion, attempt an Acrobatics or Athletics check against the vehicle's AC.",
  "drive-double":
    "Reckless: move up to twice the vehicle's Speed in a straight line at its current heading.",
  "drive-triple":
    "Reckless: move up to three times the vehicle's Speed in a straight line; take a –5 penalty on the Piloting check to maintain control.",
  "vehicle-stop": "Bring the vehicle to a stop.",
  "run-over":
    "Reckless: move up to twice the vehicle's Speed in a straight line and run over creatures in your path (basic Reflex save vs. collision DC); you may ram one larger target.",
  "take-control":
    "Attempt a Piloting check to become the vehicle's pilot or regain control if it was uncontrolled.",
  "overload-thrusters":
    "Once per minute, your starship gains a +1-zone status bonus to Speed until the start of your next turn.",
  "uncanny-turn":
    "Once per round, when you Boost Thrusters, Change Heading before or after the move.",
  "thasteron-burst":
    "Once per 10 minutes, Boost Thrusters with a +1-zone status bonus to Speed; other starships in your original zone take fire damage (basic Fortitude vs. your Piloting DC): 1d12 per the action, or by afterburner grade—2d12 tactical, 3d12 advanced, 8d12 superior, 10d12 elite, 12d12 ultimate, 14d12 paragon (paragon also +2 zones Speed).",
  "smoke-and-mirrors":
    "When a Strike misses your starship, reroll it against another starship of your choice within 0 zones.",
  "boost-battle-station":
    "Station actions at a battle station of your choice gain a +1 status bonus to checks and damage rolls for 1 round.",
  "boost-thrusters": "Once per round, move the starship up to its Speed along its current heading.",
  "change-heading": "Reverse the starship's heading; it is no longer off-kilter.",
  "clear-a-path":
    "Once per round, attempt a Piloting check against a starship's Reflex DC within 0 zones so an ally can Strike it or gain a bonus to the next Strike.",
  "evade-single": "Your starship gains a +1 circumstance bonus to AC for 1 round.",
  "evade-double": "Your starship gains a +2 circumstance bonus to AC for 1 round.",
  juke: "Attempt a Piloting check against a starship's Perception DC to make it off-guard for 1 round.",
  "restore-functionality":
    "Suppress the malfunctioning condition on a battle station in your zone for 1 round.",
  "stick-to-cover":
    "When sharing a zone with a larger starship or object, gain a +2 circumstance bonus to AC and Reflex saves against attacks from one direction.",
};

export function actionDescription(id: string): string {
  return ACTION_DESCRIPTIONS[id] ?? "";
}

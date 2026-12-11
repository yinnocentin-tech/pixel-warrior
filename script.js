"use strict";

/* ============================================================
   PIXEL KNIGHT: REALMS OF DARKNESS
   REBUILT VERSION
============================================================ */

const canvas =
  document.getElementById("canvas");

const ctx =
  canvas.getContext("2d");

ctx.imageSmoothingEnabled = false;

const W = canvas.width;
const H = canvas.height;


/* ============================================================
   DOM
============================================================ */

const hpFill =
  document.getElementById("hpFill");

const hpNumber =
  document.getElementById("hpNumber");

const killsText =
  document.getElementById("killsText");

const checkpointText =
  document.getElementById("checkpointText");

const realmTitle =
  document.getElementById("realmTitle");

const announcement =
  document.getElementById("announcement");

const bossHUD =
  document.getElementById("bossHUD");

const bossFill =
  document.getElementById("bossFill");

const bossName =
  document.getElementById("bossName");

const overlays =
  document.querySelectorAll(".overlay");

const mainMenu =
  document.getElementById("mainMenu");

const levelMenu =
  document.getElementById("levelMenu");

const garageMenu =
  document.getElementById("garageMenu");

const controlsMenu =
  document.getElementById("controlsMenu");

const deathMenu =
  document.getElementById("deathMenu");

const completeMenu =
  document.getElementById("completeMenu");

const victoryMenu =
  document.getElementById("victoryMenu");

const levelButtons =
  document.getElementById("levelButtons");


/* ============================================================
   GAME SAVE
============================================================ */

let highestCompleted =
  Number(
    localStorage.getItem(
      "pixelKnightCompleted"
    )
  ) || 0;

let equippedSkin =
  localStorage.getItem(
    "pixelKnightSkin"
  ) || "original";


/* ============================================================
   LEVEL DEFINITIONS
============================================================ */

const levels = [

  {
    name: "ANCIENT FOREST",
    sky: "#638c69",
    wall: "#304c3b",
    far: "#41664c",
    floor: "#534333",
    floorTop: "#748253",
    trim: "#30372d",
    accent: "#83d063",
    danger: "#d7d9da",
    length: 4300,
    boss:
      "FOREST GUARDIAN",
    catapults: false
  },

  {
    name: "GOLDEN FIELDS",
    sky: "#86b9cc",
    wall: "#a4773d",
    far: "#d4ad5a",
    floor: "#604936",
    floorTop: "#c99d4a",
    trim: "#4b392c",
    accent: "#f4d57a",
    danger: "#d8d9d6",
    length: 4550,
    boss:
      "FIELD COMMANDER",
    catapults: false
  },

  {
    name: "FROZEN KINGDOM",
    sky: "#8eb8cb",
    wall: "#526b79",
    far: "#a8d5e7",
    floor: "#526a77",
    floorTop: "#c5f1ff",
    trim: "#3b5663",
    accent: "#8be7ff",
    danger: "#c6efff",
    length: 4800,
    boss:
      "FROZEN WARLORD",
    catapults: false
  },

  {
    name: "MAGMA KINGDOM",
    sky: "#6b201b",
    wall: "#3e2422",
    far: "#8b3422",
    floor: "#292327",
    floorTop: "#71371d",
    trim: "#171719",
    accent: "#ff771b",
    danger: "#ff9c28",
    length: 5100,
    boss:
      "MAGMA EXECUTIONER",
    catapults: true
  },

  {
    name: "THE MOON",
    sky: "#080b16",
    wall: "#454852",
    far: "#252b3b",
    floor: "#666871",
    floorTop: "#a9aab0",
    trim: "#41434b",
    accent: "#78e8ff",
    danger: "#c8d0db",
    length: 5350,
    boss:
      "LUNAR KNIGHT",
    catapults: true
  },

  {
    name: "DEEP SPACE",
    sky: "#050518",
    wall: "#25184a",
    far: "#19132f",
    floor: "#333747",
    floorTop: "#656c8a",
    trim: "#25283b",
    accent: "#b65eff",
    danger: "#dd7cff",
    length: 5600,
    boss:
      "VOID KNIGHT",
    catapults: true
  },

  {
    name: "POISON SWAMP",
    sky: "#304032",
    wall: "#29382c",
    far: "#456449",
    floor: "#3d362b",
    floorTop: "#6d813f",
    trim: "#28291f",
    accent: "#76e83d",
    danger: "#92d94c",
    length: 5900,
    boss:
      "SWAMP CHAMPION",
    catapults: true
  },

  {
    name: "DARK CASTLE",
    sky: "#22152c",
    wall: "#48235a",
    far: "#311a3e",
    floor: "#44434b",
    floorTop: "#777580",
    trim: "#29272e",
    accent: "#a345da",
    danger: "#dddce5",
    length: 6200,
    boss:
      "DARK GENERAL",
    catapults: true
  },

  {
    name: "SKY KINGDOM",
    sky: "#72b6d9",
    wall: "#b6c4c7",
    far: "#d9e9eb",
    floor: "#7d724d",
    floorTop: "#d2c674",
    trim: "#6b6247",
    accent: "#fff095",
    danger: "#ebecdb",
    length: 6500,
    boss:
      "SKY PALADIN",
    catapults: true
  },

  {
    name: "VOID REALM",
    sky: "#100719",
    wall: "#351442",
    far: "#220c30",
    floor: "#24202d",
    floorTop: "#65347b",
    trim: "#17121c",
    accent: "#c552ff",
    danger: "#d46cff",
    length: 7000,
    boss:
      "THE VOID KING",
    catapults: true
  }

];


/* ============================================================
   STATE
============================================================ */

let currentLevel = 0;

let running = false;

let cameraX = 0;

let kills = 0;

let levelKills = 0;

let keys = {};

let mouse = {
  x: W / 2,
  y: H / 2,
  down: false
};

let enemies = [];
let arrows = [];
let enemyProjectiles = [];
let catapultRocks = [];
let particles = [];
let traps = [];
let decorations = [];
let checkpoints = [];

let exitPortal = null;

let messageTimer;


/* ============================================================
   PLAYER
============================================================ */

const player = {

  x: 130,
  y: 380,

  w: 34,
  h: 62,

  vx: 0,
  vy: 0,

  speed: 4.6,

  jump: 13,

  gravity: 0.72,

  groundY: 445,

  facing: 1,

  grounded: false,

  hp: 100,
  maxHp: 100,

  weapon: "sword",

  swordTimer: 0,

  bowTimer: 0,

  hurtTimer: 0,

  trapImmunity: 0,

  blocking: false,

  checkpointX: 130,

  skin: equippedSkin

};


/* ============================================================
   UTILITIES
============================================================ */

function clamp(
  value,
  min,
  max
) {

  return Math.max(
    min,
    Math.min(
      max,
      value
    )
  );

}


function rand(
  min,
  max
) {

  return (
    Math.random() *
    (max - min) +
    min
  );

}


function overlap(a, b) {

  return (
    a.x <
      b.x + b.w &&

    a.x + a.w >
      b.x &&

    a.y <
      b.y + b.h &&

    a.y + a.h >
      b.y
  );

}


function distance(
  ax,
  ay,
  bx,
  by
) {

  return Math.hypot(
    bx - ax,
    by - ay
  );

}


function closeOverlays() {

  overlays.forEach(
    overlay => {

      overlay.classList.remove(
        "active"
      );

    }
  );

}


function announce(
  text,
  duration = 1400
) {

  announcement.textContent =
    text;

  announcement.classList.add(
    "visible"
  );

  clearTimeout(
    messageTimer
  );

  messageTimer =
    setTimeout(
      () => {

        announcement
          .classList
          .remove(
            "visible"
          );

      },
      duration
    );

}


/* ============================================================
   BUILD LEVEL
============================================================ */

function buildLevel(index) {

  currentLevel = index;

  const level =
    levels[index];

  enemies = [];
  arrows = [];
  enemyProjectiles = [];
  catapultRocks = [];
  particles = [];
  traps = [];
  decorations = [];
  checkpoints = [];

  levelKills = 0;

  player.x = 130;
  player.y = 300;

  player.vx = 0;
  player.vy = 0;

  player.hp =
    player.maxHp;

  player.checkpointX =
    130;

  cameraX = 0;

  realmTitle.textContent =
    `LEVEL ${index + 1} · ${level.name}`;

  /* --------------------------------
     FLAT GROUND
  -------------------------------- */

  player.groundY = 445;

  /* --------------------------------
     DECORATIONS
  -------------------------------- */

  for (
    let x = 0;
    x < level.length;
    x += 280
  ) {

    decorations.push({
      x:
        x + rand(30, 220),

      type:
        Math.floor(
          rand(0, 5)
        )
    });

  }

  /* --------------------------------
     PARKOUR PLATFORMS
  -------------------------------- */

  for (
    let x = 480;
    x < level.length - 700;
    x += rand(310, 480)
  ) {

    decorations.push({

      type: "platform",

      x,

      y:
        rand(
          250,
          365
        ),

      w:
        rand(
          80,
          160
        )

    });

  }

  /* --------------------------------
     SPIKES
  -------------------------------- */

  for (
    let x = 650;
    x < level.length - 600;
    x += rand(
      400,
      650
    )
  ) {

    traps.push({

      type:
        "spikes",

      x,

      y:
        player.groundY - 22,

      w:
        rand(
          48,
          95
        ),

      h: 22

    });

  }

  /* --------------------------------
     EXTRA TRAPS
  -------------------------------- */

  if (
    index >= 1
  ) {

    for (
      let x = 1200;
      x < level.length - 700;
      x += rand(
        900,
        1200
      )
    ) {

      traps.push({

        type:
          "swingBlade",

        x,

        y:
          210,

        w: 55,
        h: 230,

        phase:
          rand(
            0,
            Math.PI * 2
          )

      });

    }

  }


  if (
    index >= 2
  ) {

    for (
      let x = 1500;
      x < level.length - 700;
      x += rand(
        800,
        1100
      )
    ) {

      traps.push({

        type:
          index === 2
            ? "iceSpike"
            : "fireVent",

        x,

        y:
          player.groundY - 40,

        w: 45,
        h: 40,

        timer:
          rand(
            0,
            200
          )

      });

    }

  }


  if (
    index >= 3
  ) {

    for (
      let x = 1800;
      x < level.length - 800;
      x += rand(
        1200,
        1600
      )
    ) {

      traps.push({

        type:
          "catapult",

        x,

        y:
          player.groundY - 55,

        w: 70,
        h: 55,

        cooldown:
          rand(
            50,
            180
          )

      });

    }

  }


  if (
    index >= 6
  ) {

    for (
      let x = 2100;
      x < level.length - 600;
      x += rand(
        1000,
        1400
      )
    ) {

      traps.push({

        type:
          "magicPillar",

        x,

        y:
          player.groundY - 80,

        w: 40,
        h: 80,

        timer:
          rand(
            0,
            160
          )

      });

    }

  }

  /* --------------------------------
     CHECKPOINTS
  -------------------------------- */

  [
    0.25,
    0.5,
    0.75
  ].forEach(
    (
      fraction,
      index
    ) => {

      checkpoints.push({

        x:
          level.length *
          fraction,

        y:
          player.groundY -
          80,

        w: 30,
        h: 80,

        active: false,

        number:
          index + 1

      });

    }
  );

  /* --------------------------------
     ENEMIES
  -------------------------------- */

  createEnemyWave();

  /* --------------------------------
     BOSS
  -------------------------------- */

  enemies.push(
    createEnemy(

      level.length - 550,

      "boss"

    )
  );

  /* --------------------------------
     PORTAL
  -------------------------------- */

  exitPortal = {

    x:
      level.length - 180,

    y:
      player.groundY - 100,

    w: 60,
    h: 100,

    active: false

  };

  updateHUD();

  announce(
    level.name,
    1800
  );

}


/* ============================================================
   ENEMY WAVES
============================================================ */

function createEnemyWave() {

  const level =
    levels[currentLevel];

  const count =
    10 +
    currentLevel * 3;

  for (
    let i = 0;
    i < count;
    i++
  ) {

    const progress =
      (i + 1) /
      count;

    let type =
      "normal";

    if (
      currentLevel >= 1 &&
      i % 5 === 2
    ) {

      type =
        "archer";

    }

    if (
      currentLevel >= 3 &&
      i % 7 === 4
    ) {

      type =
        "heavy";

    }

    if (
      currentLevel >= 6 &&
      i % 8 === 6
    ) {

      type =
        "shield";

    }

    if (
      currentLevel >= 8 &&
      i % 9 === 7
    ) {

      type =
        "elite";

    }

    enemies.push(
      createEnemy(

        650 +
          progress *
          (
            level.length -
            1300
          ),

        type

      )
    );

  }

}


/* ============================================================
   CREATE ENEMY
============================================================ */

function createEnemy(
  x,
  type
) {

  const enemy = {

    x,

    y:
      player.groundY -
      60,

    w: 35,
    h: 60,

    vx: 0,

    type,

    hp: 55,
    maxHp: 55,

    speed: 1.15,

    damage: 11,

    facing: -1,

    attackCooldown:
      rand(0, 80),

    hurt: 0,

    dead: false,

    boss: false

  };


  if (
    type === "archer"
  ) {

    enemy.hp = 45;
    enemy.maxHp = 45;

    enemy.speed = 1;

  }


  if (
    type === "heavy"
  ) {

    enemy.hp = 170;
    enemy.maxHp = 170;

    enemy.w = 52;
    enemy.h = 72;

    enemy.y =
      player.groundY -
      enemy.h;

    enemy.speed = 0.55;

    enemy.damage = 23;

  }


  if (
    type === "shield"
  ) {

    enemy.hp = 110;
    enemy.maxHp = 110;

    enemy.speed = 0.85;

    enemy.damage = 15;

  }


  if (
    type === "elite"
  ) {

    enemy.hp = 145;
    enemy.maxHp = 145;

    enemy.speed = 2.05;

    enemy.damage = 20;

  }


  if (
    type === "boss"
  ) {

    enemy.boss = true;

    enemy.w =
      68;

    enemy.h =
      92;

    enemy.y =
      player.groundY -
      enemy.h;

    enemy.hp =
      600 +
      currentLevel *
      110;

    enemy.maxHp =
      enemy.hp;

    enemy.speed =
      1.25 +
      currentLevel *
      0.07;

    enemy.damage =
      22 +
      currentLevel *
      2;

    enemy.name =
      levels[
        currentLevel
      ].boss;

  }

  return enemy;

}


/* ============================================================
   INPUT
============================================================ */

window.addEventListener(
  "keydown",
  event => {

    keys[event.code] =
      true;

    if (
      event.code ===
      "Digit1"
    ) {

      selectWeapon(
        "sword"
      );

    }

    if (
      event.code ===
      "Digit2"
    ) {

      selectWeapon(
        "bow"
      );

    }

    if (
      event.code ===
      "Digit3"
    ) {

      selectWeapon(
        "shield"
      );

    }

    if (
      event.code ===
      "Space"
    ) {

      event.preventDefault();

      if (
        running &&
        player.grounded
      ) {

        player.vy =
          -player.jump;

        player.grounded =
          false;

      }

    }

  }
);


window.addEventListener(
  "keyup",
  event => {

    keys[event.code] =
      false;

  }
);


canvas.addEventListener(
  "mousemove",
  event => {

    const rect =
      canvas
        .getBoundingClientRect();

    mouse.x =
      (
        event.clientX -
        rect.left
      ) *
      (
        canvas.width /
        rect.width
      );

    mouse.y =
      (
        event.clientY -
        rect.top
      ) *
      (
        canvas.height /
        rect.height
      );

    const crosshair =
      document
        .getElementById(
          "crosshair"
        );

    crosshair.style.left =
      `${
        event.clientX -
        rect.left
      }px`;

    crosshair.style.top =
      `${
        event.clientY -
        rect.top
      }px`;

  }
);


canvas.addEventListener(
  "mousedown",
  event => {

    if (
      event.button !== 0
    ) {
      return;
    }

    mouse.down =
      true;

    if (
      !running
    ) {
      return;
    }

    if (
      player.weapon ===
      "sword"
    ) {

      swordAttack();

    }

    if (
      player.weapon ===
      "bow"
    ) {

      fireArrow();

    }

  }
);


window.addEventListener(
  "mouseup",
  () => {

    mouse.down =
      false;

  }
);


/* ============================================================
   WEAPON SELECTION
============================================================ */

function selectWeapon(
  weapon
) {

  player.weapon =
    weapon;

  document
    .querySelectorAll(
      ".weapon-slot"
    )
    .forEach(
      slot => {

        slot.classList
          .toggle(
            "selected",
            slot.dataset.weapon ===
              weapon
          );

      }
    );

}


/* ============================================================
   SWORD
============================================================ */

function swordAttack() {

  if (
    player.swordTimer > 0
  ) {
    return;
  }

  player.swordTimer = 18;

  const attack = {

    x:
      player.facing > 0
        ?
        player.x +
          player.w
        :
        player.x -
          72,

    y:
      player.y + 7,

    w: 72,
    h: 52

  };


  enemies.forEach(
    enemy => {

      if (
        enemy.dead
      ) {
        return;
      }

      if (
        overlap(
          attack,
          enemy
        )
      ) {

        let damage = 42;

        if (
          enemy.type ===
          "shield"
        ) {

          damage = 18;

        }

        damageEnemy(
          enemy,
          damage
        );

        enemy.vx +=
          player.facing *
          4;

        burst(
          enemy.x +
          enemy.w / 2,

          enemy.y + 25,

          "#f6e8b4",

          12
        );

      }

    }
  );

}


/* ============================================================
   BOW — REAL ARROWS
============================================================ */

function fireArrow() {

  if (
    player.bowTimer > 0
  ) {
    return;
  }

  player.bowTimer = 26;

  const sx =
    player.x +
    player.w / 2;

  const sy =
    player.y + 25;

  const targetX =
    cameraX +
    mouse.x;

  const targetY =
    mouse.y;

  const angle =
    Math.atan2(
      targetY - sy,
      targetX - sx
    );

  arrows.push({

    x: sx,
    y: sy,

    vx:
      Math.cos(angle) *
      12,

    vy:
      Math.sin(angle) *
      12,

    angle,

    w: 25,
    h: 4,

    life: 180

  });

}


/* ============================================================
   PLAYER
============================================================ */

function updatePlayer() {

  let moveSpeed =
    player.speed;

  player.blocking =
    (
      player.weapon ===
        "shield" &&
      mouse.down
    );

  if (
    player.blocking
  ) {

    moveSpeed *=
      0.4;

  }


  if (
    keys.KeyA
  ) {

    player.vx -= 0.7;

    player.facing = -1;

  }


  if (
    keys.KeyD
  ) {

    player.vx += 0.7;

    player.facing = 1;

  }


  player.vx =
    clamp(
      player.vx,
      -moveSpeed,
      moveSpeed
    );


  if (
    !keys.KeyA &&
    !keys.KeyD
  ) {

    player.vx *= 0.76;

  }


  player.vy +=
    player.gravity;


  player.x +=
    player.vx;


  player.x =
    clamp(
      player.x,
      0,
      levels[
        currentLevel
      ].length -
        player.w
    );


  player.y +=
    player.vy;


  player.grounded =
    false;


  /* --------------------------------
     FLAT GROUND COLLISION
  -------------------------------- */

  if (
    player.y +
      player.h >=
    player.groundY
  ) {

    player.y =
      player.groundY -
      player.h;

    player.vy = 0;

    player.grounded =
      true;

  }


  /* --------------------------------
     PLATFORM COLLISION
  -------------------------------- */

  decorations
    .filter(
      object =>
        object.type ===
        "platform"
    )
    .forEach(
      platform => {

        const box = {

          x:
            platform.x,

          y:
            platform.y,

          w:
            platform.w,

          h: 16

        };

        if (
          player.vy >= 0 &&
          overlap(
            player,
            box
          ) &&
          player.y +
            player.h -
            player.vy <=
            platform.y +
              6
        ) {

          player.y =
            platform.y -
            player.h;

          player.vy = 0;

          player.grounded =
            true;

        }

      }
    );


  if (
    player.swordTimer > 0
  ) {

    player.swordTimer--;

  }


  if (
    player.bowTimer > 0
  ) {

    player.bowTimer--;

  }


  if (
    player.hurtTimer > 0
  ) {

    player.hurtTimer--;

  }


  if (
    player.trapImmunity > 0
  ) {

    player.trapImmunity--;

  }


  checkCheckpoints();

  checkPlayerTraps();

  checkPortal();


  const desiredCamera =
    player.x -
    W * 0.36;


  cameraX +=
    (
      desiredCamera -
      cameraX
    ) *
    0.08;


  cameraX =
    clamp(

      cameraX,

      0,

      levels[
        currentLevel
      ].length -
        W

    );

}


/* ============================================================
   TRAPS — PLAYER ONLY
============================================================ */

function checkPlayerTraps() {

  for (
    const trap
    of traps
  ) {

    if (
      trap.type ===
      "spikes"
    ) {

      if (
        overlap(
          player,
          trap
        )
      ) {

        trapHit(
          50
        );

      }

    }


    if (
      trap.type ===
      "iceSpike"
    ) {

      if (
        overlap(
          player,
          trap
        )
      ) {

        trapHit(
          30
        );

      }

    }


    if (
      trap.type ===
      "fireVent"
    ) {

      const active =
        Math.floor(
          trap.timer / 70
        ) %
          2 ===
        0;

      if (
        active
      ) {

        const hitBox = {

          x:
            trap.x,

          y:
            player.groundY -
            120,

          w:
            trap.w,

          h:
            120

        };

        if (
          overlap(
            player,
            hitBox
          )
        ) {

          trapHit(
            35
          );

        }

      }

    }


    if (
      trap.type ===
      "magicPillar"
    ) {

      const active =
        trap.timer %
          180 >
        115;

      if (
        active
      ) {

        const hitBox = {

          x:
            trap.x -
            8,

          y: 0,

          w:
            trap.w +
            16,

          h:
            player.groundY

        };

        if (
          overlap(
            player,
            hitBox
          )
        ) {

          trapHit(
            40
          );

        }

      }

    }

  }

}


/* ============================================================
   TRAP DAMAGE
============================================================ */

function trapHit(
  damage
) {

  if (
    player.trapImmunity > 0
  ) {
    return;
  }

  player.trapImmunity =
    65;

  damagePlayer(
    damage,
    0
  );

}


/* ============================================================
   CATAPULTS
============================================================ */

function updateTraps() {

  traps.forEach(
    trap => {

      if (
        trap.timer !==
        undefined
      ) {

        trap.timer++;

      }


      if (
        trap.type ===
        "catapult"
      ) {

        trap.cooldown--;

        const dx =
          player.x -
          trap.x;

        if (
          Math.abs(dx) <
            700 &&
          trap.cooldown <= 0
        ) {

          trap.cooldown =
            rand(
              130,
              210
            );

          launchCatapult(
            trap
          );

        }

      }

    }
  );

}


/* ============================================================
   CATAPULT ROCK
============================================================ */

function launchCatapult(
  trap
) {

  const direction =
    player.x <
      trap.x
      ? -1
      : 1;

  catapultRocks.push({

    x:
      trap.x + 25,

    y:
      trap.y,

    vx:
      direction *
      rand(
        4.2,
        5.5
      ),

    vy:
      rand(
        -9.2,
        -7
      ),

    radius: 12,

    life: 220

  });

}


/* ============================================================
   CATAPULT PROJECTILES
============================================================ */

function updateCatapultRocks() {

  for (
    let i =
      catapultRocks.length -
      1;

    i >= 0;

    i--
  ) {

    const rock =
      catapultRocks[i];

    rock.x +=
      rock.vx;

    rock.y +=
      rock.vy;

    rock.vy +=
      0.33;

    rock.life--;


    const box = {

      x:
        rock.x - 10,

      y:
        rock.y - 10,

      w: 20,
      h: 20

    };


    /* Player gets hit.
       Enemies do NOT.
    */

    if (
      overlap(
        player,
        box
      )
    ) {

      damagePlayer(
        28,
        Math.sign(
          rock.vx
        )
      );

      burst(
        rock.x,
        rock.y,
        "#77736d",
        12
      );

      catapultRocks.splice(
        i,
        1
      );

      continue;

    }


    if (
      rock.y >
      player.groundY
    ) {

      burst(
        rock.x,
        player.groundY,
        "#77736d",
        10
      );

      catapultRocks.splice(
        i,
        1
      );

      continue;

    }


    if (
      rock.life <= 0
    ) {

      catapultRocks.splice(
        i,
        1
      );

    }

  }

}


/* ============================================================
   ENEMY AI
   ENEMIES NEVER COLLIDE WITH TRAPS
============================================================ */

function updateEnemies() {

  enemies.forEach(
    enemy => {

      if (
        enemy.dead
      ) {
        return;
      }


      /*
       IMPORTANT:

       Enemies are always clamped
       directly to the flat floor.

       They do NOT perform trap checks.

       This means spikes, fire,
       catapults, magic traps etc.
       cannot hurt evil knights.
      */

      enemy.y =
        player.groundY -
        enemy.h;


      if (
        enemy.hurt > 0
      ) {

        enemy.hurt--;

      }


      enemy.attackCooldown--;


      const dx =
        player.x -
        enemy.x;

      const dist =
        Math.abs(dx);


      enemy.facing =
        dx >= 0
          ? 1
          : -1;


      if (
        enemy.type ===
        "archer"
      ) {

        updateArcher(
          enemy,
          dx,
          dist
        );

      }

      else {

        updateMeleeEnemy(
          enemy,
          dx,
          dist
        );

      }


      enemy.x +=
        enemy.vx;


      enemy.vx *=
        0.78;


      /*
       Boss/enemy can't fall outside
       playable level.
      */

      enemy.x =
        clamp(

          enemy.x,

          20,

          levels[
            currentLevel
          ].length -
          enemy.w -
          20

        );


      if (
        enemy.boss
      ) {

        updateBossHUD(
          enemy,
          dist
        );

      }

    }
  );

}


/* ============================================================
   MELEE AI
============================================================ */

function updateMeleeEnemy(
  enemy,
  dx,
  dist
) {

  const rage =
    enemy.boss &&
    enemy.hp <
      enemy.maxHp *
      0.45;


  if (
    dist < 600
  ) {

    if (
      dist > 58
    ) {

      enemy.vx +=

        Math.sign(dx) *

        enemy.speed *

        (
          rage
            ? 0.25
            : 0.17
        );

    }


    if (
      dist < 72 &&
      enemy.attackCooldown <= 0
    ) {

      enemy.attackCooldown =

        enemy.boss
          ?
          rage
            ? 35
            : 50
          :
          enemy.type ===
            "heavy"
            ? 75
            : 55;


      damagePlayer(
        enemy.damage,
        enemy.facing
      );

    }


    if (
      enemy.boss &&
      currentLevel >= 4 &&
      enemy.attackCooldown <= 0 &&
      dist > 120
    ) {

      bossProjectile(
        enemy
      );

      enemy.attackCooldown =
        90;

    }

  }

}


/* ============================================================
   ARCHER AI
============================================================ */

function updateArcher(
  enemy,
  dx,
  dist
) {

  if (
    dist > 300 &&
    dist < 600
  ) {

    enemy.vx +=
      Math.sign(dx) *
      0.08;

  }


  if (
    dist < 170
  ) {

    enemy.vx -=
      Math.sign(dx) *
      0.13;

  }


  if (
    dist < 550 &&
    enemy.attackCooldown <= 0
  ) {

    enemy.attackCooldown =
      90;

    fireEnemyArrow(
      enemy
    );

  }

}


/* ============================================================
   ENEMY ARROWS
============================================================ */

function fireEnemyArrow(
  enemy
) {

  const sx =
    enemy.x +
    enemy.w / 2;

  const sy =
    enemy.y + 25;

  const tx =
    player.x +
    player.w / 2;

  const ty =
    player.y + 25;

  const angle =
    Math.atan2(
      ty - sy,
      tx - sx
    );


  enemyProjectiles.push({

    x: sx,
    y: sy,

    vx:
      Math.cos(angle) *
      6.5,

    vy:
      Math.sin(angle) *
      6.5,

    arrow: true,

    life: 180,

    damage: 11

  });

}


/* ============================================================
   BOSS PROJECTILE
============================================================ */

function bossProjectile(
  enemy
) {

  const sx =
    enemy.x +
    enemy.w / 2;

  const sy =
    enemy.y + 30;

  const angle =
    Math.atan2(

      player.y - sy,

      player.x - sx

    );


  enemyProjectiles.push({

    x: sx,
    y: sy,

    vx:
      Math.cos(angle) *
      7,

    vy:
      Math.sin(angle) *
      7,

    arrow: false,

    life: 180,

    damage: 20

  });

}


/* ============================================================
   PROJECTILES
============================================================ */

function updateEnemyProjectiles() {

  for (
    let i =
      enemyProjectiles.length -
      1;

    i >= 0;

    i--
  ) {

    const projectile =
      enemyProjectiles[i];


    projectile.x +=
      projectile.vx;

    projectile.y +=
      projectile.vy;


    projectile.life--;


    const box = {

      x:
        projectile.x -
        7,

      y:
        projectile.y -
        4,

      w: 15,
      h: 8

    };


    if (
      overlap(
        player,
        box
      )
    ) {

      damagePlayer(

        projectile.damage,

        Math.sign(
          projectile.vx
        )

      );


      enemyProjectiles.splice(
        i,
        1
      );

      continue;

    }


    if (
      projectile.life <= 0
    ) {

      enemyProjectiles.splice(
        i,
        1
      );

    }

  }

}


/* ============================================================
   PLAYER ARROWS
============================================================ */

function updateArrows() {

  for (
    let i =
      arrows.length -
      1;

    i >= 0;

    i--
  ) {

    const arrow =
      arrows[i];


    arrow.x +=
      arrow.vx;

    arrow.y +=
      arrow.vy;


    arrow.vy +=
      0.045;


    arrow.life--;


    arrow.angle =
      Math.atan2(
        arrow.vy,
        arrow.vx
      );


    let hit =
      false;


    for (
      const enemy
      of enemies
    ) {

      if (
        enemy.dead
      ) {
        continue;
      }


      const arrowBox = {

        x:
          arrow.x - 10,

        y:
          arrow.y - 3,

        w: 20,
        h: 6

      };


      if (
        overlap(
          arrowBox,
          enemy
        )
      ) {

        let damage = 30;


        if (
          enemy.type ===
          "shield"
        ) {

          damage = 12;

        }


        damageEnemy(
          enemy,
          damage
        );


        burst(

          arrow.x,

          arrow.y,

          "#e8d8ad",

          7

        );


        hit = true;

        break;

      }

    }


    if (
      hit ||
      arrow.life <= 0
    ) {

      arrows.splice(
        i,
        1
      );

    }

  }

}


/* ============================================================
   DAMAGE ENEMY
============================================================ */

function damageEnemy(
  enemy,
  damage
) {

  enemy.hp -=
    damage;

  enemy.hurt = 8;


  if (
    enemy.hp <= 0
  ) {

    enemy.hp = 0;

    enemy.dead = true;

    kills++;
    levelKills++;


    burst(

      enemy.x +
      enemy.w / 2,

      enemy.y +
      enemy.h / 2,

      enemy.boss
        ? "#bc50ff"
        : "#c6cad3",

      enemy.boss
        ? 40
        : 16

    );


    if (
      enemy.boss
    ) {

      exitPortal.active =
        true;


      announce(

        `${enemy.name} DEFEATED!`,

        1900

      );

    }


    updateHUD();

  }

}


/* ============================================================
   DAMAGE PLAYER
============================================================ */

function damagePlayer(
  damage,
  direction
) {

  if (
    player.hurtTimer > 0
  ) {
    return;
  }


  if (
    player.blocking
  ) {

    damage *=
      0.25;


    burst(

      player.x +
      player.w / 2,

      player.y + 25,

      "#dce4ee",

      10

    );

  }


  damage =
    Math.ceil(
      damage
    );


  player.hp -=
    damage;


  player.vx +=
    direction *
    5;


  player.hurtTimer =
    42;


  burst(

    player.x +
    player.w / 2,

    player.y + 25,

    "#ff565f",

    9

  );


  if (
    player.hp <= 0
  ) {

    player.hp = 0;

    running = false;

    deathMenu
      .classList
      .add(
        "active"
      );

  }


  updateHUD();

}


/* ============================================================
   CHECKPOINT
============================================================ */

function checkCheckpoints() {

  checkpoints.forEach(
    checkpoint => {

      if (
        !checkpoint.active &&
        overlap(
          player,
          checkpoint
        )
      ) {

        checkpoint.active =
          true;


        player.checkpointX =
          checkpoint.x;


        checkpointText.textContent =
          `#${checkpoint.number}`;


        player.hp =
          Math.min(
            100,
            player.hp + 20
          );


        announce(
          "CHECKPOINT REACHED"
        );


        updateHUD();

      }

    }
  );

}


/* ============================================================
   PORTAL
============================================================ */

function checkPortal() {

  if (
    exitPortal &&
    exitPortal.active &&
    overlap(
      player,
      exitPortal
    )
  ) {

    levelComplete();

  }

}


/* ============================================================
   LEVEL COMPLETE
============================================================ */

function levelComplete() {

  running = false;


  highestCompleted =
    Math.max(
      highestCompleted,
      currentLevel + 1
    );


  localStorage.setItem(

    "pixelKnightCompleted",

    highestCompleted

  );


  if (
    currentLevel === 9
  ) {

    updateGarage();

    victoryMenu
      .classList
      .add(
        "active"
      );

    return;

  }


  document
    .getElementById(
      "completeStats"
    )
    .innerHTML = `

      <p>
        ${levels[currentLevel].name}
      </p>

      <p>
        ENEMIES DEFEATED:
        ${levelKills}
      </p>

      <p>
        HIGHEST LEVEL CLEARED:
        ${highestCompleted}
      </p>

  `;


  updateGarage();


  completeMenu
    .classList
    .add(
      "active"
    );

}


/* ============================================================
   PARTICLES
============================================================ */

function burst(
  x,
  y,
  color,
  amount
) {

  for (
    let i = 0;
    i < amount;
    i++
  ) {

    particles.push({

      x,
      y,

      vx:
        rand(
          -3.2,
          3.2
        ),

      vy:
        rand(
          -4.5,
          1
        ),

      size:
        Math.floor(
          rand(
            2,
            6
          )
        ),

      color,

      life:
        rand(
          15,
          34
        )

    });

  }

}


function updateParticles() {

  for (
    let i =
      particles.length -
      1;

    i >= 0;

    i--
  ) {

    const p =
      particles[i];


    p.x += p.vx;

    p.y += p.vy;

    p.vy += 0.17;

    p.life--;


    if (
      p.life <= 0
    ) {

      particles.splice(
        i,
        1
      );

    }

  }

}


/* ============================================================
   UPDATE
============================================================ */

function update() {

  if (
    !running
  ) {
    return;
  }


  updatePlayer();

  updateTraps();

  updateEnemies();

  updateArrows();

  updateEnemyProjectiles();

  updateCatapultRocks();

  updateParticles();

}


/* ============================================================
   DRAW ENVIRONMENT
============================================================ */

function drawEnvironment() {

  const level =
    levels[currentLevel];


  /* sky */

  ctx.fillStyle =
    level.sky;

  ctx.fillRect(
    0,
    0,
    W,
    H
  );


  /* background */

  drawBackgroundDetails(
    level
  );


  /* wall / scenery */

  ctx.fillStyle =
    level.wall;

  ctx.fillRect(
    0,
    80,
    W,
    365
  );


  drawWallTexture(
    level
  );


  drawEnvironmentDecoration(
    level
  );


  /* FLAT FLOOR */

  drawFloor(
    level
  );

}


/* ============================================================
   BACKGROUND
============================================================ */

function drawBackgroundDetails(
  level
) {

  ctx.fillStyle =
    level.far;


  for (
    let i = -1;
    i < 8;
    i++
  ) {

    const x =

      i * 180 -

      (
        cameraX *
        0.12
      ) %
      180;


    ctx.beginPath();

    ctx.moveTo(
      x - 80,
      200
    );

    ctx.lineTo(
      x,
      80
    );

    ctx.lineTo(
      x + 100,
      200
    );

    ctx.fill();

  }


  if (
    currentLevel === 4 ||
    currentLevel === 5 ||
    currentLevel === 9
  ) {

    drawStars();

  }

}


/* ============================================================
   PIXEL WALL TEXTURE
============================================================ */

function drawWallTexture(
  level
) {

  ctx.globalAlpha =
    0.28;


  for (
    let y = 90;
    y < 440;
    y += 24
  ) {

    for (
      let x = -40;
      x < W + 50;
      x += 52
    ) {

      const shift =
        (
          Math.floor(
            y / 24
          ) %
          2
        ) *
        25;


      ctx.fillStyle =
        "#11151c";


      ctx.fillRect(

        x +
        shift -
        (
          cameraX *
          0.22
        ) %
        52,

        y,

        46,

        4

      );

    }

  }


  ctx.globalAlpha =
    1;

}


/* ============================================================
   ENVIRONMENT DETAILS
============================================================ */

function drawEnvironmentDecoration(
  level
) {

  if (
    currentLevel === 0
  ) {

    drawForestStuff();

  }

  if (
    currentLevel === 1
  ) {

    drawFieldStuff();

  }

  if (
    currentLevel === 2
  ) {

    drawSnow();

  }

  if (
    currentLevel === 3
  ) {

    drawEmbers();

  }

  if (
    currentLevel === 4
  ) {

    drawMoonEarth();

  }

  if (
    currentLevel === 5 ||
    currentLevel === 9
  ) {

    drawNebula();

  }

  if (
    currentLevel === 6
  ) {

    drawFog();

  }

  if (
    currentLevel === 7
  ) {

    drawDungeonDetails();

  }

  if (
    currentLevel === 8
  ) {

    drawClouds();

  }

}


/* ============================================================
   FLOOR
============================================================ */

function drawFloor(
  level
) {

  const y =
    player.groundY;


  ctx.fillStyle =
    level.floorTop;


  ctx.fillRect(
    0,
    y,
    W,
    14
  );


  ctx.fillStyle =
    level.floor;


  ctx.fillRect(
    0,
    y + 14,
    W,
    H - y
  );


  /*
    Pixel stone blocks similar
    to screenshot.
  */

  const blockSize =
    52;


  for (
    let row = 0;
    row < 3;
    row++
  ) {

    for (
      let x = -60;
      x < W + 60;
      x += blockSize
    ) {

      const shift =
        row % 2
          ? 25
          : 0;


      const px =

        x +
        shift -

        (
          cameraX %
          blockSize
        );


      ctx.strokeStyle =
        level.trim;


      ctx.lineWidth = 3;


      ctx.strokeRect(

        px,

        y +
        14 +
        row * 28,

        blockSize,

        28

      );


      ctx.fillStyle =
        "rgba(255,255,255,.05)";


      ctx.fillRect(

        px + 4,

        y +
        18 +
        row * 28,

        blockSize - 8,

        4

      );

    }

  }

}


/* ============================================================
   DECORATIONS AND PARKOUR
============================================================ */

function drawDecorations() {

  const level =
    levels[currentLevel];


  decorations.forEach(
    object => {

      if (
        object.type ===
        "platform"
      ) {

        const x =
          object.x -
          cameraX;


        if (
          x < -200 ||
          x > W + 200
        ) {
          return;
        }


        ctx.fillStyle =
          level.floor;


        ctx.fillRect(

          x,

          object.y,

          object.w,

          18

        );


        ctx.fillStyle =
          level.floorTop;


        ctx.fillRect(

          x,

          object.y,

          object.w,

          6

        );


        ctx.fillStyle =
          level.trim;


        ctx.fillRect(

          x + 7,

          object.y + 18,

          9,

          18

        );


        ctx.fillRect(

          x +
          object.w -
          16,

          object.y + 18,

          9,

          18

        );


        return;

      }


      const x =
        object.x -
        cameraX;


      if (
        x < -100 ||
        x > W + 100
      ) {
        return;
      }


      switch (
        object.type
      ) {

        case 0:

          drawChain(
            x,
            55
          );

          break;


        case 1:

          drawBanner(
            x,
            95,
            level.accent
          );

          break;


        case 2:

          drawCage(
            x,
            100
          );

          break;


        case 3:

          drawTorch(
            x,
            340
          );

          break;


        default:

          drawStoneColumn(
            x,
            230
          );

      }

    }
  );

}


/* ============================================================
   CHAINS
============================================================ */

function drawChain(
  x,
  startY
) {

  ctx.strokeStyle =
    "#858590";

  ctx.lineWidth = 3;


  for (
    let y = startY;
    y < 170;
    y += 12
  ) {

    ctx.strokeRect(
      x,
      y,
      7,
      11
    );

  }

}


/* ============================================================
   CAGES
============================================================ */

function drawCage(
  x,
  y
) {

  drawChain(
    x + 20,
    20
  );


  ctx.fillStyle =
    "#595c62";


  ctx.fillRect(
    x,
    y,
    45,
    7
  );


  ctx.fillRect(
    x,
    y + 65,
    45,
    7
  );


  for (
    let i = 4;
    i < 45;
    i += 10
  ) {

    ctx.fillRect(
      x + i,
      y,
      4,
      72
    );

  }


  ctx.fillStyle =
    "#74777d";


  ctx.fillRect(
    x + 7,
    y - 8,
    31,
    8
  );

}


/* ============================================================
   BANNERS
============================================================ */

function drawBanner(
  x,
  y,
  color
) {

  ctx.fillStyle =
    "#d9b73d";


  ctx.fillRect(
    x,
    y,
    5,
    100
  );


  ctx.fillStyle =
    color;


  ctx.fillRect(
    x + 5,
    y + 8,
    38,
    50
  );


  ctx.beginPath();

  ctx.moveTo(
    x + 5,
    y + 58
  );

  ctx.lineTo(
    x + 24,
    y + 75
  );

  ctx.lineTo(
    x + 43,
    y + 58
  );

  ctx.fill();

}


/* ============================================================
   TORCH
============================================================ */

function drawTorch(
  x,
  y
) {

  ctx.fillStyle =
    "#59391e";


  ctx.fillRect(
    x,
    y,
    7,
    43
  );


  const flicker =
    Math.sin(
      performance.now() *
      0.016 +
      x
    ) *
    3;


  ctx.fillStyle =
    "#ff6c19";


  ctx.fillRect(
    x - 6,
    y - 13 + flicker,
    19,
    18
  );


  ctx.fillStyle =
    "#ffe15a";


  ctx.fillRect(
    x - 1,
    y - 9 + flicker,
    9,
    10
  );

}


/* ============================================================
   COLUMN
============================================================ */

function drawStoneColumn(
  x,
  y
) {

  ctx.fillStyle =
    "#565862";


  ctx.fillRect(
    x,
    y,
    35,
    215
  );


  ctx.fillStyle =
    "#787b84";


  ctx.fillRect(
    x - 6,
    y,
    47,
    13
  );


  ctx.fillRect(
    x - 6,
    y + 195,
    47,
    13
  );

}


/* ============================================================
   TRAPS DRAW
============================================================ */

function drawTraps() {

  traps.forEach(
    trap => {

      const x =
        trap.x -
        cameraX;


      if (
        x <
          -150 ||
        x >
          W + 150
      ) {

        return;

      }


      if (
        trap.type ===
        "spikes"
      ) {

        drawSpikes(
          trap,
          x
        );

      }


      if (
        trap.type ===
        "swingBlade"
      ) {

        drawSwingBlade(
          trap,
          x
        );

      }


      if (
        trap.type ===
        "iceSpike"
      ) {

        drawIceTrap(
          trap,
          x
        );

      }


      if (
        trap.type ===
        "fireVent"
      ) {

        drawFireVent(
          trap,
          x
        );

      }


      if (
        trap.type ===
        "catapult"
      ) {

        drawCatapult(
          trap,
          x
        );

      }


      if (
        trap.type ===
        "magicPillar"
      ) {

        drawMagicPillar(
          trap,
          x
        );

      }

    }
  );

}


/* ============================================================
   SPIKES
============================================================ */

function drawSpikes(
  trap,
  screenX
) {

  const count =
    Math.max(
      1,
      Math.floor(
        trap.w / 16
      )
    );


  const each =
    trap.w / count;


  ctx.fillStyle =
    "#cdd3d8";


  for (
    let i = 0;
    i < count;
    i++
  ) {

    ctx.beginPath();


    ctx.moveTo(

      screenX +
      i * each,

      player.groundY

    );


    ctx.lineTo(

      screenX +
      i * each +
      each / 2,

      player.groundY -
      22

    );


    ctx.lineTo(

      screenX +
      (i + 1) *
      each,

      player.groundY

    );


    ctx.fill();

  }


  ctx.fillStyle =
    "#767d84";


  ctx.fillRect(

    screenX,

    player.groundY -
    3,

    trap.w,

    5

  );

}


/* ============================================================
   SWINGING BLADE
============================================================ */

function drawSwingBlade(
  trap,
  screenX
) {

  const time =
    performance.now() *
    0.002;


  const angle =
    Math.sin(
      time +
      trap.phase
    ) *
    0.75;


  const length =
    145;


  const pivotX =
    screenX;

  const pivotY =
    90;


  const bladeX =
    pivotX +
    Math.sin(
      angle
    ) *
    length;


  const bladeY =
    pivotY +
    Math.cos(
      angle
    ) *
    length;


  ctx.strokeStyle =
    "#888b91";

  ctx.lineWidth = 4;


  ctx.beginPath();

  ctx.moveTo(
    pivotX,
    pivotY
  );

  ctx.lineTo(
    bladeX,
    bladeY
  );

  ctx.stroke();


  ctx.fillStyle =
    "#d6dbe0";


  ctx.beginPath();

  ctx.arc(
    bladeX,
    bladeY,
    25,
    0,
    Math.PI * 2
  );

  ctx.fill();


  ctx.fillStyle =
    "#686e76";


  ctx.fillRect(
    bladeX - 28,
    bladeY - 3,
    56,
    6
  );


  /*
    Invisible player-only damage box.
  */

  if (
    running &&
    distance(

      player.x -
      cameraX +
      player.w / 2,

      player.y +
      player.h / 2,

      bladeX,

      bladeY

    ) <
    39
  ) {

    trapHit(
      35
    );

  }

}


/* ============================================================
   ICE TRAP
============================================================ */

function drawIceTrap(
  trap,
  x
) {

  ctx.fillStyle =
    "#baf4ff";


  ctx.beginPath();

  ctx.moveTo(
    x,
    player.groundY
  );

  ctx.lineTo(
    x + 13,
    player.groundY - 45
  );

  ctx.lineTo(
    x + 24,
    player.groundY
  );

  ctx.fill();


  ctx.beginPath();

  ctx.moveTo(
    x + 20,
    player.groundY
  );

  ctx.lineTo(
    x + 34,
    player.groundY - 37
  );

  ctx.lineTo(
    x + 46,
    player.groundY
  );

  ctx.fill();

}


/* ============================================================
   FIRE VENT
============================================================ */

function drawFireVent(
  trap,
  x
) {

  const active =
    Math.floor(
      trap.timer / 70
    ) %
      2 ===
    0;


  ctx.fillStyle =
    "#38353a";


  ctx.fillRect(
    x,
    player.groundY - 8,
    trap.w,
    8
  );


  if (
    active
  ) {

    for (
      let i = 0;
      i < 5;
      i++
    ) {

      ctx.fillStyle =
        i % 2
          ? "#ff4d0b"
          : "#ffc531";


      ctx.fillRect(

        x +
        i * 8,

        player.groundY -
        45 -
        (
          i % 3
        ) *
        15,

        10,

        50

      );

    }

  }

}


/* ============================================================
   CATAPULT
============================================================ */

function drawCatapult(
  trap,
  x
) {

  /* wheels */

  ctx.fillStyle =
    "#34271a";


  ctx.fillRect(
    x + 3,
    trap.y + 38,
    20,
    20
  );


  ctx.fillRect(
    x + 48,
    trap.y + 38,
    20,
    20
  );


  /* frame */

  ctx.fillStyle =
    "#684525";


  ctx.fillRect(
    x + 8,
    trap.y + 28,
    55,
    12
  );


  ctx.fillRect(
    x + 27,
    trap.y + 2,
    10,
    40
  );


  /* throwing arm */

  ctx.save();


  ctx.translate(
    x + 32,
    trap.y + 14
  );


  ctx.rotate(
    -0.55
  );


  ctx.fillStyle =
    "#815831";


  ctx.fillRect(
    -4,
    -5,
    65,
    9
  );


  /* basket */

  ctx.fillStyle =
    "#28262a";


  ctx.fillRect(
    52,
    -13,
    17,
    17
  );


  ctx.restore();

}


/* ============================================================
   MAGIC PILLAR
============================================================ */

function drawMagicPillar(
  trap,
  x
) {

  const active =
    trap.timer %
      180 >
    115;


  ctx.fillStyle =
    "#3d334c";


  ctx.fillRect(
    x,
    trap.y,
    40,
    80
  );


  ctx.fillStyle =
    "#8650a9";


  ctx.fillRect(
    x + 8,
    trap.y + 8,
    24,
    62
  );


  if (
    active
  ) {

    ctx.fillStyle =
      "rgba(210,90,255,.65)";


    ctx.fillRect(
      x + 12,
      0,
      16,
      trap.y
    );


    ctx.fillStyle =
      "#e7a0ff";


    ctx.fillRect(
      x + 17,
      0,
      6,
      trap.y
    );

  }

}


/* ============================================================
   CATAPULT ROCK DRAW
============================================================ */

function drawCatapultRocks() {

  catapultRocks.forEach(
    rock => {

      const x =
        rock.x -
        cameraX;


      ctx.fillStyle =
        "#47464a";


      ctx.fillRect(
        x - 10,
        rock.y - 10,
        20,
        20
      );


      ctx.fillStyle =
        "#737278";


      ctx.fillRect(
        x - 7,
        rock.y - 7,
        8,
        6
      );

    }
  );

}


/* ============================================================
   CHECKPOINTS
============================================================ */

function drawCheckpoints() {

  checkpoints.forEach(
    checkpoint => {

      const x =
        checkpoint.x -
        cameraX;


      ctx.fillStyle =
        "#70614a";


      ctx.fillRect(
        x + 8,
        checkpoint.y,
        6,
        80
      );


      ctx.fillStyle =
        checkpoint.active
          ? "#64ef84"
          : "#d8ad3f";


      ctx.fillRect(
        x + 14,
        checkpoint.y + 4,
        34,
        20
      );


      if (
        checkpoint.active
      ) {

        ctx.fillStyle =
          "rgba(80,255,130,.16)";


        ctx.fillRect(
          x - 5,
          checkpoint.y - 10,
          60,
          95
        );

      }

    }
  );

}


/* ============================================================
   PORTAL
============================================================ */

function drawPortal() {

  if (
    !exitPortal
  ) {
    return;
  }


  const x =
    exitPortal.x -
    cameraX;


  ctx.fillStyle =
    exitPortal.active
      ? "#69ed38"
      : "#354237";


  ctx.fillRect(
    x,
    exitPortal.y,
    exitPortal.w,
    exitPortal.h
  );


  ctx.fillStyle =
    "#263025";


  ctx.fillRect(
    x + 10,
    exitPortal.y + 7,
    exitPortal.w - 20,
    exitPortal.h - 7
  );


  if (
    exitPortal.active
  ) {

    const pulse =
      Math.sin(
        performance.now() *
        0.01
      ) *
      4;


    ctx.strokeStyle =
      "#86ff54";


    ctx.lineWidth = 6;


    ctx.beginPath();


    ctx.ellipse(

      x +
      exitPortal.w / 2,

      exitPortal.y +
      exitPortal.h / 2,

      20 + pulse,

      42 + pulse,

      0,

      0,

      Math.PI * 2

    );


    ctx.stroke();


    ctx.strokeStyle =
      "#ceffad";


    ctx.lineWidth = 2;


    ctx.beginPath();


    ctx.ellipse(

      x +
      exitPortal.w / 2,

      exitPortal.y +
      exitPortal.h / 2,

      10 + pulse,

      35,

      0,

      0,

      Math.PI * 2

    );


    ctx.stroke();

  }

}


/* ============================================================
   PLAYER DRAW
============================================================ */

function drawPlayer() {

  const x =
    Math.round(
      player.x -
      cameraX
    );

  const y =
    Math.round(
      player.y
    );


  ctx.save();


  if (
    player.hurtTimer >
      0 &&
    Math.floor(
      player.hurtTimer /
      4
    ) %
      2 ===
    0
  ) {

    ctx.globalAlpha =
      0.4;

  }


  if (
    player.facing < 0
  ) {

    ctx.translate(
      x +
      player.w,
      0
    );


    ctx.scale(
      -1,
      1
    );


    drawPlayerSprite(
      0,
      y
    );

  }

  else {

    drawPlayerSprite(
      x,
      y
    );

  }


  ctx.restore();

}


/* ============================================================
   DETAILED PLAYER SPRITE
============================================================ */

function drawPlayerSprite(
  x,
  y
) {

  if (
    player.skin ===
    "void"
  ) {

    drawVoidHorse(
      x - 25,
      y + 21
    );

    drawKnightDetailed(
      x + 2,
      y - 20,
      player.skin,
      false
    );

  }

  else {

    drawKnightDetailed(
      x,
      y,
      player.skin,
      false
    );

  }


  drawHeldWeapon(
    x,
    y
  );

}


/* ============================================================
   ARMOR COLORS
============================================================ */

function armorColors(
  skin,
  evil = false
) {

  if (
    evil
  ) {

    return {

      light:
        "#777c84",

      main:
        "#4b5059",

      dark:
        "#252a31",

      trim:
        "#8c2930",

      glow:
        "#ff3e49"

    };

  }


  if (
    skin ===
    "magma"
  ) {

    return {

      light:
        "#6b6b70",

      main:
        "#29292c",

      dark:
        "#141416",

      trim:
        "#d94617",

      glow:
        "#ff8b20"

    };

  }


  if (
    skin ===
    "ice"
  ) {

    return {

      light:
        "#d4f5ff",

      main:
        "#80bfd4",

      dark:
        "#3d7086",

      trim:
        "#d9ffff",

      glow:
        "#80efff"

    };

  }


  if (
    skin ===
    "void"
  ) {

    return {

      light:
        "#9d68bc",

      main:
        "#4f2868",

      dark:
        "#21102e",

      trim:
        "#b73cff",

      glow:
        "#e16dff"

    };

  }


  return {

    light:
      "#eef1f2",

    main:
      "#a9b0b9",

    dark:
      "#58616d",

    trim:
      "#355b99",

    glow:
      "#88e3ff"

  };

}


/* ============================================================
   DETAILED KNIGHT
============================================================ */

function drawKnightDetailed(
  x,
  y,
  skin,
  evil
) {

  const c =
    armorColors(
      skin,
      evil
    );


  ctx.save();

  ctx.translate(
    x,
    y
  );


  /* shadow */

  ctx.fillStyle =
    "rgba(0,0,0,.25)";


  ctx.fillRect(
    2,
    58,
    34,
    5
  );


  /* cape */

  ctx.fillStyle =
    c.trim;


  ctx.fillRect(
    1,
    25,
    10,
    28
  );


  ctx.fillRect(
    -2,
    34,
    8,
    17
  );


  /* back leg */

  ctx.fillStyle =
    c.dark;


  ctx.fillRect(
    8,
    43,
    9,
    15
  );


  ctx.fillRect(
    23,
    43,
    9,
    15
  );


  /* sabatons */

  ctx.fillStyle =
    "#25272c";


  ctx.fillRect(
    5,
    55,
    14,
    6
  );


  ctx.fillRect(
    21,
    55,
    14,
    6
  );


  /* body undersuit */

  ctx.fillStyle =
    c.dark;


  ctx.fillRect(
    8,
    23,
    26,
    26
  );


  /* breastplate */

  ctx.fillStyle =
    c.main;


  ctx.fillRect(
    10,
    22,
    23,
    22
  );


  /* breastplate highlight */

  ctx.fillStyle =
    c.light;


  ctx.fillRect(
    13,
    24,
    5,
    14
  );


  ctx.fillRect(
    18,
    24,
    10,
    4
  );


  /* center ridge */

  ctx.fillStyle =
    c.dark;


  ctx.fillRect(
    20,
    28,
    4,
    16
  );


  /* waist belt */

  ctx.fillStyle =
    "#4a3427";


  ctx.fillRect(
    8,
    43,
    26,
    5
  );


  ctx.fillStyle =
    c.trim;


  ctx.fillRect(
    19,
    43,
    5,
    5
  );


  /* shoulder armor */

  ctx.fillStyle =
    c.light;


  ctx.fillRect(
    3,
    22,
    11,
    9
  );


  ctx.fillRect(
    30,
    22,
    10,
    9
  );


  ctx.fillStyle =
    c.main;


  ctx.fillRect(
    1,
    27,
    9,
    9
  );


  ctx.fillRect(
    34,
    27,
    8,
    9
  );


  /* neck */

  ctx.fillStyle =
    "#b77852";


  ctx.fillRect(
    15,
    16,
    14,
    8
  );


  /* helmet */

  ctx.fillStyle =
    c.main;


  ctx.fillRect(
    9,
    4,
    27,
    18
  );


  ctx.fillStyle =
    c.light;


  ctx.fillRect(
    13,
    2,
    19,
    6
  );


  /* helmet brow */

  ctx.fillStyle =
    c.dark;


  ctx.fillRect(
    8,
    11,
    29,
    7
  );


  /* visor slots */

  ctx.fillStyle =
    "#10151b";


  ctx.fillRect(
    14,
    13,
    17,
    3
  );


  /* glowing eye */

  ctx.fillStyle =
    c.glow;


  ctx.fillRect(
    26,
    13,
    4,
    2
  );


  /* helmet cheek plates */

  ctx.fillStyle =
    c.main;


  ctx.fillRect(
    8,
    17,
    7,
    8
  );


  ctx.fillRect(
    31,
    17,
    7,
    8
  );


  /* plume or horns */

  if (
    skin ===
    "void"
  ) {

    ctx.fillStyle =
      "#21102e";


    ctx.fillRect(
      7,
      -5,
      5,
      10
    );


    ctx.fillRect(
      33,
      -5,
      5,
      10
    );


    ctx.fillRect(
      4,
      -10,
      5,
      7
    );


    ctx.fillRect(
      36,
      -10,
      5,
      7
    );

  }

  else {

    ctx.fillStyle =
      c.trim;


    ctx.fillRect(
      19,
      -4,
      5,
      8
    );

  }


  /*
    Armor crack effects
  */

  if (
    skin ===
    "magma"
  ) {

    ctx.fillStyle =
      "#ff7b19";


    ctx.fillRect(
      15,
      30,
      3,
      7
    );


    ctx.fillRect(
      18,
      35,
      6,
      3
    );


    ctx.fillRect(
      25,
      38,
      3,
      5
    );

  }


  if (
    skin ===
    "ice"
  ) {

    ctx.fillStyle =
      "#eaffff";


    ctx.fillRect(
      11,
      21,
      6,
      3
    );


    ctx.fillRect(
      30,
      20,
      5,
      4
    );

  }


  ctx.restore();

}


/* ============================================================
   BETTER SWORD / BOW / SHIELD
============================================================ */

function drawHeldWeapon(
  x,
  y
) {

  ctx.save();


  ctx.translate(
    x + 28,
    y + 31
  );


  if (
    player.weapon ===
    "sword"
  ) {

    let angle =
      0.22;


    if (
      player.swordTimer > 0
    ) {

      const progress =

        1 -
        player.swordTimer /
        18;


      angle =
        -1.15 +
        progress *
        2.2;

    }


    ctx.rotate(
      angle
    );


    drawDetailedSword(
      0,
      0
    );

  }


  if (
    player.weapon ===
    "bow"
  ) {

    drawDetailedBow(
      0,
      0
    );

  }


  if (
    player.weapon ===
    "shield"
  ) {

    drawDetailedShield(
      5,
      -14
    );

  }


  ctx.restore();

}


/* ============================================================
   REALISTIC PIXEL SWORD
============================================================ */

function drawDetailedSword(
  x,
  y
) {

  /*
    pommel
  */

  ctx.fillStyle =
    "#d2ac48";


  ctx.fillRect(
    x - 8,
    y - 3,
    7,
    7
  );


  /*
    grip
  */

  ctx.fillStyle =
    "#513421";


  ctx.fillRect(
    x - 2,
    y - 3,
    14,
    7
  );


  ctx.fillStyle =
    "#806047";


  ctx.fillRect(
    x + 1,
    y - 3,
    3,
    7
  );


  ctx.fillRect(
    x + 7,
    y - 3,
    3,
    7
  );


  /*
    crossguard
  */

  ctx.fillStyle =
    "#c69c3c";


  ctx.fillRect(
    x + 11,
    y - 10,
    5,
    20
  );


  ctx.fillRect(
    x + 8,
    y - 9,
    11,
    4
  );


  ctx.fillRect(
    x + 8,
    y + 5,
    11,
    4
  );


  /*
    blade dark edge
  */

  ctx.fillStyle =
    "#828991";


  ctx.fillRect(
    x + 16,
    y - 5,
    48,
    10
  );


  /*
    main steel blade
  */

  ctx.fillStyle =
    "#d9dfe3";


  ctx.fillRect(
    x + 18,
    y - 4,
    44,
    8
  );


  /*
    blade highlight
  */

  ctx.fillStyle =
    "#ffffff";


  ctx.fillRect(
    x + 21,
    y - 3,
    37,
    2
  );


  /*
    fuller
  */

  ctx.fillStyle =
    "#aeb6bf";


  ctx.fillRect(
    x + 24,
    y + 1,
    33,
    2
  );


  /*
    pointed tip
  */

  ctx.fillStyle =
    "#d9dfe3";


  ctx.beginPath();


  ctx.moveTo(
    x + 62,
    y - 4
  );


  ctx.lineTo(
    x + 74,
    y
  );


  ctx.lineTo(
    x + 62,
    y + 4
  );


  ctx.fill();

}


/* ============================================================
   BOW
============================================================ */

function drawDetailedBow(
  x,
  y
) {

  ctx.strokeStyle =
    "#966632";

  ctx.lineWidth = 5;


  ctx.beginPath();


  ctx.moveTo(
    x + 13,
    y - 23
  );


  ctx.quadraticCurveTo(
    x + 40,
    y,
    x + 13,
    y + 23
  );


  ctx.stroke();


  ctx.strokeStyle =
    "#e4ded0";

  ctx.lineWidth = 1;


  ctx.beginPath();


  ctx.moveTo(
    x + 13,
    y - 23
  );


  ctx.lineTo(
    x + 7,
    y
  );


  ctx.lineTo(
    x + 13,
    y + 23
  );


  ctx.stroke();


  /* arrow nocked */

  if (
    mouse.down
  ) {

    ctx.fillStyle =
      "#d3ba82";


    ctx.fillRect(
      x + 6,
      y - 1,
      38,
      3
    );


    ctx.fillStyle =
      "#dce3e7";


    ctx.beginPath();


    ctx.moveTo(
      x + 44,
      y - 4
    );


    ctx.lineTo(
      x + 52,
      y
    );


    ctx.lineTo(
      x + 44,
      y + 4
    );


    ctx.fill();

  }

}


/* ============================================================
   SHIELD
============================================================ */

function drawDetailedShield(
  x,
  y
) {

  ctx.fillStyle =
    "#586472";


  ctx.fillRect(
    x,
    y,
    25,
    35
  );


  ctx.fillStyle =
    "#b4bdc7";


  ctx.fillRect(
    x + 3,
    y + 3,
    19,
    27
  );


  ctx.fillStyle =
    "#425e91";


  ctx.fillRect(
    x + 10,
    y + 5,
    5,
    22
  );


  ctx.fillRect(
    x + 5,
    y + 13,
    15,
    5
  );


  ctx.fillStyle =
    "#e6ce69";


  ctx.fillRect(
    x + 10,
    y + 13,
    5,
    5
  );

}


/* ============================================================
   VOID HORSE
============================================================ */

function drawVoidHorse(
  x,
  y
) {

  const c =
    armorColors(
      "void"
    );


  /* legs */

  ctx.fillStyle =
    "#18101f";


  ctx.fillRect(
    x + 13,
    y + 28,
    8,
    22
  );


  ctx.fillRect(
    x + 45,
    y + 28,
    8,
    22
  );


  /* body */

  ctx.fillStyle =
    "#291633";


  ctx.fillRect(
    x + 8,
    y + 8,
    52,
    30
  );


  /* armor */

  ctx.fillStyle =
    c.main;


  ctx.fillRect(
    x + 14,
    y + 5,
    39,
    16
  );


  ctx.fillStyle =
    c.trim;


  ctx.fillRect(
    x + 19,
    y + 9,
    25,
    4
  );


  /* neck */

  ctx.fillStyle =
    "#21112c";


  ctx.fillRect(
    x + 50,
    y - 8,
    16,
    28
  );


  /* head */

  ctx.fillStyle =
    c.dark;


  ctx.fillRect(
    x + 57,
    y - 17,
    25,
    19
  );


  /* eye */

  ctx.fillStyle =
    c.glow;


  ctx.fillRect(
    x + 72,
    y - 12,
    4,
    3
  );


  /* horns */

  ctx.fillStyle =
    "#0b0710";


  ctx.fillRect(
    x + 60,
    y - 28,
    5,
    12
  );


  ctx.fillRect(
    x + 76,
    y - 27,
    5,
    12
  );


  ctx.fillRect(
    x + 57,
    y - 34,
    5,
    8
  );


  ctx.fillRect(
    x + 80,
    y - 33,
    5,
    8
  );


  /* purple mist */

  ctx.fillStyle =
    "rgba(196,76,255,.4)";


  ctx.fillRect(
    x + 2,
    y + 36,
    12,
    5
  );


  ctx.fillRect(
    x - 5,
    y + 43,
    8,
    4
  );

}


/* ============================================================
   ENEMY DRAWING
============================================================ */

function drawEnemies() {

  enemies.forEach(
    enemy => {

      if (
        enemy.dead
      ) {
        return;
      }


      let x =
        Math.round(
          enemy.x -
          cameraX
        );


      if (
        x < -120 ||
        x > W + 120
      ) {

        return;

      }


      ctx.save();


      if (
        enemy.hurt > 0 &&
        enemy.hurt % 2
      ) {

        ctx.globalAlpha =
          0.4;

      }


      if (
        enemy.facing < 0
      ) {

        ctx.translate(
          x +
          enemy.w,
          0
        );


        ctx.scale(
          -1,
          1
        );


        drawEnemySprite(
          enemy,
          0
        );

      }

      else {

        drawEnemySprite(
          enemy,
          x
        );

      }


      ctx.restore();


      if (
        !enemy.boss
      ) {

        drawEnemyHP(
          enemy,
          x
        );

      }

    }
  );

}


/* ============================================================
   ENEMY SPRITE
============================================================ */

function drawEnemySprite(
  enemy,
  x
) {

  const scale =
    enemy.boss
      ? 1.35
      :
      enemy.type ===
      "heavy"
        ? 1.15
        : 1;


  ctx.save();


  ctx.translate(
    x,
    enemy.y
  );


  ctx.scale(
    scale,
    scale
  );


  drawKnightDetailed(
    0,
    0,
    "original",
    true
  );


  /*
    Enemy sword
  */

  if (
    enemy.type !==
    "archer"
  ) {

    ctx.save();


    ctx.translate(
      31,
      32
    );


    ctx.rotate(
      0.22
    );


    drawDetailedSword(
      0,
      0
    );


    ctx.restore();

  }


  if (
    enemy.type ===
    "shield"
  ) {

    drawDetailedShield(
      30,
      19
    );

  }


  if (
    enemy.type ===
    "archer"
  ) {

    ctx.save();


    ctx.translate(
      31,
      31
    );


    drawDetailedBow(
      0,
      0
    );


    ctx.restore();

  }


  if (
    enemy.boss
  ) {

    /*
      Boss crown.
    */

    ctx.fillStyle =
      currentLevel === 9
        ? "#c33cff"
        : "#d2a742";


    ctx.fillRect(
      12,
      -9,
      24,
      7
    );


    ctx.fillRect(
      13,
      -16,
      5,
      8
    );


    ctx.fillRect(
      22,
      -19,
      5,
      11
    );


    ctx.fillRect(
      31,
      -16,
      5,
      8
    );

  }


  ctx.restore();

}


/* ============================================================
   ENEMY HP
============================================================ */

function drawEnemyHP(
  enemy,
  x
) {

  const width =
    enemy.type ===
    "heavy"
      ? 50
      : 36;


  ctx.fillStyle =
    "#1a0508";


  ctx.fillRect(
    x,
    enemy.y - 8,
    width,
    5
  );


  ctx.fillStyle =
    "#d93443";


  ctx.fillRect(

    x,

    enemy.y - 8,

    width *
    (
      enemy.hp /
      enemy.maxHp
    ),

    5

  );

}


/* ============================================================
   ARROW DRAWING
============================================================ */

function drawPlayerArrows() {

  arrows.forEach(
    arrow => {

      const x =
        arrow.x -
        cameraX;


      ctx.save();


      ctx.translate(
        x,
        arrow.y
      );


      ctx.rotate(
        arrow.angle
      );


      /* shaft */

      ctx.fillStyle =
        "#d7bd7f";


      ctx.fillRect(
        -13,
        -1,
        25,
        3
      );


      /* metal arrow head */

      ctx.fillStyle =
        "#dbe2e6";


      ctx.beginPath();


      ctx.moveTo(
        12,
        -4
      );


      ctx.lineTo(
        21,
        0
      );


      ctx.lineTo(
        12,
        4
      );


      ctx.fill();


      /* feathers */

      ctx.fillStyle =
        "#aa3f3f";


      ctx.fillRect(
        -14,
        -5,
        6,
        4
      );


      ctx.fillRect(
        -14,
        2,
        6,
        4
      );


      ctx.restore();

    }
  );

}


/* ============================================================
   ENEMY PROJECTILES
============================================================ */

function drawEnemyProjectiles() {

  enemyProjectiles.forEach(
    projectile => {

      const x =
        projectile.x -
        cameraX;


      if (
        projectile.arrow
      ) {

        const angle =
          Math.atan2(
            projectile.vy,
            projectile.vx
          );


        ctx.save();


        ctx.translate(
          x,
          projectile.y
        );


        ctx.rotate(
          angle
        );


        ctx.fillStyle =
          "#ab875b";


        ctx.fillRect(
          -10,
          -1,
          21,
          3
        );


        ctx.fillStyle =
          "#cfd2d5";


        ctx.beginPath();


        ctx.moveTo(
          10,
          -4
        );


        ctx.lineTo(
          17,
          0
        );


        ctx.lineTo(
          10,
          4
        );


        ctx.fill();


        ctx.restore();

      }

      else {

        ctx.fillStyle =
          "#bc45ef";


        ctx.fillRect(
          x - 7,
          projectile.y - 7,
          14,
          14
        );


        ctx.fillStyle =
          "#f1a5ff";


        ctx.fillRect(
          x - 3,
          projectile.y - 3,
          6,
          6
        );

      }

    }
  );

}


/* ============================================================
   PARTICLES DRAW
============================================================ */

function drawParticles() {

  particles.forEach(
    particle => {

      ctx.fillStyle =
        particle.color;


      ctx.fillRect(

        Math.round(
          particle.x -
          cameraX
        ),

        Math.round(
          particle.y
        ),

        particle.size,

        particle.size

      );

    }
  );

}


/* ============================================================
   BOSS HUD
============================================================ */

function updateBossHUD(
  enemy,
  dist
) {

  if (
    enemy.dead
  ) {

    bossHUD.style.display =
      "none";

    return;

  }


  if (
    dist < 760
  ) {

    bossHUD.style.display =
      "block";


    bossName.textContent =
      enemy.name;


    bossFill.style.width =
      `${
        Math.max(
          0,
          (
            enemy.hp /
            enemy.maxHp
          ) *
          100
        )
      }%`;

  }

  else {

    bossHUD.style.display =
      "none";

  }

}


/* ============================================================
   HUD
============================================================ */

function updateHUD() {

  const hp =
    clamp(
      player.hp,
      0,
      player.maxHp
    );


  hpFill.style.width =
    `${
      hp /
      player.maxHp *
      100
    }%`;


  hpNumber.textContent =
    `${Math.ceil(hp)} / ${player.maxHp}`;


  killsText.textContent =
    kills;

}


/* ============================================================
   SMALL ENVIRONMENT FX
============================================================ */

function drawStars() {

  ctx.fillStyle =
    "#fff";


  for (
    let i = 0;
    i < 75;
    i++
  ) {

    const x =

      (
        i * 139 -
        cameraX *
        0.05
      ) %
      W;


    const y =
      (
        i * 71
      ) %
      300;


    ctx.fillRect(

      x < 0
        ? x + W
        : x,

      y,

      i % 8 === 0
        ? 3
        : 2,

      i % 8 === 0
        ? 3
        : 2

    );

  }

}


function drawForestStuff() {

  for (
    let i = 0;
    i < 10;
    i++
  ) {

    const x =

      (
        i * 155 -
        cameraX *
        0.34
      ) %
      1200;


    ctx.fillStyle =
      "#3b2d24";


    ctx.fillRect(
      x,
      170,
      28,
      275
    );


    ctx.fillStyle =
      "#385a3c";


    ctx.fillRect(
      x - 35,
      115,
      95,
      60
    );

  }

}


function drawFieldStuff() {

  ctx.fillStyle =
    "#d4a843";


  for (
    let i = 0;
    i < 50;
    i++
  ) {

    const x =
      (
        i * 29 -
        cameraX *
        0.45
      ) %
      W;


    ctx.fillRect(
      x,
      400,
      3,
      45
    );


    ctx.fillRect(
      x - 3,
      405,
      7,
      5
    );

  }

}


function drawSnow() {

  const t =
    performance.now() *
    0.04;


  ctx.fillStyle =
    "#fff";


  for (
    let i = 0;
    i < 75;
    i++
  ) {

    ctx.fillRect(

      (
        i * 71 +
        t *
        (
          i % 3 +
          1
        )
      ) %
      W,

      (
        i * 57 +
        t
      ) %
      430,

      3,

      3

    );

  }

}


function drawEmbers() {

  const t =
    performance.now() *
    0.04;


  for (
    let i = 0;
    i < 40;
    i++
  ) {

    ctx.fillStyle =
      i % 2
        ? "#ff6418"
        : "#ffca39";


    ctx.fillRect(

      (
        i * 101 +
        t
      ) %
      W,

      430 -
      (
        (
          i * 49 +
          t *
          2
        ) %
        400
      ),

      3,

      4

    );

  }

}


function drawMoonEarth() {

  ctx.fillStyle =
    "#3983d1";


  ctx.fillRect(
    770,
    65,
    67,
    67
  );


  ctx.fillStyle =
    "#72b96a";


  ctx.fillRect(
    786,
    80,
    22,
    13
  );


  ctx.fillRect(
    810,
    105,
    16,
    9
  );

}


function drawNebula() {

  ctx.fillStyle =
    "rgba(130,45,170,.18)";


  ctx.fillRect(
    120,
    100,
    600,
    150
  );


  ctx.fillStyle =
    "rgba(60,60,170,.14)";


  ctx.fillRect(
    430,
    180,
    450,
    100
  );

}


function drawFog() {

  const time =
    performance.now() *
    0.02;


  ctx.fillStyle =
    "rgba(190,220,180,.08)";


  for (
    let i = 0;
    i < 6;
    i++
  ) {

    ctx.fillRect(

      (
        i * 220 +
        time
      ) %
      1300 -
      200,

      290 +
      i % 3 *
      40,

      270,

      35

    );

  }

}


function drawDungeonDetails() {

  for (
    let i = 0;
    i < 8;
    i++
  ) {

    ctx.fillStyle =
      "#a746be";


    ctx.fillRect(
      80 +
      i * 130,
      180,
      17,
      50
    );

  }

}


function drawClouds() {

  ctx.fillStyle =
    "rgba(255,255,255,.55)";


  for (
    let i = 0;
    i < 7;
    i++
  ) {

    const x =

      (
        i * 185 -
        cameraX *
        0.18
      ) %
      1200;


    ctx.fillRect(
      x,
      100 +
      i % 3 *
      60,
      120,
      25
    );


    ctx.fillRect(
      x + 25,
      85 +
      i % 3 *
      60,
      65,
      20
    );

  }

}


/* ============================================================
   DRAW
============================================================ */

function draw() {

  ctx.clearRect(
    0,
    0,
    W,
    H
  );


  drawEnvironment();

  drawDecorations();

  drawTraps();

  drawCheckpoints();

  drawPortal();

  drawEnemies();

  drawPlayer();

  drawPlayerArrows();

  drawEnemyProjectiles();

  drawCatapultRocks();

  drawParticles();

}


/* ============================================================
   LOOP
============================================================ */

function loop() {

  update();

  draw();

  requestAnimationFrame(
    loop
  );

}


/* ============================================================
   START GAME
============================================================ */

function startGame(
  index
) {

  closeOverlays();

  buildLevel(
    index
  );

  running =
    true;

}


/* ============================================================
   RESPAWN
============================================================ */

function respawn() {

  player.hp =
    100;

  player.x =
    player.checkpointX;

  player.y =
    300;

  player.vx = 0;
  player.vy = 0;

  player.hurtTimer =
    60;

  closeOverlays();

  running =
    true;

  updateHUD();

}


/* ============================================================
   LEVEL MENU
============================================================ */

function createLevelButtons() {

  levelButtons.innerHTML =
    "";


  levels.forEach(
    (
      level,
      index
    ) => {

      const button =
        document.createElement(
          "button"
        );


      button.className =
        "level-button";


      const unlocked =
        index === 0 ||
        highestCompleted >=
          index;


      if (
        !unlocked
      ) {

        button.classList.add(
          "locked"
        );

        button.disabled =
          true;

      }


      button.innerHTML =

        `LEVEL ${index + 1}<br>
         ${level.name}
         ${
           unlocked
             ? ""
             : "<br>🔒 LOCKED"
         }`;


      button.addEventListener(
        "click",
        () => {

          startGame(
            index
          );

        }
      );


      levelButtons
        .appendChild(
          button
        );

    }
  );

}


/* ============================================================
   ARMOR UNLOCKS
============================================================ */

function skinUnlocked(
  skin
) {

  if (
    skin ===
    "original"
  ) {

    return true;

  }


  if (
    skin ===
    "magma"
  ) {

    return (
      highestCompleted >= 3
    );

  }


  if (
    skin ===
    "ice"
  ) {

    return (
      highestCompleted >= 5
    );

  }


  if (
    skin ===
    "void"
  ) {

    return (
      highestCompleted >= 10
    );

  }


  return false;

}


/* ============================================================
   GARAGE
============================================================ */

function updateGarage() {

  document
    .querySelectorAll(
      ".armor-card"
    )
    .forEach(
      card => {

        const skin =
          card.dataset.skin;


        const unlocked =
          skinUnlocked(
            skin
          );


        card.classList
          .toggle(
            "locked",
            !unlocked
          );


        card.classList
          .toggle(
            "equipped",
            equippedSkin ===
              skin
          );


        const button =
          card.querySelector(
            ".equipArmor"
          );


        button.disabled =
          !unlocked;


        button.textContent =

          equippedSkin ===
          skin
            ?
            "EQUIPPED"
            :
            unlocked
              ?
              "EQUIP"
              :
              "LOCKED";

      }
    );


  document
    .getElementById(
      "equippedText"
    )
    .textContent =

      `EQUIPPED: ${
        equippedSkin
          .toUpperCase()
      } KNIGHT`;


  drawGaragePreviews();

}


/* ============================================================
   GARAGE PREVIEWS
============================================================ */

function drawGaragePreviews() {

  document
    .querySelectorAll(
      ".armor-card"
    )
    .forEach(
      card => {

        const skin =
          card.dataset.skin;


        const preview =
          card.querySelector(
            ".skin-preview"
          );


        const pctx =
          preview.getContext(
            "2d"
          );


        pctx.imageSmoothingEnabled =
          false;


        pctx.clearRect(
          0,
          0,
          preview.width,
          preview.height
        );


        pctx.fillStyle =
          "#202a3b";


        pctx.fillRect(
          0,
          0,
          160,
          150
        );


        /*
          Temporarily swap main canvas
          context reference for preview.

          Easier method:
          manually recreate pixel knight
          using preview context.
        */


        drawPreviewKnight(
          pctx,
          skin
        );

      }
    );

}


/* ============================================================
   PREVIEW KNIGHT
============================================================ */

function drawPreviewKnight(
  pctx,
  skin
) {

  const c =
    armorColors(
      skin
    );


  const scale =
    2;


  pctx.save();


  pctx.translate(
    skin === "void"
      ? 28
      : 47,
    25
  );


  pctx.scale(
    scale,
    scale
  );


  if (
    skin ===
    "void"
  ) {

    /* horse */

    pctx.fillStyle =
      "#21142b";


    pctx.fillRect(
      -12,
      42,
      50,
      18
    );


    pctx.fillRect(
      27,
      30,
      13,
      25
    );


    pctx.fillRect(
      34,
      24,
      20,
      14
    );


    pctx.fillStyle =
      c.glow;


    pctx.fillRect(
      47,
      28,
      3,
      2
    );

  }


  /* legs */

  pctx.fillStyle =
    c.dark;


  pctx.fillRect(
    9,
    42,
    8,
    14
  );


  pctx.fillRect(
    23,
    42,
    8,
    14
  );


  /* torso */

  pctx.fillStyle =
    c.main;


  pctx.fillRect(
    9,
    21,
    24,
    25
  );


  pctx.fillStyle =
    c.light;


  pctx.fillRect(
    12,
    23,
    6,
    15
  );


  pctx.fillStyle =
    c.dark;


  pctx.fillRect(
    20,
    25,
    4,
    19
  );


  /* shoulders */

  pctx.fillStyle =
    c.light;


  pctx.fillRect(
    3,
    23,
    10,
    9
  );


  pctx.fillRect(
    30,
    23,
    10,
    9
  );


  /* helmet */

  pctx.fillStyle =
    c.main;


  pctx.fillRect(
    9,
    3,
    27,
    19
  );


  pctx.fillStyle =
    c.light;


  pctx.fillRect(
    13,
    1,
    18,
    5
  );


  pctx.fillStyle =
    c.dark;


  pctx.fillRect(
    8,
    11,
    29,
    7
  );


  pctx.fillStyle =
    c.glow;


  pctx.fillRect(
    27,
    13,
    4,
    2
  );


  /* horns */

  if (
    skin ===
    "void"
  ) {

    pctx.fillStyle =
      "#13091b";


    pctx.fillRect(
      8,
      -7,
      5,
      10
    );


    pctx.fillRect(
      32,
      -7,
      5,
      10
    );

  }


  pctx.restore();

}


/* ============================================================
   EQUIP ARMOR
============================================================ */

document
  .querySelectorAll(
    ".equipArmor"
  )
  .forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          const skin =
            button.dataset.skin;


          if (
            !skinUnlocked(
              skin
            )
          ) {

            return;

          }


          equippedSkin =
            skin;


          player.skin =
            skin;


          localStorage.setItem(

            "pixelKnightSkin",

            skin

          );


          updateGarage();

        }
      );

    }
  );


/* ============================================================
   MENU BUTTON EVENTS
============================================================ */

document
  .getElementById(
    "playBtn"
  )
  .addEventListener(
    "click",
    () => {

      startGame(
        0
      );

    }
  );


document
  .getElementById(
    "levelsBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      createLevelButtons();

      levelMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "garageBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      updateGarage();

      garageMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "controlsBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      controlsMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .querySelectorAll(
    ".backBtn"
  )
  .forEach(
    button => {

      button.addEventListener(
        "click",
        () => {

          closeOverlays();

          mainMenu
            .classList
            .add(
              "active"
            );

        }
      );

    }
  );


document
  .getElementById(
    "respawnBtn"
  )
  .addEventListener(
    "click",
    respawn
  );


document
  .getElementById(
    "deathMenuBtn"
  )
  .addEventListener(
    "click",
    () => {

      running =
        false;

      closeOverlays();

      mainMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "nextBtn"
  )
  .addEventListener(
    "click",
    () => {

      const next =
        Math.min(
          currentLevel + 1,
          9
        );


      startGame(
        next
      );

    }
  );


document
  .getElementById(
    "completeGarageBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      updateGarage();

      garageMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "completeMenuBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      mainMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "victoryGarageBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      updateGarage();

      garageMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "victoryMenuBtn"
  )
  .addEventListener(
    "click",
    () => {

      closeOverlays();

      mainMenu
        .classList
        .add(
          "active"
        );

    }
  );


document
  .getElementById(
    "pauseBtn"
  )
  .addEventListener(
    "click",
    () => {

      running =
        false;

      closeOverlays();

      mainMenu
        .classList
        .add(
          "active"
        );

    }
  );


/* ============================================================
   INITIALIZE
============================================================ */

player.skin =
  equippedSkin;

buildLevel(0);

createLevelButtons();

updateGarage();

updateHUD();

requestAnimationFrame(
  loop
);

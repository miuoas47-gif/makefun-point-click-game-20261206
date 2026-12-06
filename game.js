// Ship It Before the Coffee Runs Out
// A tiny original point-and-click adventure. Pure logic, no DOM, no
// network, no randomness: the same module drives the browser game
// (index.html) and the deterministic playthrough in main.ts.
//
// Premise: you are Pip, a junior release agent. The deploy is due, the
// office coffee pot is empty, and the server room door wants a keycard
// and a code. Find the key, brew the coffee, wake your brain up, crack
// the code, and ship it.

const DEPLOY_CODE = "SHIPIT";

// Every clickable thing in the game. `scene` groups them; `label` is
// what the player sees; `blurb` is the look-at text.
const OBJECTS = {
  plant: {
    scene: "office",
    label: "Succulent (Gerald)",
    blurb: "A sad little succulent named Gerald. He has seen things. Mostly standups.",
  },
  mug: {
    scene: "office",
    label: "Mug",
    blurb: "Your mug. It says WORLD'S OKAYEST RELEASE AGENT. It is not wrong.",
  },
  coffeeMachine: {
    scene: "office",
    label: "Coffee machine",
    blurb: "The office coffee machine. It gurgles with quiet menace.",
  },
  drawer: {
    scene: "office",
    label: "Desk drawer",
    blurb: "Your desk drawer. It is locked, because you locked it, because you are like that.",
  },
  laptop: {
    scene: "office",
    label: "Laptop",
    blurb: "Your laptop. The deploy terminal blinks at you, judgemental and patient.",
  },
  whiteboard: {
    scene: "office",
    label: "Whiteboard",
    blurb: "The whiteboard reads: SHIP IT. Below, in smaller writing: please. - mgmt",
  },
  poster: {
    scene: "office",
    label: "Motivational poster",
    blurb: "A poster of a cat hanging from a branch: HANG IN THERE. The cat looks tired.",
  },
  door: {
    scene: "office",
    label: "Server room door",
    blurb: "The server room door. Keycard reader, glowing red. The hum of destiny, or fans.",
  },
  serverRack: {
    scene: "server",
    label: "Server rack",
    blurb: "A rack of servers, blinking in a rhythm that is almost a song. Almost.",
  },
  deployButton: {
    scene: "server",
    label: "Big red DEPLOY button",
    blurb: "A big red button under a flip-up cover, labelled DEPLOY. It wants to be pressed.",
  },
  fireExtinguisher: {
    scene: "server",
    label: "Fire extinguisher",
    blurb: "A fire extinguisher, for emergencies and for leaning on while thinking.",
  },
};

const ITEMS = {
  deskKey: { label: "Desk key", blurb: "A small brass key. It smells faintly of Gerald." },
  mug: { label: "Empty mug", blurb: "An empty mug. Potential, in ceramic form." },
  coffee: { label: "Hot coffee", blurb: "Hot coffee. Drink it and become briefly unstoppable." },
  keycard: { label: "Server keycard", blurb: "A keycard that says SERVER ROOM - PIP. You feel important." },
  note: { label: "Sticky note", blurb: "A sticky note in your own handwriting. It says something." },
};

function newGame() {
  return {
    scene: "office",
    inventory: [],
    flags: {
      keyFound: false,
      drawerOpen: false,
      coffeeBrewed: false,
      caffeinated: false,
      noteRead: false,
      codeEntered: false,
      doorOpen: false,
    },
    clicks: 0,
    won: false,
    messages: [],
  };
}

function has(state, item) {
  return state.inventory.includes(item);
}

function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

function take(state, item) {
  state.inventory = state.inventory.filter((i) => i !== item);
}

function say(state, text) {
  state.messages.push(text);
  return text;
}

function look(state, id) {
  const obj = OBJECTS[id];
  if (!obj) return say(state, "There is nothing like that here.");
  if (obj.scene !== state.scene) return say(state, "That is not in this room.");
  return say(state, obj.blurb);
}

// Click an object in the current scene. Returns the message shown.
function clickObject(state, id) {
  const obj = OBJECTS[id];
  if (!obj) return say(state, "You click at nothing in particular. Bold strategy.");
  if (obj.scene !== state.scene) return say(state, "That is not in this room.");
  state.clicks += 1;

  switch (id) {
    case "plant": {
      if (!state.flags.keyFound) {
        state.flags.keyFound = true;
        give(state, "deskKey");
        return say(state, "You lift Gerald. Under the pot: a desk key! Gerald knew all along.");
      }
      return say(state, "Gerald the succulent nods, inasmuch as a succulent can nod.");
    }
    case "mug": {
      if (has(state, "mug") || has(state, "coffee")) {
        return say(state, "You already have the mug. It is with you, spiritually and literally.");
      }
      give(state, "mug");
      return say(state, "You take the mug. WORLD'S OKAYEST RELEASE AGENT, reporting for duty.");
    }
    case "coffeeMachine": {
      if (state.flags.coffeeBrewed && !has(state, "coffee")) {
        return say(state, "The machine is empty now. It has given all it had. Respect.");
      }
      if (has(state, "mug")) {
        take(state, "mug");
        give(state, "coffee");
        state.flags.coffeeBrewed = true;
        return say(state, "GLUG GLUG GLUG. You brew a perfect cup. The machine salutes you.");
      }
      return say(state, "The machine gurgles hopefully. It needs a mug under its spout first.");
    }
    case "drawer": {
      if (state.flags.drawerOpen) {
        return say(state, "The drawer hangs open, empty now except for a single paperclip of destiny.");
      }
      if (has(state, "deskKey")) {
        state.flags.drawerOpen = true;
        give(state, "keycard");
        give(state, "note");
        return say(state, "Click! Inside: your server keycard and a sticky note in your own handwriting.");
      }
      return say(state, "Locked. The key is around here somewhere. Gerald looks shifty.");
    }
    case "laptop": {
      if (!state.flags.caffeinated) {
        return say(state, "Your brain is buffering. The terminal can wait. Coffee first.");
      }
      if (state.flags.codeEntered) {
        return say(state, "Deploy sequence armed. The server room awaits, hero.");
      }
      return say(state, "TERMINAL: enter deploy code. (Hint: the sticky note knows.)");
    }
    case "whiteboard":
      return say(state, "SHIP IT, says the whiteboard. Below: please. - mgmt. You feel seen.");
    case "poster":
      return say(state, "HANG IN THERE, says the cat. You hang in there. The cat would want that.");
    case "door": {
      if (state.flags.doorOpen) {
        state.scene = "server";
        return say(state, "You step into the server room. It hums. It is beautiful.");
      }
      if (!has(state, "keycard")) {
        return say(state, "The keycard reader blinks red. No keycard, no server room.");
      }
      if (!state.flags.codeEntered) {
        return say(state, "The reader accepts your keycard, but the keypad wants the deploy code first.");
      }
      state.flags.doorOpen = true;
      state.scene = "server";
      return say(state, "BEEP. Green light. The server room door swings open like a curtain rising.");
    }
    case "serverRack":
      return say(state, "The servers blink in a rhythm that is almost a song. You hum along.");
    case "fireExtinguisher":
      return say(state, "You give the extinguisher a reassuring pat. It has never been used. Good.");
    case "deployButton": {
      if (state.flags.codeEntered) {
        state.won = true;
        return say(state, "You press DEPLOY. Lights cascade. Somewhere, a build turns green. SHIPPED!");
      }
      return say(state, "The button cover will not lift. The deploy code has not been entered yet.");
    }
    default:
      return say(state, obj.blurb);
  }
}

// Use an inventory item. Returns the message shown.
function useItem(state, item) {
  if (!has(state, item)) return say(state, "You do not have that.");
  state.clicks += 1;
  switch (item) {
    case "coffee": {
      take(state, "coffee");
      give(state, "mug");
      state.flags.caffeinated = true;
      return say(state, "You drink the coffee. Your brain boots up. You are briefly unstoppable.");
    }
    case "note": {
      state.flags.noteRead = true;
      return say(state, "The sticky note reads: DEPLOY CODE IS " + DEPLOY_CODE + ". (You wrote this. Past you is a legend.)");
    }
    case "keycard":
      return say(state, "You wave the keycard at nothing. It beeps, satisfied, at no reader.");
    case "deskKey":
      return say(state, "A small brass key. It has already done its one job, and done it well.");
    case "mug":
      return say(state, "An empty mug. It dreams of coffee. Soon, little friend. Soon.");
    default:
      return say(state, "You fiddle with it. Nothing happens, but you feel productive.");
  }
}

// Type the deploy code into the laptop terminal.
function typeCode(state, code) {
  state.clicks += 1;
  if (state.scene !== "office") return say(state, "No terminal here. The servers just hum.");
  if (!state.flags.caffeinated) {
    return say(state, "Your fingers hover over the keys. Your brain is buffering. Coffee first.");
  }
  if (String(code).trim().toUpperCase() === DEPLOY_CODE) {
    state.flags.codeEntered = true;
    return say(state, "ACCESS GRANTED. Deploy sequence armed. The server room is yours.");
  }
  return say(state, "ACCESS DENIED. The terminal shakes its head, digitally. Check the sticky note.");
}

function isWon(state) {
  return state.won === true;
}

function objectsInScene(state) {
  return Object.keys(OBJECTS).filter((id) => OBJECTS[id].scene === state.scene);
}

// The one true winning walkthrough, in order. Deterministic: no clock,
// no randomness, no network anywhere in this module.
function solve() {
  return [
    { action: "click", target: "plant" },
    { action: "click", target: "mug" },
    { action: "click", target: "drawer" },
    { action: "click", target: "coffeeMachine" },
    { action: "use", target: "coffee" },
    { action: "use", target: "note" },
    { action: "click", target: "laptop" },
    { action: "type", target: DEPLOY_CODE },
    { action: "click", target: "door" },
    { action: "click", target: "deployButton" },
  ];
}

// Play the winning walkthrough on a fresh game and return the full log.
function playthrough() {
  const state = newGame();
  const steps = [];
  for (const step of solve()) {
    let message;
    if (step.action === "click") message = clickObject(state, step.target);
    else if (step.action === "use") message = useItem(state, step.target);
    else if (step.action === "type") message = typeCode(state, step.target);
    steps.push({
      action: step.action,
      target: step.target,
      message,
      scene: state.scene,
      inventory: [...state.inventory],
      won: state.won,
    });
  }
  return { steps, won: state.won, clicks: state.clicks, finalScene: state.scene };
}

const API = {
  DEPLOY_CODE,
  OBJECTS,
  ITEMS,
  newGame,
  has,
  look,
  clickObject,
  useItem,
  typeCode,
  isWon,
  objectsInScene,
  solve,
  playthrough,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = API;
} else {
  globalThis.PointClickGame = API;
}

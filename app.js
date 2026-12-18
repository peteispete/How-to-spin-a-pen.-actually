const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

// Main section tabs
const tabExplorable = document.getElementById("tabExplorable");
const tabQuiz = document.getElementById("tabQuiz");
const explorableView = document.getElementById("explorableView");
const quizView = document.getElementById("quizView");

const viewTop = document.getElementById("viewTop");
const viewSide = document.getElementById("viewSide");
const handRight = document.getElementById("handRight");
const handLeft = document.getElementById("handLeft");

const buttons = {
  real: document.getElementById("mReal"),
  half: document.getElementById("mHalf"),
  fake1: document.getElementById("mFake1"),
  fake2: document.getElementById("mFake2"),
  fake3: document.getElementById("mFake3"),
  split: document.getElementById("mSplit")
};

const pushBtn = document.getElementById("pushBtn");
const mPlay = document.getElementById("mPlay");
const scrubber = document.getElementById("scrubber");
const speedSlider = document.getElementById("speedSlider");
const pct = document.getElementById("pct");
const speedVal = document.getElementById("speedVal");
const note = document.getElementById("note");

// Centered force bar controls
const forceDeltaSlider = document.getElementById("forceDeltaSlider");
const netForceReadout = document.getElementById("netForceReadout");
const centerForceBtn = document.getElementById("centerForceBtn");
const resetPenBtn = document.getElementById("resetPenBtn");
const flightStatus = document.getElementById("flightStatus");

// Challenge & weighted-pen controls
const newTargetBtn = document.getElementById("newTargetBtn");
const launchChallengeBtn = document.getElementById("launchChallengeBtn");
const targetDistVal = document.getElementById("targetDistVal");
const calcPowerVal = document.getElementById("calcPowerVal");
const comVal = document.getElementById("comVal");
const scoreVal = document.getElementById("scoreVal");
const powerSlider = document.getElementById("powerSlider");
const powerVal = document.getElementById("powerVal");
const leftMassSlider = document.getElementById("leftMassSlider");
const rightMassSlider = document.getElementById("rightMassSlider");
const leftMassVal = document.getElementById("leftMassVal");
const rightMassVal = document.getElementById("rightMassVal");
const challengeStatus = document.getElementById("challengeStatus");
const liveFormulaReadout = document.getElementById("liveFormulaReadout");

// Quiz controls & help tabs
const quizProgressText = document.getElementById("quizProgressText");
const quizScoreBadge = document.getElementById("quizScoreBadge");
const nextQuizBtn = document.getElementById("nextQuizBtn");
const quizPenTitle = document.getElementById("quizPenTitle");
const quizPrompt = document.getElementById("quizPrompt");
const quizSpecs = document.getElementById("quizSpecs");
const newtonInput = document.getElementById("newtonInput");
const checkNewtonBtn = document.getElementById("checkNewtonBtn");
const quizFeedback = document.getElementById("quizFeedback");

const helpTabCom = document.getElementById("helpTabCom");
const helpTabArm = document.getElementById("helpTabArm");
const helpTabForce = document.getElementById("helpTabForce");
const helpTabContent = document.getElementById("helpTabContent");

let view = "top"; // "top" | "side"
let hand = "right"; // "right" | "left"
let mode = "real";
let playing = true;
let t = 0;
const baseSpeed = 0.006;

let queuedRotation = 0;
let flickAnim = 0;
let powerBoostRate = 0;

// Baseline force (N) and delta force from centered bar (-10 N to +10 N)
const BASE_FORCE_N = 2.0;
const FLIGHT_THRESHOLD_N = 2.5;
let deltaForceN = 0;

// Continuous flying-off loop state for the real model
const penFlight = {
  active: false,
  looping: false,
  respawnCooldown: 0,
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  angle: 0,
  vAngle: 0
};

// Challenge state (meters and kilograms)
const PEN_BASE_LENGTH_PX = 160;
const PEN_LENGTH_M = 0.200;
const PX_PER_M = PEN_BASE_LENGTH_PX / PEN_LENGTH_M;
let targetDistanceM = 0.170;
let score = 0;

const trails = { left: [], right: [] };

const notes = {
  real: "Real 360° Orbit: middle finger flicks to drive the spin, index finger clears and catches, ring finger follows, and thumb stays anchored as the pivot.",
  half: "Half-Rotation Drill: start with smaller swivels/half-turns using the thumb, index, and middle finger before pushing harder for a full 360°.",
  fake1: "Fake 1 (Seesaw Bounce): rocks up and down between fingers without completing a full orbit around the thumb.",
  fake2: "Fake 2 (Step Shift): shifts between positions and reverses instead of wrapping all the way around.",
  fake3: "Fake 3 (Finger Wiggle): circles/rocks in a small loop between fingers without a full thumb wrap.",
  split: "Split View: left shows a real 360° wrap around a steady thumb; right shows Fake 1 (Seesaw Bounce)."
};

// 5-problem quiz set using kg, m, and N
const quizProblems = [
  {
    title: "Pen #1: Weighted Tip Mod",
    mLeftKg: 0.004,
    mRightKg: 0.012,
    lengthM: 0.20,
    pivotPosM: 0.06,
    torqueReqNm: 0.14,
    description: "A modded pen has a 0.012 kg right tip and a 0.004 kg left end over 0.20 m. Find how many Newtons (N) of force are needed at 0.06 m from the left to meet 0.14 N·m of torque."
  },
  {
    title: "Pen #2: Heavy Cap (Left-Biased)",
    mLeftKg: 0.015,
    mRightKg: 0.005,
    lengthM: 0.24,
    pivotPosM: 0.14,
    torqueReqNm: 0.18,
    description: "A heavy 0.015 kg left cap and 0.005 kg right end sit on a 0.24 m barrel. Calculate the force in Newtons (N) needed at 0.14 m from the left for 0.18 N·m of torque."
  },
  {
    title: "Pen #3: Long Twin-Weighted Barrel",
    mLeftKg: 0.006,
    mRightKg: 0.010,
    lengthM: 0.25,
    pivotPosM: 0.08,
    torqueReqNm: 0.25,
    description: "Two masses (0.006 kg left and 0.010 kg right) sit on a 0.25 m pen. Compute the required force in Newtons (N) at 0.08 m from the left for 0.25 N·m of torque."
  },
  {
    title: "Pen #4: Compact Double-Grip",
    mLeftKg: 0.009,
    mRightKg: 0.003,
    lengthM: 0.16,
    pivotPosM: 0.10,
    torqueReqNm: 0.09,
    description: "A 0.16 m pen has 0.009 kg on the left and 0.003 kg on the right. Solve for the force in Newtons (N) needed at 0.10 m from the left for 0.09 N·m of torque."
  },
  {
    title: "Pen #5: High-Inertia Extended Spinner",
    mLeftKg: 0.008,
    mRightKg: 0.016,
    lengthM: 0.30,
    pivotPosM: 0.09,
    torqueReqNm: 0.30,
    description: "A 0.30 m spinning rod has 0.008 kg on the left and 0.016 kg on the right. Find the force in Newtons (N) needed at 0.09 m from the left for 0.30 N·m of torque."
  }
];

let quizIndex = 0;
let quizCorrect = 0;
let quizAttempted = 0;

function stopPenFlight(clearLoop = true) {
  penFlight.active = false;
  penFlight.respawnCooldown = 0;
  if (clearLoop) {
    penFlight.looping = false;
  }
  penFlight.x = 0;
  penFlight.y = 0;
  penFlight.vx = 0;
  penFlight.vy = 0;
  penFlight.angle = 0;
  penFlight.vAngle = 0;
}

function getNetForceN() {
  return Math.max(0, BASE_FORCE_N + deltaForceN);
}

function getOrbitOrigin(scale = 1) {
  const dir = hand === "left" ? -1 : 1;
  const originX = canvas.width * 0.5;
  const originY = canvas.height * 0.54;
  if (view === "top") {
    const thumbX = originX - 20 * scale * dir;
    const thumbY = originY + 26 * scale;
    const theta = t * Math.PI * 2 * dir;
    return {
      x: thumbX + Math.cos(theta - Math.PI * 0.75 * dir) * 34 * scale,
      y: thumbY + Math.sin(theta - Math.PI * 0.75 * dir) * 34 * scale,
      angle: theta - 0.5 * dir
    };
  }
  const thumbX = originX - 24 * scale * dir;
  const thumbY = originY + 12 * scale;
  const theta = t * Math.PI * 2;
  return {
    x: thumbX + Math.cos(theta) * 32 * scale * dir,
    y: thumbY - 16 * scale + Math.sin(theta) * 8 * scale,
    angle: Math.sin(theta) * 0.14 * dir
  };
}

function updateForceBarUI() {
  const netN = getNetForceN();
  const sign = deltaForceN > 0 ? "+" : "";
  netForceReadout.textContent = `Net Force: ${netN.toFixed(2)} N (ΔF: ${sign}${deltaForceN.toFixed(2)} N)`;

  if (Math.abs(deltaForceN) < FLIGHT_THRESHOLD_N) {
    penFlight.looping = false;
    penFlight.active = false;
    penFlight.respawnCooldown = 0;
  } else {
    penFlight.looping = true;
  }

  if (Math.abs(deltaForceN) === 0) {
    flightStatus.textContent = "Centered at 0.00 N: steady real orbit force (2.00 N).";
  } else if (Math.abs(deltaForceN) < FLIGHT_THRESHOLD_N) {
    flightStatus.textContent =
      `ΔF = ${sign}${deltaForceN.toFixed(2)} N → ${netN.toFixed(2)} N total (reach ±${FLIGHT_THRESHOLD_N.toFixed(1)} N ΔF to trigger continuous fly-off loop).`;
  } else if (deltaForceN > 0) {
    flightStatus.textContent =
      `Looping fly-off (ΔF: +${deltaForceN.toFixed(2)} N → ${netN.toFixed(2)} N): excess force keeps launching the pen until ΔF is changed.`;
  } else {
    flightStatus.textContent =
      `Looping fly-off (ΔF: ${deltaForceN.toFixed(2)} N → ${netN.toFixed(2)} N): under-driven force keeps slipping/launching the pen until ΔF is changed.`;
  }
}

function launchFlyingPenFromHand(scale = 1) {
  const dir = hand === "left" ? -1 : 1;
  const pos = getOrbitOrigin(scale);
  const speedMag = 2.8 + Math.abs(deltaForceN) * 0.95;
  const launchAngle = pos.angle - 0.55 * dir;

  penFlight.active = true;
  penFlight.respawnCooldown = 0;
  penFlight.x = pos.x;
  penFlight.y = pos.y;
  penFlight.vx = Math.cos(launchAngle) * speedMag * dir;
  penFlight.vy = Math.sin(launchAngle) * speedMag - (deltaForceN > 0 ? 1.5 : 0.7);
  penFlight.angle = pos.angle;
  penFlight.vAngle = (0.14 + Math.abs(deltaForceN) * 0.035) * dir;
}

function stepAndDrawFlyingPen(scale) {
  if (!penFlight.active) {
    if (penFlight.looping && mode === "real") {
      penFlight.respawnCooldown += 1;
      if (penFlight.respawnCooldown >= 16) {
        launchFlyingPenFromHand(scale);
      }
    }
    return;
  }

  penFlight.x += penFlight.vx;
  penFlight.y += penFlight.vy;
  penFlight.vy += 0.09;
  penFlight.angle += penFlight.vAngle;

  const outOfBounds =
    penFlight.x < -120 ||
    penFlight.x > canvas.width + 120 ||
    penFlight.y < -120 ||
    penFlight.y > canvas.height + 120;

  if (outOfBounds) {
    // Keep deltaForceN and penFlight.looping intact until the user changes ΔF or resets
    if (penFlight.looping && mode === "real") {
      launchFlyingPenFromHand(scale);
    } else {
      penFlight.active = false;
    }
    return;
  }

  const dir = hand === "left" ? -1 : 1;
  if (view === "top") {
    drawPenTop(penFlight.x, penFlight.y, penFlight.angle, scale, dir);
  } else {
    drawPenSide(penFlight.x, penFlight.y, 150 * scale, penFlight.angle * 0.35, false, scale, dir);
  }
}

forceDeltaSlider.oninput = (e) => {
  deltaForceN = parseFloat(e.target.value);
  updateForceBarUI();

  if (mode === "real" && Math.abs(deltaForceN) >= FLIGHT_THRESHOLD_N) {
    penFlight.looping = true;
    launchFlyingPenFromHand(1);
  }
};

centerForceBtn.onclick = () => {
  deltaForceN = 0;
  forceDeltaSlider.value = "0";
  stopPenFlight(true);
  updateForceBarUI();
};

resetPenBtn.onclick = () => {
  // Resets pen position for one cycle; if |ΔF| >= 2.5 N is still set, the loop continues
  penFlight.active = false;
  penFlight.respawnCooldown = 0;
  t = 0;
  scrubber.value = "0";
  trails.left.length = 0;
  trails.right.length = 0;
  if (mode === "real" && Math.abs(deltaForceN) >= FLIGHT_THRESHOLD_N) {
    penFlight.looping = true;
    launchFlyingPenFromHand(1);
  }
  updateForceBarUI();
};

function getQuizAnswer(prob) {
  const xCmM = (prob.mRightKg / (prob.mLeftKg + prob.mRightKg)) * prob.lengthM;
  const leverArmM = Math.max(0.01, Math.abs(prob.pivotPosM - xCmM));
  const forceN = prob.torqueReqNm / leverArmM;
  return { xCmM, leverArmM, forceN };
}

function renderQuizProblem() {
  const prob = quizProblems[quizIndex];
  quizProgressText.textContent = `Question ${quizIndex + 1} of ${quizProblems.length}`;
  quizScoreBadge.textContent = `Score: ${quizCorrect} / ${quizProblems.length}`;
  quizPenTitle.textContent = prob.title;
  quizPrompt.textContent = prob.description;
  newtonInput.value = "";
  quizFeedback.textContent = "Enter your calculated force in Newtons (N), or open a Help tab below for the formula breakdown.";

  quizSpecs.innerHTML = `
    <span class="spec-chip">Left mass (m<sub>left</sub>): ${prob.mLeftKg.toFixed(3)} kg</span>
    <span class="spec-chip">Right mass (m<sub>right</sub>): ${prob.mRightKg.toFixed(3)} kg</span>
    <span class="spec-chip">Pen length (L): ${prob.lengthM.toFixed(2)} m</span>
    <span class="spec-chip">Push/pivot pos (x<sub>push</sub>): ${prob.pivotPosM.toFixed(2)} m</span>
    <span class="spec-chip">Required torque (&tau;): ${prob.torqueReqNm.toFixed(2)} N&middot;m</span>
  `;
}

function checkQuizAnswer() {
  const prob = quizProblems[quizIndex];
  const userVal = parseFloat(newtonInput.value);
  if (Number.isNaN(userVal)) {
    quizFeedback.textContent = "Please enter a valid number for Newtons (N).";
    return;
  }

  const { xCmM, leverArmM, forceN } = getQuizAnswer(prob);
  quizAttempted += 1;

  if (Math.abs(userVal - forceN) <= 0.05) {
    quizCorrect += 1;
    quizFeedback.textContent =
      `Correct! x_cm = ${xCmM.toFixed(3)} m, lever arm r = ${leverArmM.toFixed(3)} m, ` +
      `so F = ${prob.torqueReqNm.toFixed(2)} N·m / ${leverArmM.toFixed(3)} m = ${forceN.toFixed(2)} N. (${quizAttempted} attempted)`;
  } else {
    quizFeedback.textContent =
      `Not quite (you entered ${userVal.toFixed(2)} N). Exact answer is ${forceN.toFixed(2)} N ` +
      `(x_cm = ${xCmM.toFixed(3)} m, r = ${leverArmM.toFixed(3)} m). (${quizAttempted} attempted)`;
  }

  quizScoreBadge.textContent = `Score: ${quizCorrect} / ${quizProblems.length}`;
}

function setHelpTab(which) {
  helpTabCom.classList.toggle("active", which === "com");
  helpTabArm.classList.toggle("active", which === "arm");
  helpTabForce.classList.toggle("active", which === "force");

  const prob = quizProblems[quizIndex];
  const { xCmM, leverArmM, forceN } = getQuizAnswer(prob);

  if (which === "com") {
    helpTabContent.innerHTML = `
      <p><strong>What it is:</strong> Center of mass (<code>x<sub>cm</sub></code>) is the balance point in meters (<code>m</code>) along total length <code>L</code> (in <code>m</code>) using masses in kilograms (<code>kg</code>).</p>
      <p class="math-line">x<sub>cm</sub> = (m<sub>right</sub> / (m<sub>left</sub> + m<sub>right</sub>)) &times; L</p>
      <p><strong>Symbols &amp; Units:</strong> <code>m<sub>left</sub></code> in <code>kg</code>, <code>m<sub>right</sub></code> in <code>kg</code>, <code>L</code> in <code>m</code>, giving <code>x<sub>cm</sub></code> in <code>m</code>.</p>
      <p><strong>For ${prob.title}:</strong></p>
      <p class="math-line">x<sub>cm</sub> = (${prob.mRightKg.toFixed(3)} kg / (${prob.mLeftKg.toFixed(3)} kg + ${prob.mRightKg.toFixed(3)} kg)) &times; ${prob.lengthM.toFixed(2)} m = ${xCmM.toFixed(3)} m</p>
    `;
  } else if (which === "arm") {
    helpTabContent.innerHTML = `
      <p><strong>What it is:</strong> The lever arm (<code>r</code>) is the distance in meters (<code>m</code>) between the push position (<code>x<sub>push</sub></code> in <code>m</code>) and the center of mass (<code>x<sub>cm</sub></code> in <code>m</code>).</p>
      <p class="math-line">r = |x<sub>push</sub> - x<sub>cm</sub>|</p>
      <p><strong>Symbols &amp; Units:</strong> Both <code>x<sub>push</sub></code> and <code>x<sub>cm</sub></code> are in meters (<code>m</code>), so <code>r</code> is in meters (<code>m</code>).</p>
      <p><strong>For ${prob.title}:</strong></p>
      <p class="math-line">r = |${prob.pivotPosM.toFixed(2)} m - ${xCmM.toFixed(3)} m| = ${leverArmM.toFixed(3)} m</p>
    `;
  } else {
    helpTabContent.innerHTML = `
      <p><strong>What it is:</strong> Force in Newtons (<code>F</code>, in <code>N</code>) is the push force needed to achieve torque <code>&tau;</code> (in <code>N&middot;m</code>) over lever arm <code>r</code> (in <code>m</code>).</p>
      <p class="math-line">F = &tau; / r &nbsp;&nbsp;(in Newtons, N)</p>
      <p><strong>Symbols &amp; Units:</strong> Torque <code>&tau;</code> is in <code>N&middot;m</code> and lever arm <code>r</code> is in <code>m</code>, giving force <code>F</code> in Newtons (<code>N</code>).</p>
      <p><strong>For ${prob.title}:</strong></p>
      <p class="math-line">F = ${prob.torqueReqNm.toFixed(2)} N&middot;m / ${leverArmM.toFixed(3)} m &approx; ${forceN.toFixed(2)} N</p>
    `;
  }
}

function setMainTab(which) {
  const isExplorable = which === "explorable";
  tabExplorable.classList.toggle("active", isExplorable);
  tabQuiz.classList.toggle("active", !isExplorable);
  tabExplorable.setAttribute("aria-selected", String(isExplorable));
  tabQuiz.setAttribute("aria-selected", String(!isExplorable));

  explorableView.classList.toggle("active", isExplorable);
  explorableView.hidden = !isExplorable;

  quizView.classList.toggle("active", !isExplorable);
  quizView.hidden = isExplorable;
}

tabExplorable.onclick = () => setMainTab("explorable");
tabQuiz.onclick = () => {
  setMainTab("quiz");
  renderQuizProblem();
  setHelpTab("com");
};

checkNewtonBtn.onclick = checkQuizAnswer;
nextQuizBtn.onclick = () => {
  quizIndex = (quizIndex + 1) % quizProblems.length;
  renderQuizProblem();
  const activeTab = helpTabArm.classList.contains("active")
    ? "arm"
    : helpTabForce.classList.contains("active")
      ? "force"
      : "com";
  setHelpTab(activeTab);
};

helpTabCom.onclick = () => setHelpTab("com");
helpTabArm.onclick = () => setHelpTab("arm");
helpTabForce.onclick = () => setHelpTab("force");

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function getPenWeights() {
  const mLeftKg = parseFloat(leftMassSlider.value);
  const mRightKg = parseFloat(rightMassSlider.value);
  const totalMassKg = mLeftKg + mRightKg;

  const comFromLeftM = (mRightKg / totalMassKg) * PEN_LENGTH_M;
  const comOffsetM = ((mRightKg - mLeftKg) / totalMassKg) * (PEN_LENGTH_M / 2);
  const comOffsetPx = comOffsetM * PX_PER_M;

  const asymmetry = Math.abs(mRightKg - mLeftKg) / totalMassKg;
  const kEff = 1 - asymmetry * 0.22;

  return { mLeftKg, mRightKg, totalMassKg, comFromLeftM, comOffsetM, comOffsetPx, kEff };
}

function calculateTargetPower() {
  const { kEff } = getPenWeights();
  const raw = 15 + (targetDistanceM / 0.280) * 70 * kEff;
  return Math.round(clamp(raw, 10, 100));
}

function updateChallengeUI() {
  const { mLeftKg, mRightKg, comFromLeftM, comOffsetM, kEff } = getPenWeights();
  const neededPower = calculateTargetPower();
  const userPower = parseInt(powerSlider.value, 10);

  leftMassVal.textContent = `${mLeftKg.toFixed(3)} kg`;
  rightMassVal.textContent = `${mRightKg.toFixed(3)} kg`;
  powerVal.textContent = `${userPower}%`;
  targetDistVal.textContent = `${targetDistanceM.toFixed(3)} m`;
  calcPowerVal.textContent = `${neededPower}%`;
  comVal.textContent = `${comFromLeftM.toFixed(3)} m from left`;
  scoreVal.textContent = `${score}`;

  liveFormulaReadout.textContent =
    `Live values: x_cm = ${comFromLeftM.toFixed(3)} m (${comOffsetM >= 0 ? "+" : ""}${comOffsetM.toFixed(3)} m from center), ` +
    `k_eff = ${kEff.toFixed(2)}, P_target = ${neededPower}% for d = ${targetDistanceM.toFixed(3)} m.`;
}

function pickNewTargetDistance() {
  targetDistanceM = Math.round((0.090 + Math.random() * 0.190) / 0.005) * 0.005;
  challengeStatus.textContent = "New target set. Calculate the power and launch!";
  updateChallengeUI();
}

function setView(nextView) {
  view = nextView;
  trails.left.length = 0;
  trails.right.length = 0;
  penFlight.active = false;
  penFlight.respawnCooldown = 0;
  viewTop.classList.toggle("active", view === "top");
  viewSide.classList.toggle("active", view === "side");
}

function setHand(nextHand) {
  hand = nextHand;
  trails.left.length = 0;
  trails.right.length = 0;
  penFlight.active = false;
  penFlight.respawnCooldown = 0;
  handRight.classList.toggle("active", hand === "right");
  handLeft.classList.toggle("active", hand === "left");
}

viewTop.onclick = () => setView("top");
viewSide.onclick = () => setView("side");
handRight.onclick = () => setHand("right");
handLeft.onclick = () => setHand("left");

function setMode(nextMode) {
  mode = nextMode;
  trails.left.length = 0;
  trails.right.length = 0;
  penFlight.active = false;
  penFlight.respawnCooldown = 0;
  if (mode === "real" && Math.abs(deltaForceN) >= FLIGHT_THRESHOLD_N) {
    penFlight.looping = true;
    launchFlyingPenFromHand(1);
  }
  Object.entries(buttons).forEach(([key, btn]) => {
    btn.classList.toggle("active", key === nextMode);
  });
  note.textContent = notes[nextMode];
}

Object.entries(buttons).forEach(([key, btn]) => {
  btn.onclick = () => setMode(key);
});

pushBtn.onclick = () => {
  queuedRotation += 1.0;
  flickAnim = 1.0;
  if (mode === "real" && Math.abs(deltaForceN) >= FLIGHT_THRESHOLD_N) {
    penFlight.looping = true;
    launchFlyingPenFromHand(1);
  }
};

launchChallengeBtn.onclick = () => {
  const userPower = parseInt(powerSlider.value, 10);
  const neededPower = calculateTargetPower();
  const diff = Math.abs(userPower - neededPower);

  queuedRotation += 1.0;
  flickAnim = 1.0;
  powerBoostRate = (userPower / 100) * 0.024;

  if (diff <= 4) {
    score += 1;
    challengeStatus.textContent = `Hit! You used ${userPower}% (target ${neededPower}%, diff ${diff}%). +1 score!`;
  } else {
    challengeStatus.textContent = `Missed by ${diff}% (you set ${userPower}%, needed ${neededPower}%). Adjust power and try again.`;
  }

  updateChallengeUI();
};

newTargetBtn.onclick = pickNewTargetDistance;
powerSlider.oninput = updateChallengeUI;
leftMassSlider.oninput = updateChallengeUI;
rightMassSlider.oninput = updateChallengeUI;

mPlay.onclick = () => {
  playing = !playing;
  mPlay.textContent = playing ? "Pause" : "Play";
};

scrubber.oninput = (e) => {
  t = parseFloat(e.target.value);
  playing = false;
  queuedRotation = 0;
  powerBoostRate = 0;
  mPlay.textContent = "Play";
};

speedSlider.oninput = (e) => {
  speedVal.textContent = `${parseFloat(e.target.value).toFixed(2)}x`;
};

function drawFinger(x, y, r, label, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#111827";
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.font = "bold 10.5px system-ui";
  ctx.textAlign = "center";
  ctx.fillText(label, x, y + 3.5);
}

function drawSideThumbPost(x, y, scale = 1) {
  const w = 28 * scale;
  const h = 110 * scale;
  ctx.save();
  ctx.fillStyle = "#e7b292";
  ctx.strokeStyle = "#111827";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h * 0.45, w, h, 14 * scale);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#111827";
  ctx.font = `bold ${10 * scale}px system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const letters = "THUMB".split("");
  const spacing = 12 * scale;
  const startY = y + h * 0.12 - ((letters.length - 1) * spacing) / 2;
  letters.forEach((char, i) => {
    ctx.fillText(char, x, startY + i * spacing);
  });

  ctx.restore();
}

function drawPenTop(x, y, angle, scale = 1, mirrorSign = 1) {
  const { comOffsetPx } = getPenWeights();
  const len = PEN_BASE_LENGTH_PX * scale;
  const h = 11 * scale;
  const comDotX = comOffsetPx * scale * mirrorSign;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.fillStyle = "#3b82f6";
  ctx.fillRect(-len / 2, -h / 2, len, h);

  ctx.fillStyle = "#f59e0b";
  ctx.fillRect(len / 2 - 20 * scale, -h / 2, 20 * scale, h);

  ctx.beginPath();
  ctx.arc(comDotX, 0, 3.8 * scale, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.restore();
}

function drawPenSide(x, y, visibleLen, tilt, isBehind, scale = 1, mirrorSign = 1) {
  const { comOffsetPx } = getPenWeights();
  const h = (isBehind ? 10 : 12.5) * scale;
  const len = Math.max(14 * scale, visibleLen);
  const lenRatio = len / (PEN_BASE_LENGTH_PX * scale);
  const comDotX = comOffsetPx * scale * lenRatio * mirrorSign;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  ctx.globalAlpha = isBehind ? 0.55 : 1.0;
  ctx.fillStyle = isBehind ? "#2563eb" : "#3b82f6";
  ctx.fillRect(-len / 2, -h / 2, len, h);

  const tipW = Math.max(4 * scale, len * 0.14);
  ctx.fillStyle = isBehind ? "#d97706" : "#f59e0b";
  ctx.fillRect(len / 2 - tipW, -h / 2, tipW, h);

  ctx.beginPath();
  ctx.arc(comDotX, 0, 3.5 * scale, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  ctx.restore();
}

function drawSceneTop(whichMode, originX, originY, scale, trailArr, isFakeColor) {
  const dir = hand === "left" ? -1 : 1;
  const flickWave = Math.sin(flickAnim * Math.PI);
  const thumbX = originX - 20 * scale * dir - flickWave * 3 * scale * dir;
  const thumbY = originY + 26 * scale + flickWave * 2 * scale;

  let penX = thumbX;
  let penY = thumbY;
  let angle = 0;

  let indexOpen = 0;
  let midFlickX = flickWave * 16;
  let midFlickY = -flickWave * 10;
  let ringCurlX = 0;
  let ringCurlY = 0;

  if (whichMode === "real") {
    const theta = t * Math.PI * 2 * dir;
    const r = 34 * scale;
    penX = thumbX + Math.cos(theta - Math.PI * 0.75 * dir) * r;
    penY = thumbY + Math.sin(theta - Math.PI * 0.75 * dir) * r;
    angle = theta - 0.5 * dir;

    indexOpen = Math.sin(Math.min(1, Math.max(0, (t - 0.18) / 0.64)) * Math.PI);
    midFlickX += Math.sin(theta) * 6;
    midFlickY += Math.cos(theta) * 5;
    ringCurlX = -Math.sin(theta) * 7;
    ringCurlY = Math.cos(theta) * 6;
  } else if (whichMode === "half") {
    const swing = Math.sin(t * Math.PI);
    const theta = swing * Math.PI * dir;
    const r = 30 * scale;
    penX = thumbX + Math.cos(theta - Math.PI * 0.75 * dir) * r;
    penY = thumbY + Math.sin(theta - Math.PI * 0.75 * dir) * r;
    angle = (theta * 0.85 - 0.4) * dir;

    indexOpen = swing * 0.65;
    midFlickX += swing * 8;
    midFlickY += -swing * 5;
    ringCurlX = -swing * 6;
    ringCurlY = swing * 4;
  } else if (whichMode === "fake1") {
    const wave = Math.sin(t * Math.PI * 2);
    penX = thumbX + (24 + wave * 12) * scale * dir;
    penY = thumbY - (30 - wave * 24) * scale;
    angle = (-0.35 + wave * 0.55) * dir;

    indexOpen = Math.max(0, wave) * 0.35;
    midFlickX += wave * 9;
    midFlickY += -wave * 8;
    ringCurlX = -wave * 6;
    ringCurlY = wave * 6;
  } else if (whichMode === "fake2") {
    const phase = Math.sin(t * Math.PI * 2);
    const cosP = Math.cos(t * Math.PI * 2);
    penX = thumbX + (42 + phase * 24) * scale * dir;
    penY = thumbY - (46 + cosP * 12) * scale;
    angle = (-0.2 + phase * 0.7) * dir;

    indexOpen = Math.max(0, -phase) * 0.4;
    midFlickX += phase * 10;
    midFlickY += cosP * 7;
    ringCurlX = -phase * 7;
    ringCurlY = -cosP * 6;
  } else {
    const s = Math.sin(t * Math.PI * 2);
    const c = Math.cos(t * Math.PI * 2);
    const midBaseX = thumbX + 66 * scale * dir;
    const midBaseY = thumbY - 44 * scale;
    const ringBaseX = thumbX + 94 * scale * dir;
    const ringBaseY = thumbY - 22 * scale;

    penX = (midBaseX + ringBaseX) / 2 + c * 8 * scale * dir;
    penY = (midBaseY + ringBaseY) / 2 + s * 10 * scale;
    angle = (-0.25 + s * 0.45) * dir;

    indexOpen = Math.max(0, s) * 0.25;
    midFlickX += c * 9;
    midFlickY += s * 9;
    ringCurlX = -c * 8;
    ringCurlY = -s * 8;
  }

  const indexX = thumbX + (34 + indexOpen * 26) * scale * dir;
  const indexY = thumbY - (56 + indexOpen * 16) * scale;
  const middleX = thumbX + (66 + midFlickX) * scale * dir;
  const middleY = thumbY - (44 - midFlickY) * scale;
  const ringX = thumbX + (94 + ringCurlX) * scale * dir;
  const ringY = thumbY - (22 - ringCurlY) * scale;

  const isFlyingReal = whichMode === "real" && (penFlight.active || penFlight.looping);
  const drawX = penFlight.active ? penFlight.x : penX;
  const drawY = penFlight.active ? penFlight.y : penY;

  trailArr.push({ x: drawX, y: drawY });
  if (trailArr.length > 42) trailArr.shift();

  if (trailArr.length > 1) {
    ctx.beginPath();
    ctx.moveTo(trailArr[0].x, trailArr[0].y);
    for (let i = 1; i < trailArr.length; i++) {
      ctx.lineTo(trailArr[i].x, trailArr[i].y);
    }
    ctx.strokeStyle = isFlyingReal
      ? "rgba(251, 191, 36, 0.7)"
      : isFakeColor
        ? "rgba(248, 113, 113, 0.55)"
        : "rgba(96, 165, 250, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  drawFinger(ringX, ringY, 11 * scale, "RNG", "#a3e635");
  drawFinger(middleX, middleY, 12 * scale, "MID", "#eab308");
  drawFinger(indexX, indexY, 13 * scale, "IDX", "#fb923c");
  drawFinger(thumbX, thumbY, 19 * scale, "THUMB", "#e7b292");

  if (whichMode === "real" && penFlight.looping) {
    stepAndDrawFlyingPen(scale);
  } else {
    drawPenTop(penX, penY, angle, scale, dir);
  }
}

function drawSceneSide(whichMode, originX, originY, scale) {
  const dir = hand === "left" ? -1 : 1;
  const flickWave = Math.sin(flickAnim * Math.PI);
  const thumbX = originX - 24 * scale * dir;
  const thumbY = originY + 12 * scale;

  const theta = t * Math.PI * 2;
  let penX = thumbX;
  let penY = thumbY - 18 * scale;
  let visibleLen = 155 * scale;
  let tilt = 0;
  let isBehind = false;

  let idxY = thumbY - 46 * scale;
  let midY = thumbY - 22 * scale;
  let rngY = thumbY + 4 * scale;

  if (whichMode === "real") {
    const orbitX = Math.cos(theta) * 32 * scale * dir;
    const depthZ = Math.sin(theta);
    penX = thumbX + orbitX;
    penY = thumbY - 16 * scale + depthZ * 8 * scale;
    visibleLen = (55 + Math.abs(Math.cos(theta)) * 115) * scale;
    tilt = Math.sin(theta) * 0.14 * dir;
    isBehind = depthZ < 0;

    const idxLift = Math.sin(Math.min(1, Math.max(0, (t - 0.18) / 0.64)) * Math.PI);
    idxY -= idxLift * 28 * scale;
    midY -= flickWave * 12 * scale;
  } else if (whichMode === "half") {
    const swing = Math.sin(t * Math.PI);
    const hTheta = swing * Math.PI;
    penX = thumbX + Math.cos(hTheta) * 28 * scale * dir;
    penY = thumbY - 16 * scale + Math.sin(hTheta) * 6 * scale;
    visibleLen = (55 + Math.abs(Math.cos(hTheta)) * 110) * scale;
    tilt = Math.sin(hTheta) * 0.12 * dir;
    isBehind = false;
    idxY -= swing * 18 * scale;
    midY -= flickWave * 10 * scale;
  } else if (whichMode === "fake1") {
    const wave = Math.sin(theta);
    penX = thumbX + 54 * scale * dir;
    penY = thumbY - 24 * scale + wave * 34 * scale;
    tilt = wave * 0.35 * dir;
    isBehind = false;
    midY += wave * 14 * scale;
  } else if (whichMode === "fake2") {
    const phase = Math.sin(theta);
    penX = thumbX + (56 + phase * 18) * scale * dir;
    penY = thumbY - 28 * scale + Math.cos(theta) * 14 * scale;
    tilt = phase * 0.42 * dir;
    isBehind = false;
    midY += phase * 12 * scale;
  } else {
    const s = Math.sin(theta);
    penX = thumbX + 78 * scale * dir;
    penY = thumbY - 8 * scale + s * 16 * scale;
    tilt = s * 0.3 * dir;
    isBehind = false;
    rngY += s * 10 * scale;
  }

  const idxX = thumbX + 46 * scale * dir;
  const midX = thumbX + 78 * scale * dir;
  const rngX = thumbX + 108 * scale * dir;

  const isFlyingLoop = whichMode === "real" && penFlight.looping;

  if (isBehind && !isFlyingLoop) {
    drawPenSide(penX, penY, visibleLen, tilt, true, scale, dir);
    drawSideThumbPost(thumbX, thumbY, scale);
  } else {
    drawSideThumbPost(thumbX, thumbY, scale);
    if (!isFlyingLoop) {
      drawPenSide(penX, penY, visibleLen, tilt, false, scale, dir);
    }
  }

  drawFinger(rngX, rngY, 10 * scale, "RNG", "#a3e635");
  drawFinger(midX, midY, 11 * scale, "MID", "#eab308");
  drawFinger(idxX, idxY, 12 * scale, "IDX", "#fb923c");

  if (isFlyingLoop) {
    stepAndDrawFlyingPen(scale);
  }
}

function drawScene(whichMode, originX, originY, scale, trailArr, isFakeColor) {
  if (view === "top") {
    drawSceneTop(whichMode, originX, originY, scale, trailArr, isFakeColor);
  } else {
    drawSceneSide(whichMode, originX, originY, scale);
  }
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (mode === "split") {
    ctx.strokeStyle = "#2a3040";
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 16);
    ctx.lineTo(canvas.width / 2, canvas.height - 16);
    ctx.stroke();

    drawScene("real", canvas.width * 0.26, canvas.height * 0.54, 0.85, trails.left, false);
    drawScene("fake1", canvas.width * 0.74, canvas.height * 0.54, 0.85, trails.right, true);
  } else {
    const isFake = mode === "fake1" || mode === "fake2" || mode === "fake3";
    drawScene(mode, canvas.width * 0.5, canvas.height * 0.54, 1, trails.left, isFake);
  }

  const speedMult = parseFloat(speedSlider.value);
  const forceSpeedFactor = mode === "real" ? Math.max(0.25, getNetForceN() / BASE_FORCE_N) : 1;
  const step = baseSpeed * speedMult * forceSpeedFactor;

  if (playing) {
    const activeBoost = queuedRotation > 0 ? Math.max(step * 3.2, powerBoostRate * speedMult) : 0;
    const pushStep = queuedRotation > 0 ? Math.min(queuedRotation, activeBoost) : 0;
    queuedRotation = Math.max(0, queuedRotation - pushStep);
    if (queuedRotation === 0) powerBoostRate = 0;
    t = (t + step + pushStep) % 1;
    scrubber.value = t.toFixed(3);
  } else if (queuedRotation > 0) {
    const activeBoost = Math.max(step * 3.2, powerBoostRate * speedMult);
    const pushStep = queuedRotation > 0 ? Math.min(queuedRotation, activeBoost) : 0;
    queuedRotation = Math.max(0, queuedRotation - pushStep);
    if (queuedRotation === 0) powerBoostRate = 0;
    t = (t + pushStep) % 1;
    scrubber.value = t.toFixed(3);
  }

  if (flickAnim > 0) {
    flickAnim = Math.max(0, flickAnim - 0.045 * Math.max(0.4, speedMult));
  }

  pct.textContent = `${Math.round(t * 100)}%`;
  requestAnimationFrame(loop);
}

setMainTab("explorable");
updateForceBarUI();
updateChallengeUI();
renderQuizProblem();
setHelpTab("com");
loop();
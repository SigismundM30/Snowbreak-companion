import { Euler, Quaternion, Vector3 } from 'three';

const { cos, sin, PI, max, min, abs } = Math;
const TAU = 2 * PI;
const sat = x => max(0, min(1, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = x => (x = sat(x), x * x * (3 - 2 * x));
const hold = (t, fadeIn, fadeOut) => smooth(t / fadeIn) * smooth((1 - t) / (1 - fadeOut));
const sides = [['left', 1], ['right', -1]];
const fingers = ['Index', 'Middle', 'Ring', 'Little'];

// Some models have MMD morphs but their VRM preset tables are empty.
function faceChannels(vrm) {
  const manager = vrm.expressionManager;
  const morphs = new Map();
  vrm.scene.traverse(mesh => {
    if (!mesh.morphTargetInfluences || !mesh.morphTargetDictionary) return;
    for (const [key, index] of Object.entries(mesh.morphTargetDictionary)) {
      if (!morphs.has(key)) morphs.set(key, []);
      morphs.get(key).push([mesh.morphTargetInfluences, index]);
    }
  });
  function bind(preset, ...names) {
    if (manager?.getExpression(preset)?.binds.length) {
      return value => manager.setValue(preset, value);
    }
    for (const name of names) {
      const list = morphs.get(name);
      if (list) return value => {
        for (const [weights, index] of list) weights[index] = value;
      };
    }
    return null;
  }
  const channels = {
    blink: bind('blink', 'まばたき'), wink: bind('blinkLeft', 'ウィンク'),
    other: bind('blinkRight', 'ウィンク右'),
    happy: bind('happy', '笑い', 'にこり'), grin: bind('smile', '口角上げ'),
    angry: bind('angry', '怒り'), sad: bind('sad', '困る'),
    surprised: bind('surprised', 'びっくり'), relaxed: bind('relaxed', 'なごみ'),
    aa: bind('aa', 'あ'), ih: bind('ih', 'い'), oh: bind('oh', 'お'), ou: bind('ou', 'う'),
  };
  let happiness = 0, worry = 0, anger = 0, surprise = 0, rest = 0, speech = 0;
  let closed = 0, wink = 0;
  return (f, blend, drowsy) => {
    const face = f.face, t = f.t || 0;
    const mood = (good, mild, big = .8, small = .36) => good.includes(face) ? big : mild.includes(face) ? small : 0;
    happiness = mix(happiness, mood(['happy','love','excited'], ['shy','smug'], .85, .27), blend);
    worry = mix(worry, mood(['sad','cry','scared'], ['worried','flustered','dizzy','confused','dragged']), blend);
    anger = mix(anger, mood(['angry'], ['determined','pout','run']), blend);
    surprise = mix(surprise, mood(['surprised'], ['flustered','scared','listening','dragged'], .65, .27), blend);
    rest = mix(rest, mood(['sleepy'], ['content','shy'], .45, .18) * (1 - drowsy), blend);
    closed = mix(closed, max(drowsy, mood(['sleep','bowing','squeeze','cry'], ['dragged'], 1, .62)), blend);
    wink = mix(wink, face === 'wink' ? 1 : 0, blend);
    const blink = sat(max(f.blink || 0, f.eyeClose || 0, closed));
    const left = max(blink, wink), open = 1 - left;
    if (channels.blink) {
      channels.blink(blink);
      channels.wink?.(left - blink);
    } else {
      channels.wink?.(left);
      channels.other?.(blink);
    }
    channels.happy?.(happiness * open);
    channels.grin?.(sat(.37 + happiness * .87 + wink * .65 + rest * .4 - worry - anger - surprise));
    channels.angry?.(anger);
    channels.sad?.(worry);
    channels.surprised?.(surprise * open);
    channels.relaxed?.(rest * open);
    speech = max(sat(f.talk || 0), mix(speech, 0, blend));
    const jaw = speech * (.60 + .17 * sin(27 * t));
    const vowel = .5 + .5 * sin(14 * t);
    channels.aa?.(jaw * (.36 + vowel * .6) + (1 - speech) * .12 * happiness);
    channels.ih?.(jaw * (1 - vowel) * .44);
    channels.oh?.((1 - speech) * surprise * .65 + jaw * (1 - vowel) * .15);
    channels.ou?.((1 - speech) * (face === 'pout' ? .6 : .05 * drowsy));
  };
}

// In normalized VRM 1 space the avatar faces +Z, left arm toward +X.
// Pose the skeleton before vrm.update so secondary motion follows the joints.
export function createPose(vrm) {
  const bones = Object.fromEntries(Object.entries(vrm.humanoid.normalizedHumanBones)
    .map(([name, bone]) => [name, bone.node]));
  const hipHome = bones.hips.position.clone();
  const torso = Math.max(.1, bones.spine.position.length() + (bones.chest?.position.length() || .10)
    + (bones.upperChest?.position.length() || 0) + (bones.neck?.position.length() || .20));
  const expressions = faceChannels(vrm);
  const euler = new Euler(), q = new Quaternion(), roll = new Quaternion();
  const axis = new Vector3(1, 0, 0);
  let first = true, yaw = 0;
  let bodyMix = 1, limbMix = 1;
  function rotate(name, x, y, z, weight = bodyMix, twist = 0) {
    const joint = bones[name];
    if (!joint) return;
    q.setFromEuler(euler.set(x, y, z, 'XYZ'));
    if (twist) q.multiply(roll.setFromAxisAngle(axis, twist));
    joint.quaternion.slerp(q, weight);
  }
  return (frame, dt) => {
    const f = frame, t = f.t || 0, mt = f.modeT || 0;
    const mode = f.mode || 'idle', face = f.face || 'neutral';
    const facing = f.facing ?? 1;
    const ambient = f.motion === 'low' ? .24 : f.motion === 'medium' ? .70 : 1;
    const response = rate => first ? 1 : 1 - Math.exp(-rate * max(0, dt || 0));
    bodyMix = response(17);
    const moving = mode === 'walk' || mode === 'run';
    const stride = moving ? sat(f.speed ?? 1) : 0;
    const fast = mode === 'run' ? stride : 0;
    limbMix = response(21 + stride * 20 + fast * 15);
    const phase = f.phase ?? mt * (mode === 'run' ? 12 : 7);
    const step = sin(phase) * stride;
    const drag = +(mode === 'drag'), air = +(mode === 'air');
    const crouch = mode === 'crouch' ? smooth(mt / .13) : mode === 'land' ? 1 - smooth(mt / .32) : 0;
    const sit = (crouch || air || drag) ? 0 : smooth(f.sit ?? +(mode === 'sit' || mode === 'sleep' || mode === 'dizzy'));
    const sleep = sat(max(f.drowse || 0, +(mode === 'sleep')));
    const breath = sin(t * (sleep > .7 ? 1.67 : 2.71)) * ambient;
    const sway = sin(1.83 * t) * ambient;
    const dance = mode === 'dance' ? smooth(mt / .18) * smooth((3.2 - mt) / .24) : 0;
    const beat = sin(mt * TAU * 1.1) * dance;
    const dizzy = mode === 'dizzy' ? sin(4.5 * mt) * smooth((3 - mt) / .55) : 0;
    const { kind, k = 0 } = f.gesture || {};
    const pulse = name => kind === name ? hold(k, .22, .77) : 0;
    const wave = pulse('wave'), bow = pulse('bow'), flap = pulse('flap');
    const shiver = pulse('shiver') * sin(k * TAU * 9) * ambient;
    const nod = kind === 'nod' ? .30 * sin(TAU * k) ** 2 : 0;
    const shake = pulse('shake') * .4 * sin(k * TAU * 2.4);
    const spin = kind === 'spin' ? smooth(k) : 0;
    const turn = f.motion === 'low' ? .46 * sin(TAU * spin) : TAU * spin;
    const shy = +(face === 'shy' || face === 'flustered');
    const pleased = +(face === 'love' || face === 'happy');
    const curious = +(face === 'confused' || face === 'thinking' || face === 'listening');
    const tense = +(face === 'angry' || face === 'determined');
    const startled = +(face === 'surprised' || face === 'scared');
    const sad = +(face === 'sad' || face === 'worried' || face === 'cry');

    // Face the viewer when idle. Keep both eyes in view while walking.
    const targetYaw = facing * (.20 + .78 * stride + .13 * fast + .53 * sit + .17 * +(mode === 'look') - .10 * wave);
    yaw = mix(yaw, targetYaw, response(10));
    const gazeX = (f.look?.[0] || 0) * facing * .054 * (1 - .7 * stride) * (1 - sleep);
    const gazeY = (f.look?.[1] || 0) * .044 * (1 - sleep);
    const tilt = -(f.tilt || 0) * PI / 180;
    const carry = tilt * (drag * .48 + air * .23);
    const lean = .08 * stride + .10 * fast + .40 * bow + .13 * sleep + .12 * crouch;
    const swayBody = .030 * sway + .075 * beat + .15 * dizzy - .05 * wave + .047 * shiver;
    const weightShift = .06 * step + .09 * beat + .022 * sway * (1 - sit);
    const hips = bones.hips.position;
    hips.x = mix(hips.x, hipHome.x + torso * weightShift, bodyMix);
    hips.y = mix(hips.y, hipHome.y + torso * (.009 * breath - .06 * crouch), bodyMix);
    hips.z = mix(hips.z, hipHome.z - torso * (.12 * bow + .16 * crouch), bodyMix);
    rotate('hips', 0, -.08 * step + .09 * beat, carry * .60 - .022 * step);
    rotate('spine', lean * .60 + .025 * shy, .085 * step - .06 * beat, swayBody * .58 + carry * .4);
    rotate('chest', lean * .40 - .018 * breath + .07 * sad, .10 * step + .08 * beat, swayBody * .42);
    const headPitch = gazeY + nod + .18 * shy + .08 * sad + .13 * sleep + .11 * bow
      - .09 * startled - .055 * pleased - .10 * stride + .036 * breath + .027 * cos(phase * 2) * stride;
    const headYaw = gazeX + shake - .12 * facing - .16 * facing * stride + .085 * beat + .08 * shy;
    const headRoll = .045 * sway + .083 * wave + .17 * sleep + .18 * curious + .13 * shy
      + .11 * +(face === 'wink') - .10 * tense - .14 * dizzy - .075 * beat + .18 * tilt;
    const neck = bones.neck ? .32 : 0;
    rotate('neck', neck * headPitch, neck * headYaw, neck * headRoll);
    rotate('head', (1 - neck) * headPitch, (1 - neck) * headYaw, (1 - neck) * headRoll);
    expressions(f, response(22), sleep);

    for (const [side, s] of sides) {
      rotate(side + 'Eye', gazeY * .28, gazeX * .43, 0);
      // A planted foot travels backwards relative to the hip. Shorten the
      // swinging leg to clear the ground, then solve the two joint angles.
      const swing = s * sin(phase);
      const lift = max(0, s * cos(phase));
      const reach = swing * (.30 + .14 * fast);
      const down = .948 - .075 * fast + .025 * (1 - swing * swing) - (.16 + .13 * fast) * lift * lift;
      const halfBend = Math.acos(min(.999, Math.hypot(reach, down)));
      const travel = -Math.atan2(reach, down);
      let thigh = mix(-.062 + s * .024, travel - halfBend, stride);
      let knee = mix(.118 - s * .04, halfBend * 2, stride);
      let foot = -thigh - knee + (.17 * lift - .085 * swing) * stride;
      const skip = max(0, s * beat);
      if (dance) {
        thigh = mix(thigh, -.15 - .58 * skip, dance);
        knee = mix(knee, .28 + .54 * skip, dance);
        foot = mix(foot, -.14 + .17 * skip, dance);
      }
      if (drag || air) {
        thigh = drag ? -.19 + s * .20 * sin(mt * 9) : -.48 + .28 * s;
        knee = drag ? .38 + s * .2 * sin(mt * 9 + 1.3) : .78 - .18 * s;
        foot = .19 + s * .06;
      }
      thigh = mix(thigh, -.73, crouch);
      knee = mix(knee, 1.32, crouch);
      foot = mix(foot, -.59, crouch);
      // Kneel with the shins tucked behind, keeping the original skirts
      // over the legs and long coat tails clear of the floor.
      thigh = mix(thigh, -1.20 + .04 * s, sit);
      knee = mix(knee, 2.36 - .05 * s, sit);
      foot = mix(foot, .22 - .026 * s, sit);
      rotate(side + 'UpperLeg', thigh, s * (.018 - .06 * sit),
        s * (.026 + .12 * air + .14 * drag + .09 * skip) - .065 * weightShift, limbMix);
      rotate(side + 'LowerLeg', knee, 0, 0, limbMix);
      rotate(side + 'Foot', foot, s * .073, .022 * s, limbMix);

      // Roll the upper arm to lift an open palm in front of the shoulder.
      // The elbow stays outside the face even at the top of the wave.
      const hello = s < 0 ? wave : 0;
      const flick = sin(k * TAU * 3.4);
      let pitch = .092 + s * step * (.37 + .27 * fast) + .20 * fast + .026 * sway;
      let drop = 1.095 + .037 * breath - .022 * stride - .16 * startled - .10 * pleased;
      let bend = .32 + .045 * breath + .18 * stride + .72 * fast + .18 * tense;
      let rollArm = .095 + .05 * breath;
      if (sit) {
        pitch = mix(pitch, -.18 + .16 * sleep, sit);
        drop = mix(drop, 1.31, sit);
        bend = mix(bend, .69, sit);
      }
      if (drag || air) {
        pitch = -.04 + s * .14 * sin(mt * 7);
        drop = (drag ? .60 : .35) + s * .16 * sin(9 * mt);
        bend = .32 + .15 * sin(mt * 6);
        rollArm = .55;
      }
      pitch += .28 * crouch - .22 * bow - .24 * shy;
      bend += .29 * shy + .10 * bow;
      drop -= .10 * sin(PI * spin) ** 2 + .05 * shiver;
      if (dance) {
        pitch = mix(pitch, -.21 + .21 * s * beat, dance);
        drop = mix(drop, .76 + s * .48 * beat, dance);
        bend = mix(bend, 1.16 + s * .33 * beat, dance);
        rollArm = mix(rollArm, .84, dance);
      }
      drop = mix(drop, .49 + .37 * cos(4 * TAU * k), flap);
      bend = mix(bend, .27, flap);
      pitch = mix(pitch, .02, hello);
      drop = mix(drop, .27 + .15 * flick, hello);
      rollArm = mix(rollArm, .97, hello);
      bend = mix(bend, 1.30 + .39 * flick, hello);
      rotate(side + 'UpperArm', pitch, 0, -s * drop, limbMix, -rollArm);
      rotate(side + 'LowerArm', 0, -s * bend, -s * .08 * (1 - hello), limbMix);
      rotate(side + 'Hand', .05 * sin(t * 3), -s * (.065 + .34 * hello * sin(k * TAU * 3.4 - .6)),
        -s * .06 * (1 - hello), limbMix);
      const curl = max(.012, (.175 + .24 * fast + .25 * tense + .045 * shy) * (1 - .96 * hello));
      if (bones[side + 'IndexProximal']) {
        for (let i = 0; i < fingers.length; ++i) {
          const digit = side + fingers[i];
          const arc = -s * curl * (.75 + i * .20);
          rotate(digit + 'Proximal', 0, s * (i - 1.5) * (.017 + .046 * hello), arc);
          rotate(digit + 'Intermediate', 0, 0, arc * 1.15);
          rotate(digit + 'Distal', 0, 0, arc * .6);
        }
        rotate(side + 'ThumbProximal', 0, s * curl * .3, -s * curl * .78);
      }
    }
    first = false;
    return { yaw: yaw + turn };
  };
}


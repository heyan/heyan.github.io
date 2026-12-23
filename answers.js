// What the console knows. Edit the text here to change its answers.
// Every fact comes from the paper named above it.
//   title: start of the paper's heading in index.html (links and authors are read from there)
//   names: words that mean this paper for sure   words: words that hint at it   weak: faint hints
//   game:  puzzle number in game.html
'use strict';

const WORKS = [
  {
    id: 'PhantomMotion', title: 'PhantomMotion', game: 6,
    names: ['phantommotion', 'phantom'],
    words: ['laser', 'fake', 'fool', 'trick', 'trigger', 'spoof', 'heat', 'inject', 'alarm', 'infrared', 'pir', 'ndss'], weak: ['motion', 'sensor', 'camera', 'security', 'temperature'],
    what: 'PhantomMotion makes a security camera record nobody. A laser warms a spot to body temperature, and the motion sensor takes it for a person.',
    how: 'Motion sensors look for changes in heat, not for people. The laser warms a surface to about 37 °C, then steps along a path until the camera’s Wi-Fi traffic jumps. That jump shows it was triggered.',
    distance: 'Up to 120 meters, which was the longest distance the test site allowed safely.',
    accuracy: 'It triggered all 18 systems tested, every time, with no false positives.',
    speed: '12.8 seconds on average, with the laser spot moving about 1.1 meters.',
    devices: '18 systems: 15 cameras and 3 alarm systems, including Arlo, Ring, Blink, Google Nest, eufy, Reolink, SimpliSafe and Wyze.',
    defense: 'Check motion a second way. A second kind of sensor, such as ultrasonic, isn’t fooled by heat, and the camera can also check its own video for real movement.',
    limits: 'It needs a clear line from the laser to the surface being heated, and it reads Wi-Fi, so 4G and 5G cameras are out of reach.',
    disclosure: 'Yes. The team told Arlo, Blink, Google, Ring, SimpliSafe and Wyze. Arlo reproduced the problem and paid a bug bounty.',
    cost: 'About 80 US dollars in off-the-shelf parts, controlled from a phone.',
    cite: `@inproceedings{he2026phantommotion,
  title     = {PhantomMotion: Laser-Based Motion Injection Attacks on Wireless Security Surveillance Systems},
  author    = {He, Yan and Huang, Guanchong and Fang, Song},
  booktitle = {Network and Distributed System Security Symposium (NDSS)},
  year      = {2026},
  doi       = {10.14722/ndss.2026.231454}
}`,
  },
  {
    id: 'CameraBlinder', title: 'CameraBlinder', game: 7,
    names: ['camerablinder', 'blinder'],
    words: ['blind', 'dazzle', 'ccs2026'], weak: ['laser', 'camera'],
    what: 'CameraBlinder is about blinding wireless security cameras with a low-power laser. It was accepted to ACM CCS 2026. The paper isn’t on this page yet, so that’s all I can say.',
    cite: `@inproceedings{he2026camerablinder,
  title     = {CameraBlinder: Blinding Wireless Security Cameras Using a Low-Power Laser},
  author    = {He, Yan and Huang, Guanchong and Liu, Yao and Fang, Song},
  booktitle = {ACM Conference on Computer and Communications Security (CCS)},
  year      = {2026}
}`,
  },
  {
    id: 'MotionDecipher', title: 'MotionDecipher', game: 5,
    names: ['motiondecipher', 'decipher'],
    words: ['vr', 'virtual', 'headset', 'quest', 'vive', 'controller', 'passcode', 'raid', 'metaverse'], weak: ['pin', 'video', 'hand', 'typing', 'password', 'guess', 'steal'],
    what: 'MotionDecipher recovers a PIN typed in VR from ordinary video of the person’s hand. The camera never sees the keypad.',
    how: 'It spots each key press in the video, measures how far and in which direction the hand moves between presses, then keeps only the PINs that fit that path.',
    distance: 'It worked from more than 20 meters away, using a phone with 10x optical zoom.',
    accuracy: 'In the user study, over half of the 6-digit PINs were found within 200 guesses, for every participant and at both distances.',
    devices: 'Meta Quest 2, Meta Quest 3 and HTC VIVE XR Elite.',
    defense: 'Shuffle the keypad after each digit, or add extra decoy digits. Locking the headset after a few wrong PINs also helps.',
    limits: 'It needs to see the hand and controller, and it narrows the PIN to a short list instead of naming it outright.',
    cite: `@inproceedings{huang2025motiondecipher,
  title     = {MotionDecipher: General Video-assisted Passcode Inference In Virtual Reality},
  author    = {Huang, Guanchong and He, Yan and Zhao, Shangqing and Wu, Yi and Fang, Song},
  booktitle = {International Symposium on Research in Attacks, Intrusions and Defenses (RAID)},
  pages     = {298--313},
  year      = {2025}
}`,
  },
  {
    id: 'WeakCamID', title: 'When free tier', game: 3,
    names: ['weakcamid', 'weakcam'],
    words: ['subscription', 'subscribe', 'free', 'tier', 'paid', 'unpaid', 'cloud', 'recording', 'saving', 'upload', 'ccs2023', 'plan'], weak: ['camera', 'traffic', 'wifi', 'record', 'save'],
    what: 'WeakCamID tells whether a security camera is really saving video. Without a paid plan, many cameras send an alert and record nothing, and their Wi-Fi traffic shows it.',
    how: 'Someone moves in front of the camera while a phone listens to the encrypted Wi-Fi. One short burst means alert only. Traffic that keeps flowing means it is recording.',
    accuracy: 'About 95% on average, across 11 popular cameras.',
    speed: 'Less than 19 seconds.',
    devices: '11 popular wireless cameras.',
    defense: 'Upload the video after a random delay, or pad the traffic so every camera looks the same. Recording all day also works, but usually needs a paid plan and mains power.',
    limits: 'It reads Wi-Fi only, so cameras on 4G or 5G are out of reach, and someone has to move in front of the camera.',
    disclosure: 'Yes. The team told Arlo, Blink, Ring, Reolink, SimpliSafe and Wyze. Arlo confirmed it and paid a bug bounty.',
    cite: `@inproceedings{he2023weakcamid,
  title     = {When Free Tier Becomes Free to Enter: A Non-Intrusive Way to Identify Security Cameras with no Cloud Subscription},
  author    = {He, Yan and He, Qiuye and Fang, Song and Liu, Yao},
  booktitle = {ACM SIGSAC Conference on Computer and Communications Security (CCS)},
  year      = {2023},
  doi       = {10.1145/3576915.3623083}
}`,
  },
  {
    id: 'MotionCompass', title: 'MotionCompass', game: 2,
    names: ['motioncompass', 'compass'],
    words: ['hidden', 'spy', 'find', 'locate', 'pinpoint', 'airbnb', 'hotel', 'rental', 'mobisys', 'localize', 'spot'], weak: ['camera', 'phone', 'traffic', 'wifi', 'where'],
    what: 'MotionCompass finds a hidden wireless camera with just a phone. You walk around, and the camera’s own Wi-Fi traffic gives away where it is.',
    how: 'A motion-activated camera sends data only when it sees you move. Mark where the traffic starts and stops as you walk, and geometry gives the camera’s position.',
    accuracy: 'To within about 5 cm on average, for cameras with one motion sensor.',
    speed: 'Under 140 seconds.',
    devices: '18 popular wireless security cameras.',
    defense: 'Keep recording for a random time after the motion stops, or upload the video later. Then the traffic no longer matches the movement.',
    limits: 'It reads Wi-Fi only, so it can’t find cameras that use a cellular connection.',
    cite: `@inproceedings{he2021motioncompass,
  title     = {MotionCompass: Pinpointing Wireless Camera via Motion-activated Traffic},
  author    = {He, Yan and He, Qiuye and Fang, Song and Liu, Yao},
  booktitle = {International Conference on Mobile Systems, Applications, and Services (MobiSys)},
  pages     = {215--227},
  year      = {2021},
  doi       = {10.1145/3458864.3467683}
}`,
  },
  {
    id: 'the TMC paper', title: 'Precise wireless camera', game: 4,
    names: ['tmc'],
    words: ['always', 'continuous', 'constantly', 'precise', 'localization', 'bitrate', 'journal'], weak: ['camera', 'traffic', 'active', 'on'],
    what: 'This journal paper extends MotionCompass to cameras that never sleep, so even an always-on camera can be found.',
    how: 'Video with movement in it takes more data than a still scene. When you walk into view, even a constant stream gets a visible bump.',
    accuracy: 'About 5 cm on average, indoors and outdoors.',
    speed: 'Under 140 seconds, for cameras with one motion sensor.',
    devices: '18 popular cameras. The always-on tests used a Ring Stick Up Cam, an Arlo Pro 2 and a eufyCam 2C.',
    limits: 'It reads Wi-Fi only, and the always-on method needs a camera whose data rate changes with the scene.',
    cite: `@article{he2024precise,
  title   = {Precise Wireless Camera Localization Leveraging Traffic-aided Spatial Analysis},
  author  = {He, Yan and He, Qiuye and Fang, Song and Liu, Yao},
  journal = {IEEE Transactions on Mobile Computing},
  volume  = {23},
  number  = {6},
  pages   = {7256--7269},
  year    = {2024},
  doi     = {10.1109/TMC.2023.3333272}
}`,
  },
  {
    id: 'Virtual Step PIN Pad', title: 'Virtual Step', game: 1,
    names: ['geophone', 'steppad'],
    words: ['foot', 'feet', 'step', 'tap', 'floor', 'vibration', 'mass', 'shoe', 'authentication'], weak: ['pin', 'pad', 'password', 'sensor'],
    what: 'Virtual Step PIN Pad lets you enter a PIN by tapping your foot. There is no visible keypad, and no hands are needed.',
    how: 'Three taps in a line place an invisible keypad on the floor. Sensors called geophones feel each tap’s vibration and work out which key it was. Standing still means 0.',
    distance: 'An eavesdropper more than 2.5 meters away guessed the PIN less than 3% of the time.',
    accuracy: 'People entered a 4-digit PIN correctly 96.5% of the time.',
    speed: 'About 1 to 2 seconds per digit.',
    devices: 'It is a prototype: three geophones on the floor. It worked best on wood and carpet, and less well on ceramic tile.',
    defense: 'This one is the defense. Even if someone learns your PIN, the way you tap helps tell you apart from them.',
    limits: 'It isn’t for everyone: you need to be able to tap your foot. Ceramic tile also absorbs the vibration, which lowers accuracy.',
    cite: `@inproceedings{he2020virtualstep,
  title     = {Virtual Step PIN Pad: Towards Foot-input Authentication Using Geophones},
  author    = {He, Yan and Zhang, Hanyan and Yang, Edwin and Fang, Song},
  booktitle = {IEEE International Conference on Mobile Ad Hoc and Sensor Systems (MASS)},
  year      = {2020}
}`,
  },
];

// The kind of question, and the words that reveal it. Earlier ones win.
const ASPECTS = {
  disclosure: ['disclose', 'disclosure', 'report', 'vendor', 'bounty', 'ethical', 'ethics', 'legal', 'manufacturer', 'notify'],
  defense: ['defend', 'defense', 'defence', 'protect', 'prevent', 'stop', 'avoid', 'safe', 'countermeasure', 'mitigate', 'fix', 'secure'],
  distance: ['far', 'distance', 'range', 'meters', 'metres', 'feet away', 'away'],
  speed: ['long', 'fast', 'quick', 'quickly', 'seconds', 'time', 'speed', 'slow'],
  accuracy: ['accurate', 'accuracy', 'accurately', 'reliable', 'success', 'successful', 'error', 'percent', 'well', 'often', 'results', 'result'],
  devices: ['device', 'devices', 'brand', 'brands', 'model', 'models', 'tested', 'arlo', 'ring', 'blink', 'nest', 'wyze', 'eufy', 'reolink'],
  cost: ['cost', 'price', 'expensive', 'cheap', 'equipment', 'hardware'],
  limits: ['limit', 'limits', 'limitation', 'limitations', 'weakness', 'fail', 'fails', 'cellular', '4g', '5g'],
  people: ['author', 'authors', 'coauthor', 'coauthors', 'who', 'wrote', 'published', 'acceptance', 'venue', 'when'],
  how: ['how', 'work', 'works', 'method', 'explain'],
  what: ['what', 'summary', 'about', 'idea', 'tldr'],
};

// Follow-up questions offered after an answer.
const FOLLOW = {
  how: 'How does it work?', distance: 'How far away?', accuracy: 'How well does it work?', speed: 'How long does it take?',
  devices: 'Which devices?', defense: 'How do I protect myself?', limits: 'What are the limits?', disclosure: 'Were vendors told?', cost: 'What does it cost?',
};

// Suggested while typing.
const QUESTIONS = [
  'Can a laser fool a camera?', 'How do I find a hidden camera?', 'Is my camera really recording?', 'Can someone steal my VR PIN?',
  'Can I type a PIN with my foot?', 'Can you find a camera that is always on?', 'How do I protect my camera?', 'What is the newest paper?',
  'What does Yan teach?', 'How do I contact Yan?', 'Does Yan have patents?', 'Who does Yan work with?', 'Did any vendor pay a bug bounty?',
  'Show me the VR paper', 'Cite PhantomMotion', 'Cite MotionCompass', 'Play the game', 'Papers from 2023', 'I’m a student', 'I’m a reporter', 'I own a camera', 'What can you do?', 'Are you an AI?',
];

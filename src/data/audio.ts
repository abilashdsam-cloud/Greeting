import type { MusicMood } from "@/types/story";

/**
 * External audio file configuration for Howler.js.
 * Leave `useExternalFiles: false` to use the built-in procedural Web Audio piano
 * motif & environmental SFX synthesizer with zero broken asset URLs.
 *
 * When custom recordings or licensed MP3/OGG tracks are placed under
 * `/public/audio/music/` and `/public/audio/effects/`, set `useExternalFiles: true`
 * (or set individual paths) and Howler.js will seamlessly load and crossfade them.
 */
export const AUDIO_CONFIG = {
  useExternalFiles: false,
  music: {
    opening: "/audio/music/opening-piano.mp3",
    firstMeeting: "/audio/music/first-meeting.mp3",
    happyChildhood: "/audio/music/happy-childhood.mp3",
    angelStage: "/audio/music/vannathu-poochi.mp3", // "Vannathu poochi siragadithu vaanil parakkuthea"
    playfulYoga: "/audio/music/playful-yoga.mp3",
    emotionalHome: "/audio/music/emotional-home.mp3",
    annualCelebration: "/audio/music/annual-celebration.mp3",
    missing: "/audio/music/missing-song.mp3",
    yearWaiting: "/audio/music/year-waiting.mp3",
    reunion: "/audio/music/reunion.mp3",
    corridorChoice: "/audio/music/corridor-choice.mp3",
    fatherHelp: "/audio/music/father-help.mp3",
    togetherAgain: "/audio/music/together-again.mp3",
    classroomPlayful: "/audio/music/classroom-playful.mp3",
    bestFriendsList: "/audio/music/best-friends-list.mp3",
    monitorPlayful: "/audio/music/monitor-playful.mp3",
    peacemaker: "/audio/music/peacemaker.mp3",
    mathsNotebook: "/audio/music/maths-notebook.mp3",
    residentialQuarters: "/audio/music/residential-quarters.mp3",
    whyDidntCall: "/audio/music/why-didnt-call.mp3",
    thirdStandardEnding: "/audio/music/third-standard-ending.mp3",
    unexpectedSeparation: "/audio/music/phase3-unexpected-separation.mp3",
    eveningMoment: "/audio/music/phase3-evening-moment.mp3",
    searchingEyes: "/audio/music/phase3-searching-eyes.mp3",
    lastAnnualDay: "/audio/music/phase3-last-annual-day.mp3",
    newSchoolWorld: "/audio/music/phase3-new-school.mp3",
    unforgottenMemories: "/audio/music/phase3-unforgotten-memories.mp3",
    yearOfHope: "/audio/music/phase3-year-of-hope.mp3",
    soCloseYetSoFar: "/audio/music/phase3-so-close.mp3",
    birthdaySong: "/audio/music/birthday-song.mp3",
    silence: "/audio/music/silence.mp3",
  } satisfies Record<MusicMood, string>,
  effects: {
    schoolBell: "/audio/effects/school-bell.mp3",
    birds: "/audio/effects/birds.mp3",
    classroomAmbience: "/audio/effects/classroom-ambience.mp3",
    laughter: "/audio/effects/children-laughing.mp3",
    schoolBus: "/audio/effects/school-bus.mp3",
    footsteps: "/audio/effects/footsteps.mp3",
    curtain: "/audio/effects/stage-curtains.mp3",
    applause: "/audio/effects/applause.mp3",
    heartbeat: "/audio/effects/heartbeat.mp3",
    rain: "/audio/effects/rain.mp3",
    pageTurn: "/audio/effects/page-turn.mp3",
    chime: "/audio/effects/chime.mp3",
    pencilWriting: "/audio/effects/pencil-writing.mp3",
    outdoorAmbience: "/audio/effects/outdoor-ambience.mp3",
    rulerTap: "/audio/effects/ruler-tap.mp3",
    churchBell: "/audio/effects/church-bell.mp3",
    passingCar: "/audio/effects/passing-car.mp3",
    fountainAmbience: "/audio/effects/fountain-ambience.mp3",
    playgroundAmbience: "/audio/effects/playground-ambience.mp3",
  },
};

export type SoundEffectId = keyof typeof AUDIO_CONFIG.effects;

/**
 * Tajwid lessons: explanations and exercises.
 *
 * Rules here are general teaching content. Quranic examples are NOT written
 * in this file: each lesson lists `examples` as empty until they are taken from
 * the verified text import (phase 4 source). Content should be reviewed by a
 * qualified teacher before publication.
 */

export interface Exercise {
  question: string;
  choices: string[];
  /** Index of the correct choice in `choices`. */
  answer: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  position: number;
  title: string;
  summary: string;
  /** Rules explained in the lesson, in order. */
  rules: { title: string; body: string }[];
  exercises: Exercise[];
  /** Quranic examples, filled from the verified source only. Empty until imported. */
  examples: string[];
}

export const LESSONS: Lesson[] = [
  {
    id: "alphabet",
    position: 1,
    title: "L'alphabet arabe",
    summary: "Les vingt-huit lettres et leur ordre de base.",
    rules: [
      {
        title: "Les lettres",
        body: "L'alphabet arabe compte vingt-huit lettres, qui s'écrivent de droite à gauche. Leur forme change selon la place dans le mot : isolée, initiale, médiane ou finale.",
      },
      {
        title: "Les lettres sans liaison",
        body: "Six lettres ne se lient jamais à la lettre suivante : ا د ذ ر ز و. Elles interrompent la liaison avec ce qui vient après.",
      },
    ],
    exercises: [
      {
        question: "Combien compte l'alphabet arabe ?",
        choices: ["26", "28", "30"],
        answer: 1,
        explanation: "L'alphabet arabe compte vingt-huit lettres.",
      },
      {
        question: "Dans quel sens s'écrit l'arabe ?",
        choices: ["De gauche à droite", "De droite à gauche"],
        answer: 1,
        explanation: "L'arabe s'écrit et se lit de droite à gauche.",
      },
    ],
    examples: [],
  },
  {
    id: "points-articulation",
    position: 2,
    title: "Points d'articulation",
    summary: "D'où sortent les lettres : gorge, langue, lèvres.",
    rules: [
      {
        title: "Les grandes zones",
        body: "Chaque lettre a un point d'articulation (makhraj). On les regroupe par zone : la gorge, la langue, les lèvres, le nez et la cavité buccale.",
      },
      {
        title: "Pourquoi c'est important",
        body: "Bien articuler une lettre la distingue de sa voisine. Deux lettres proches, comme ص et س, se différencient surtout par la position de la langue.",
      },
    ],
    exercises: [
      {
        question: "Où s'articulent les lettres de la gorge ?",
        choices: ["Dans la gorge", "Sur les lèvres", "Au bout de la langue"],
        answer: 0,
        explanation: "Les lettres de la gorge (ء ه ع ح غ خ) s'articulent au fond de la gorge.",
      },
    ],
    examples: [],
  },
  {
    id: "nun-sakinah-tanwin",
    position: 3,
    title: "Nun Sakinah et Tanwin",
    summary: "Le nun sans voyelle et le tanwin : izhar, idgham, iqlab, ikhfa.",
    rules: [
      {
        title: "Définition",
        body: "Le nun sakinah est un nun sans voyelle. Le tanwin est la double voyelle finale (ً ٍ ٌ) qui se prononce comme un nun. Ils suivent les mêmes règles.",
      },
      {
        title: "Izhar (clarté)",
        body: "Devant les six lettres de la gorge (ء هـ ع ح غ خ), le nun se prononce clairement.",
      },
      {
        title: "Idgham (fusion)",
        body: "Devant ي ر م ل و ن, le nun se fond dans la lettre suivante. Devant ي و م ن, la fusion s'accompagne de ghunnah ; devant ر et ل, elle se fait sans ghunnah.",
      },
      {
        title: "Iqlab (conversion)",
        body: "Devant la lettre ب, le nun se transforme en son de mim, avec ghunnah.",
      },
      {
        title: "Ikhfa (dissimulation)",
        body: "Devant les quinze lettres ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك, le nun se prononce de façon intermédiaire, sans clarté complète, avec ghunnah.",
      },
    ],
    exercises: [
      {
        question: "Un nun sakinah est suivi de la lettre ب. Quelle règle s'applique ?",
        choices: ["Izhar", "Idgham", "Iqlab", "Ikhfa"],
        answer: 2,
        explanation: "Devant ب, le nun se transforme en son de mim : c'est l'iqlab.",
      },
      {
        question: "Un nun sakinah est suivi de la lettre ح. Quelle règle s'applique ?",
        choices: ["Izhar", "Idgham", "Iqlab", "Ikhfa"],
        answer: 0,
        explanation: "ح fait partie des lettres de la gorge : le nun se prononce clairement (izhar).",
      },
      {
        question: "Combien de lettres relèvent de l'ikhfa après un nun sakinah ou un tanwin ?",
        choices: ["6", "10", "15"],
        answer: 2,
        explanation: "L'ikhfa concerne quinze lettres.",
      },
    ],
    examples: [],
  },
  {
    id: "mim-sakinah",
    position: 4,
    title: "Mim Sakinah",
    summary: "Le mim sans voyelle et ses trois règles.",
    rules: [
      {
        title: "Idgham shafawi (fusion labiale)",
        body: "Quand un mim sakinah est suivi d'un autre mim, les deux se fondent, avec ghunnah.",
      },
      {
        title: "Ikhfa shafawi (dissimulation labiale)",
        body: "Devant la lettre ب, le mim sakinah se prononce avec ghunnah, en gardant les lèvres proches.",
      },
      {
        title: "Izhar shafawi (clarté labiale)",
        body: "Devant toutes les autres lettres, le mim sakinah se prononce clairement.",
      },
    ],
    exercises: [
      {
        question: "Un mim sakinah est suivi d'un autre mim. Quelle règle s'applique ?",
        choices: ["Idgham shafawi", "Ikhfa shafawi", "Izhar shafawi"],
        answer: 0,
        explanation: "Deux mim se fondent : c'est l'idgham shafawi, avec ghunnah.",
      },
    ],
    examples: [],
  },
  {
    id: "madd",
    position: 5,
    title: "Madd (allongement)",
    summary: "Allonger une voyelle longue : le madd naturel et ses variantes.",
    rules: [
      {
        title: "Les lettres de madd",
        body: "Les lettres de madd sont ا و ي lorsqu'elles prolongent la voyelle correspondante (a, ou, i).",
      },
      {
        title: "Madd naturel (tabii)",
        body: "C'est l'allongement de base, d'environ deux temps (harakat). Il n'est déclenché par aucun signe particulier.",
      },
      {
        title: "Les autres madd",
        body: "Les madd dits « secondaires » s'allongent davantage, selon la présence d'un hamza ou d'un sukoon après la lettre de madd. Leur durée précise se travaille avec un enseignant.",
      },
    ],
    exercises: [
      {
        question: "Quelle est la durée de base du madd naturel ?",
        choices: ["Un temps", "Deux temps", "Six temps"],
        answer: 1,
        explanation: "Le madd naturel dure environ deux temps.",
      },
    ],
    examples: [],
  },
  {
    id: "qalqalah",
    position: 6,
    title: "Qalqalah (rebond)",
    summary: "Un léger rebond sur cinq lettres quand elles sont sans voyelle.",
    rules: [
      {
        title: "Les cinq lettres",
        body: "La qalqalah concerne les lettres ق ط ب ج د. Quand elles portent un sukoon, elles produisent un léger rebond sonore.",
      },
      {
        title: "Quand l'appliquer",
        body: "Le rebond se produit à l'arrêt sur la lettre, ou quand elle est sans voyelle au milieu du mot. Il reste discret : ce n'est pas une voyelle ajoutée.",
      },
    ],
    exercises: [
      {
        question: "Laquelle de ces lettres fait partie des lettres de qalqalah ?",
        choices: ["ل", "ط", "م"],
        answer: 1,
        explanation: "ط fait partie des cinq lettres de qalqalah : ق ط ب ج د.",
      },
    ],
    examples: [],
  },
  {
    id: "ghunnah",
    position: 7,
    title: "Ghunnah (son nasal)",
    summary: "Le son nasal sur nun et mim, environ deux temps.",
    rules: [
      {
        title: "Définition",
        body: "La ghunnah est un son qui passe par le nez. Elle est attachée au nun et au mim, surtout quand ils portent une chadda.",
      },
      {
        title: "Durée",
        body: "La ghunnah dure environ deux temps. Elle accompagne aussi l'idgham, l'iqlab et l'ikhfa des règles du nun sakinah.",
      },
    ],
    exercises: [
      {
        question: "Combien de temps dure environ la ghunnah ?",
        choices: ["Un temps", "Deux temps", "Quatre temps"],
        answer: 1,
        explanation: "La ghunnah dure environ deux temps.",
      },
    ],
    examples: [],
  },
  {
    id: "arret-reprise",
    position: 8,
    title: "Arrêt et reprise (waqf et ibtida)",
    summary: "Où s'arrêter, où reprendre, sans couper le sens.",
    rules: [
      {
        title: "Le principe",
        body: "On s'arrête de préférence à la fin d'un verset ou d'une phrase complète, pour que le sens reste clair. Une coupure au mauvais endroit peut changer le sens.",
      },
      {
        title: "Reprendre",
        body: "On reprend en général au début d'une phrase ou d'un mot complet. Éviter de reprendre au milieu d'une liaison aide à garder le rythme.",
      },
      {
        title: "Les signes d'arrêt",
        body: "Le Mushaf imprimé porte des signes d'arrêt. Leur liste et leur sens dépendent de l'édition : suivez celle que vous utilisez.",
      },
    ],
    exercises: [
      {
        question: "Où est-il généralement préférable de s'arrêter ?",
        choices: ["Au milieu d'un mot", "À la fin d'une phrase complète", "Au milieu d'une liaison"],
        answer: 1,
        explanation: "On s'arrête de préférence à la fin d'une phrase complète, pour garder le sens.",
      },
    ],
    examples: [],
  },
];

export function findLesson(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id);
}

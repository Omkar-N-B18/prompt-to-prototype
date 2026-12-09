import type { AssessmentQuestion } from "./types";

const SD = "software-developer";
const DS = "data-scientist";
const AI = "ai-ml-engineer";
const WEB = "web-developer";
const SEC = "cybersecurity-analyst";
const CLOUD = "cloud-engineer";
const GOV = "government-jobs";
const ENT = "entrepreneurship";

export const assessmentQuestions: AssessmentQuestion[] = [
  {
    id: "q1",
    section: "Interests",
    prompt: "Which activity sounds most enjoyable to you?",
    options: [
      { id: "a", label: "Building apps and solving coding puzzles", weights: { [SD]: 3, [WEB]: 2, [AI]: 1 } },
      { id: "b", label: "Finding patterns in numbers and charts", weights: { [DS]: 3, [AI]: 2 } },
      { id: "c", label: "Designing things people see and click", weights: { [WEB]: 3, [SD]: 1 } },
      { id: "d", label: "Breaking into systems to make them safer", weights: { [SEC]: 3, [CLOUD]: 1 } },
      { id: "e", label: "Leading a team or starting something of my own", weights: { [ENT]: 3, [GOV]: 1 } },
      { id: "f", label: "Serving the public and shaping policy", weights: { [GOV]: 3 } },
    ],
  },
  {
    id: "q2",
    section: "Interests",
    prompt: "What do you like to read or watch in your free time?",
    options: [
      { id: "a", label: "New AI tools and research breakthroughs", weights: { [AI]: 3, [DS]: 2 } },
      { id: "b", label: "Hacking stories and security news", weights: { [SEC]: 3 } },
      { id: "c", label: "Startup journeys and business ideas", weights: { [ENT]: 3 } },
      { id: "d", label: "Current affairs and general knowledge", weights: { [GOV]: 3 } },
      { id: "e", label: "Coding tutorials and tech channels", weights: { [SD]: 2, [WEB]: 2, [CLOUD]: 1 } },
      { id: "f", label: "How big apps handle millions of users", weights: { [CLOUD]: 3, [SD]: 1 } },
    ],
  },
  {
    id: "q3",
    section: "Favourite subjects",
    prompt: "Which subject do you enjoy the most?",
    options: [
      { id: "a", label: "Mathematics and statistics", weights: { [DS]: 3, [AI]: 3 } },
      { id: "b", label: "Programming and data structures", weights: { [SD]: 3, [WEB]: 1, [AI]: 1 } },
      { id: "c", label: "Computer networks and operating systems", weights: { [CLOUD]: 3, [SEC]: 2 } },
      { id: "d", label: "Design and multimedia", weights: { [WEB]: 3 } },
      { id: "e", label: "History, polity and economics", weights: { [GOV]: 3, [ENT]: 1 } },
      { id: "f", label: "Business studies and management", weights: { [ENT]: 3, [GOV]: 1 } },
    ],
  },
  {
    id: "q4",
    section: "Favourite subjects",
    prompt: "Which project would you pick for a college fest?",
    options: [
      { id: "a", label: "Predict exam scores from past data", weights: { [DS]: 3, [AI]: 2 } },
      { id: "b", label: "Train a model that recognises images", weights: { [AI]: 3, [DS]: 1 } },
      { id: "c", label: "Build the college events website", weights: { [WEB]: 3, [SD]: 2 } },
      { id: "d", label: "Set up servers that never go down", weights: { [CLOUD]: 3, [SEC]: 1 } },
      { id: "e", label: "Test a website for security holes", weights: { [SEC]: 3 } },
      { id: "f", label: "Run a stall and write its business plan", weights: { [ENT]: 3 } },
    ],
  },
  {
    id: "q5",
    section: "Skills",
    prompt: "What is your strongest skill?",
    options: [
      { id: "a", label: "Logical problem solving", weights: { [SD]: 3, [AI]: 1, [DS]: 1 } },
      { id: "b", label: "Working with numbers", weights: { [DS]: 3, [AI]: 2 } },
      { id: "c", label: "Visual creativity", weights: { [WEB]: 3 } },
      { id: "d", label: "Attention to detail and spotting risks", weights: { [SEC]: 3, [GOV]: 1 } },
      { id: "e", label: "Communication and persuasion", weights: { [ENT]: 3, [GOV]: 2 } },
      { id: "f", label: "Memory and disciplined study", weights: { [GOV]: 3 } },
    ],
  },
  {
    id: "q6",
    section: "Skills",
    prompt: "Which set of tools would you most like to master?",
    options: [
      { id: "a", label: "Python and machine learning libraries", weights: { [AI]: 3, [DS]: 2 } },
      { id: "b", label: "SQL and dashboards", weights: { [DS]: 3 } },
      { id: "c", label: "HTML, CSS and React", weights: { [WEB]: 3, [SD]: 1 } },
      { id: "d", label: "Java or C++ and system design", weights: { [SD]: 3 } },
      { id: "e", label: "Linux, Docker and cloud platforms", weights: { [CLOUD]: 3, [SEC]: 1 } },
      { id: "f", label: "Security testing tools", weights: { [SEC]: 3 } },
    ],
  },
  {
    id: "q7",
    section: "Career preferences",
    prompt: "What matters most to you in a job?",
    options: [
      { id: "a", label: "Job security and social respect", weights: { [GOV]: 3 } },
      { id: "b", label: "Freedom to build my own thing", weights: { [ENT]: 3 } },
      { id: "c", label: "Fast growth in a technology role", weights: { [SD]: 2, [AI]: 2, [CLOUD]: 2 } },
      { id: "d", label: "Working on cutting-edge research", weights: { [AI]: 3, [DS]: 2 } },
      { id: "e", label: "Seeing people use what I made", weights: { [WEB]: 3, [SD]: 2 } },
      { id: "f", label: "Protecting people and organisations", weights: { [SEC]: 3, [GOV]: 1 } },
    ],
  },
  {
    id: "q8",
    section: "Career preferences",
    prompt: "Where do you see yourself in five years?",
    options: [
      { id: "a", label: "Senior engineer at a product company", weights: { [SD]: 3, [WEB]: 1 } },
      { id: "b", label: "Leading analytics for a company", weights: { [DS]: 3 } },
      { id: "c", label: "Building AI products", weights: { [AI]: 3 } },
      { id: "d", label: "Running infrastructure or security at scale", weights: { [CLOUD]: 3, [SEC]: 2 } },
      { id: "e", label: "Officer in a government department", weights: { [GOV]: 3 } },
      { id: "f", label: "Founder of my own company", weights: { [ENT]: 3 } },
    ],
  },
];

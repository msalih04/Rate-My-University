import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
  authToken: process.env.DATABASE_AUTH_TOKEN,
});
const prisma = new PrismaClient({ adapter });

// NOTE ON DATA: University-level stats (tuition, population, setting) are
// reasonable public approximations, not scraped or officially verified
// figures, treat them as illustrative rather than authoritative. Reviews
// below are original, clearly-synthetic sample content written for this
// demo, not reproductions of real student reviews from any other site.

type ProgramSeed = {
  slug: string;
  name: string;
  category: string;
  hasCoop: boolean;
  description: string;
};

type UniversitySeed = {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  setting: "Big City" | "Mid-Size City" | "Small City";
  studentPopulation: number;
  sizeCategory: "Large" | "Medium" | "Small";
  avgTuitionCAD: number;
  coopStrength: number;
  researchIntensity: number;
  campusVibeBaseline: number;
  description: string;
  website: string;
  programs: ProgramSeed[];
};

const universities: UniversitySeed[] = [
  {
    slug: "waterloo",
    name: "University of Waterloo",
    shortName: "Waterloo",
    city: "Waterloo",
    setting: "Small City",
    studentPopulation: 42000,
    sizeCategory: "Large",
    avgTuitionCAD: 17500,
    coopStrength: 5,
    researchIntensity: 5,
    campusVibeBaseline: 3,
    description:
      "Canada's co-op powerhouse. Waterloo is world-renowned for Computer Science, Software/Computer Engineering, and Mathematics, with the country's largest co-op program placing students in six work terms across their degree. The culture skews heavily academic and entrepreneurial (Shopify, several YC startups were founded here) rather than traditional campus social life.",
    website: "https://uwaterloo.ca",
    programs: [
      {
        slug: "computer-science",
        name: "Computer Science",
        category: "COMPUTER_SCIENCE",
        hasCoop: true,
        description:
          "One of the most competitive and respected CS programs in the world, built around Waterloo's flagship 6-term co-op pipeline into big tech.",
      },
      {
        slug: "software-engineering",
        name: "Software Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "A joint Math/Engineering double-accredited program blending software fundamentals with engineering rigor, plus full co-op.",
      },
      {
        slug: "mathematics",
        name: "Mathematics / Actuarial Science",
        category: "MATH_STATS",
        hasCoop: true,
        description:
          "Housed in the largest Faculty of Mathematics in the world, with strong actuarial, stats, and combinatorics streams.",
      },
      {
        slug: "mechanical-engineering",
        name: "Mechanical Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "Hands-on mechanical design and manufacturing program with the same 5-term co-op structure as the rest of Waterloo Engineering.",
      },
      {
        slug: "civil-engineering",
        name: "Civil Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "Structural, environmental, and geotechnical streams with heavy industry exposure through co-op placements across Ontario infrastructure firms.",
      },
      {
        slug: "electrical-computer-engineering",
        name: "Electrical & Computer Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "Covers everything from embedded systems and hardware to signal processing, one of Waterloo Engineering's largest and most in-demand co-op streams.",
      },
      {
        slug: "biology",
        name: "Biology",
        category: "LIFE_SCIENCES",
        hasCoop: true,
        description:
          "A research-driven biology degree with lab-intensive upper years and an optional co-op stream into biotech and health research employers.",
      },
      {
        slug: "economics",
        name: "Economics",
        category: "SOCIAL_SCIENCES",
        hasCoop: true,
        description:
          "A quantitative economics program that pairs well with Waterloo's math strength, with co-op placements common in finance and policy.",
      },
      {
        slug: "kinesiology",
        name: "Kinesiology",
        category: "HEALTH_SCIENCES",
        hasCoop: true,
        description:
          "Human movement and rehabilitation science with strong ties to Waterloo's health research clusters and physiotherapy pathways.",
      },
      {
        slug: "architecture",
        name: "Architecture",
        category: "ARTS_HUMANITIES",
        hasCoop: true,
        description:
          "A small, highly regarded five-year professional architecture program based out of Waterloo's satellite studio in Cambridge, Ontario.",
      },
    ],
  },
  {
    slug: "uoft",
    name: "University of Toronto",
    shortName: "UofT",
    city: "Toronto",
    setting: "Big City",
    studentPopulation: 65000,
    sizeCategory: "Large",
    avgTuitionCAD: 12500,
    coopStrength: 3,
    researchIntensity: 5,
    campusVibeBaseline: 3,
    description:
      "Canada's top-ranked research university and a global top-25 institution. The St. George campus sits in the heart of downtown Toronto, offering unmatched access to internships, industry, and culture, though the sheer size means a more independent, self-directed experience than smaller schools.",
    website: "https://www.utoronto.ca",
    programs: [
      {
        slug: "computer-science",
        name: "Computer Science",
        category: "COMPUTER_SCIENCE",
        hasCoop: false,
        description:
          "A globally top-ranked CS program with deep research ties to AI (Geoffrey Hinton's home department) and a competitive specialist track.",
      },
      {
        slug: "engineering-science",
        name: "Engineering Science (EngSci)",
        category: "ENGINEERING",
        hasCoop: false,
        description:
          "The most math-intensive engineering program in Canada, with PEY internships and a wide range of upper-year majors like robotics and AI.",
      },
      {
        slug: "rotman-commerce",
        name: "Rotman Commerce",
        category: "BUSINESS",
        hasCoop: false,
        description:
          "A highly selective undergraduate business program tied to the Rotman School of Management, feeding into finance and consulting.",
      },
      {
        slug: "life-sciences",
        name: "Life Sciences",
        category: "LIFE_SCIENCES",
        hasCoop: false,
        description:
          "A broad, research-driven life sciences stream that funnels many students toward medical school and biomedical research.",
      },
      {
        slug: "political-science",
        name: "Political Science",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A large, well-regarded social science program with strong ties to Toronto's policy, government, and legal sectors.",
      },
      {
        slug: "psychology",
        name: "Psychology",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "One of the largest psychology departments in North America, with research opportunities across clinical, cognitive, and social streams.",
      },
      {
        slug: "economics",
        name: "Economics",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A rigorous, quantitative economics program often paired with Rotman Commerce or Statistics as a double major.",
      },
      {
        slug: "nursing",
        name: "Nursing",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A highly competitive nursing program with clinical placements throughout Toronto's major teaching hospitals.",
      },
      {
        slug: "pharmacy",
        name: "Pharmacy (PharmD)",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "Canada's largest pharmacy program, based at the Leslie Dan Faculty of Pharmacy in downtown Toronto.",
      },
      {
        slug: "materials-engineering",
        name: "Materials Science & Engineering",
        category: "ENGINEERING",
        hasCoop: false,
        description:
          "A smaller, research-heavy engineering discipline covering everything from biomaterials to nanotechnology.",
      },
    ],
  },
  {
    slug: "mcmaster",
    name: "McMaster University",
    shortName: "McMaster",
    city: "Hamilton",
    setting: "Mid-Size City",
    studentPopulation: 32000,
    sizeCategory: "Medium",
    avgTuitionCAD: 9500,
    coopStrength: 4,
    researchIntensity: 5,
    campusVibeBaseline: 4,
    description:
      "A medical-research powerhouse best known for its direct-entry Health Sciences program and problem-based learning style. McMaster pairs a strong research profile with a genuinely tight-knit, spirited undergrad campus (Mac has one of Canada's best-known Homecoming/Welcome Week cultures).",
    website: "https://www.mcmaster.ca",
    programs: [
      {
        slug: "health-sciences",
        name: "Health Sciences",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "McMaster's flagship direct-entry program, taught through self-directed, problem-based learning and a famous springboard into medical school.",
      },
      {
        slug: "engineering",
        name: "Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "Broad engineering program (with an EngPhys / Software Eng stream) offering an optional but well-supported co-op pathway.",
      },
      {
        slug: "degroote-business",
        name: "Commerce (DeGroote)",
        category: "BUSINESS",
        hasCoop: true,
        description:
          "DeGroote School of Business's undergraduate commerce program, integrated co-op, strong in finance and healthcare management.",
      },
      {
        slug: "kinesiology",
        name: "Kinesiology",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A leading kinesiology program with strong ties to McMaster's health and exercise science research.",
      },
      {
        slug: "life-sciences",
        name: "Life Sciences",
        category: "LIFE_SCIENCES",
        hasCoop: false,
        description:
          "A broad life sciences degree with flexible specializations, popular as a pre-med and pre-grad-school pathway.",
      },
      {
        slug: "nursing",
        name: "Nursing",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A problem-based-learning nursing program run jointly with Mohawk College and Conestoga College campuses.",
      },
      {
        slug: "psychology-neuroscience",
        name: "Psychology, Neuroscience & Behaviour",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A distinctive interdisciplinary program blending psychology with neuroscience and biology, unique to McMaster.",
      },
      {
        slug: "arts-and-science",
        name: "Arts & Science",
        category: "ARTS_HUMANITIES",
        hasCoop: false,
        description:
          "A small, elite interdisciplinary honours program combining humanities, sciences, and independent research. One of the hardest programs to get into at Mac.",
      },
      {
        slug: "software-engineering",
        name: "Software Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "A joint Engineering/Computing Science program with strong co-op placement into Ontario's tech sector.",
      },
      {
        slug: "chemical-engineering",
        name: "Chemical Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "Process and materials-focused chemical engineering with research ties to McMaster's materials science institutes.",
      },
    ],
  },
  {
    slug: "guelph",
    name: "University of Guelph",
    shortName: "Guelph",
    city: "Guelph",
    setting: "Small City",
    studentPopulation: 29000,
    sizeCategory: "Medium",
    avgTuitionCAD: 8500,
    coopStrength: 4,
    researchIntensity: 4,
    campusVibeBaseline: 4,
    description:
      "Canada's leading school for agriculture, food science, environmental science, and veterinary medicine (home to the Ontario Veterinary College). Guelph has a close, community-oriented, small-town campus feel that consistently ranks near the top for student satisfaction.",
    website: "https://www.uoguelph.ca",
    programs: [
      {
        slug: "biomedical-science",
        name: "Biomedical Science / Pre-Vet",
        category: "LIFE_SCIENCES",
        hasCoop: true,
        description:
          "A leading pre-veterinary and biomedical science pathway feeding directly into the Ontario Veterinary College.",
      },
      {
        slug: "environmental-science",
        name: "Environmental Sciences",
        category: "AGRICULTURE_ENVIRONMENT",
        hasCoop: true,
        description:
          "Canada's top program for environmental and ecological science, with extensive field-research opportunities.",
      },
      {
        slug: "agriculture",
        name: "Agriculture",
        category: "AGRICULTURE_ENVIRONMENT",
        hasCoop: true,
        description:
          "Guelph's founding discipline: applied agricultural science backed by real working farms and food-science labs.",
      },
      {
        slug: "lang-business",
        name: "Business (Lang)",
        category: "BUSINESS",
        hasCoop: true,
        description:
          "The Lang School of Business and Economics, notable for its food/agri-business and hospitality management specializations.",
      },
      {
        slug: "computer-science",
        name: "Computer Science",
        category: "COMPUTER_SCIENCE",
        hasCoop: true,
        description:
          "A smaller, supportive CS program with growing co-op placement and strengths in data science and bioinformatics.",
      },
      {
        slug: "animal-biology",
        name: "Animal Biology",
        category: "LIFE_SCIENCES",
        hasCoop: true,
        description:
          "One of Guelph's signature programs, blending zoology, physiology, and behaviour with hands-on animal science facilities.",
      },
      {
        slug: "food-science",
        name: "Food Science",
        category: "AGRICULTURE_ENVIRONMENT",
        hasCoop: true,
        description:
          "A globally respected food science program with direct pipelines into Canada's food manufacturing and agri-food industry.",
      },
      {
        slug: "nutritional-sciences",
        name: "Nutritional & Nutraceutical Sciences",
        category: "HEALTH_SCIENCES",
        hasCoop: true,
        description:
          "Covers human nutrition, dietetics pathways, and nutraceutical product science, backed by Guelph's food science strength.",
      },
      {
        slug: "psychology",
        name: "Psychology",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A well-regarded psychology program with research opportunities in Guelph's cognitive and developmental psychology labs.",
      },
      {
        slug: "water-resources-engineering",
        name: "Water Resources Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "A niche, highly applied engineering program focused on water systems, unique among Ontario schools.",
      },
    ],
  },
  {
    slug: "tmu",
    name: "Toronto Metropolitan University",
    shortName: "TMU",
    city: "Toronto",
    setting: "Big City",
    studentPopulation: 45000,
    sizeCategory: "Large",
    avgTuitionCAD: 8200,
    coopStrength: 4,
    researchIntensity: 3,
    campusVibeBaseline: 3,
    description:
      "Formerly Ryerson, TMU sits directly in downtown Toronto and is built around career-focused, experiential learning. It's especially well known for journalism/media, the Ted Rogers School of Management, and its Zone Learning entrepreneurship program, with a commuter-heavy, urban campus vibe.",
    website: "https://www.torontomu.ca",
    programs: [
      {
        slug: "journalism",
        name: "Journalism",
        category: "MEDIA_COMMUNICATIONS",
        hasCoop: false,
        description:
          "One of Canada's most established journalism programs, with heavy hands-on newsroom and multimedia production experience.",
      },
      {
        slug: "ted-rogers-business",
        name: "Business Management (Ted Rogers)",
        category: "BUSINESS",
        hasCoop: true,
        description:
          "Career-oriented business degree with strong industry placements through the Ted Rogers School of Management.",
      },
      {
        slug: "computer-science",
        name: "Computer Science",
        category: "COMPUTER_SCIENCE",
        hasCoop: true,
        description:
          "A growing, practically-oriented CS program with an optional co-op stream and close ties to Toronto's tech scene.",
      },
      {
        slug: "architectural-science",
        name: "Architectural Science",
        category: "ARTS_HUMANITIES",
        hasCoop: true,
        description:
          "A highly regarded, accredited architectural science program combining design studio work with technical building science.",
      },
      {
        slug: "fashion",
        name: "Fashion",
        category: "ARTS_HUMANITIES",
        hasCoop: false,
        description:
          "One of Canada's top fashion design programs, with an annual graduate runway show and strong industry connections in Toronto's garment district.",
      },
      {
        slug: "nursing",
        name: "Nursing",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A clinically-intensive nursing program with placements across the Greater Toronto Area's hospital network.",
      },
      {
        slug: "social-work",
        name: "Social Work",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A practice-oriented social work degree with extensive field placements across Toronto community agencies.",
      },
      {
        slug: "creative-industries",
        name: "Creative Industries (RTA)",
        category: "MEDIA_COMMUNICATIONS",
        hasCoop: false,
        description:
          "TMU's media production program (formerly Radio & Television Arts), covering broadcast, streaming, and digital content creation.",
      },
      {
        slug: "civil-engineering",
        name: "Civil Engineering",
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "An accredited civil engineering program with an optional co-op stream and strong ties to Toronto infrastructure employers.",
      },
      {
        slug: "psychology",
        name: "Psychology",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A popular social science program with growing research output and flexible upper-year specializations.",
      },
    ],
  },
  {
    slug: "queens",
    name: "Queen's University",
    shortName: "Queen's",
    city: "Kingston",
    setting: "Small City",
    studentPopulation: 24000,
    sizeCategory: "Medium",
    avgTuitionCAD: 11000,
    coopStrength: 2,
    researchIntensity: 4,
    campusVibeBaseline: 5,
    description:
      "A historic, tight-knit campus in Kingston famous for having Canada's strongest school spirit (Homecoming, tricolour pride, a genuinely residential first-year experience). Smith Commerce is one of Canada's most selective and respected business programs, and Queen's Engineering has a similarly storied identity.",
    website: "https://www.queensu.ca",
    programs: [
      {
        slug: "commerce",
        name: "Commerce (Smith)",
        category: "BUSINESS",
        hasCoop: false,
        description:
          "Smith School of Business's flagship undergraduate Commerce program, extremely selective with strong finance/consulting placement.",
      },
      {
        slug: "engineering",
        name: "Engineering",
        category: "ENGINEERING",
        hasCoop: false,
        description:
          "A historic, close-knit engineering faculty known for a strong internship culture and an intense sense of school pride.",
      },
      {
        slug: "life-sciences",
        name: "Life Sciences",
        category: "LIFE_SCIENCES",
        hasCoop: false,
        description:
          "A popular pre-med pathway with small-group lab and seminar teaching relative to Queen's overall size.",
      },
      {
        slug: "political-studies",
        name: "Political Studies",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A well-regarded political science program with strong placement into law school and public policy careers.",
      },
      {
        slug: "nursing",
        name: "Nursing",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A well-regarded, clinically-intensive nursing program with placements throughout the Kingston health region.",
      },
      {
        slug: "computer-science",
        name: "Computer Science",
        category: "COMPUTER_SCIENCE",
        hasCoop: false,
        description:
          "A smaller, tight-knit CS program with a growing reputation in software design and human-computer interaction research.",
      },
      {
        slug: "psychology",
        name: "Psychology",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "One of Queen's most popular arts & science majors, with strong upper-year research opportunities.",
      },
      {
        slug: "economics",
        name: "Economics",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A rigorous economics program often taken alongside Commerce or Mathematics as a double degree.",
      },
      {
        slug: "kinesiology",
        name: "Kinesiology",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A well-established kinesiology program with strong ties to Queen's varsity athletics and rehabilitation research.",
      },
      {
        slug: "concurrent-education",
        name: "Concurrent Education",
        category: "EDUCATION",
        hasCoop: false,
        description:
          "A five-year program combining a bachelor's degree with a Bachelor of Education, one of the most established teacher-training pathways in Ontario.",
      },
    ],
  },
  {
    slug: "laurier",
    name: "Wilfrid Laurier University",
    shortName: "Laurier",
    city: "Waterloo",
    setting: "Small City",
    studentPopulation: 21000,
    sizeCategory: "Small",
    avgTuitionCAD: 8000,
    coopStrength: 3,
    researchIntensity: 3,
    campusVibeBaseline: 5,
    description:
      "A smaller school sharing the Waterloo region, best known for the Lazaridis School of Business & Economics and a distinctly warm, spirited, community-driven undergrad culture. Often cited as one of Ontario's friendliest campuses despite being right next door to Waterloo.",
    website: "https://www.wlu.ca",
    programs: [
      {
        slug: "business-economics",
        name: "Business Administration (Lazaridis)",
        category: "BUSINESS",
        hasCoop: true,
        description:
          "A well-regarded undergraduate business program (BBA) with a strong co-op option and tight alumni network in finance.",
      },
      {
        slug: "computer-science",
        name: "Computer Science",
        category: "COMPUTER_SCIENCE",
        hasCoop: true,
        description:
          "A smaller, more personal CS program that benefits from proximity to the Waterloo tech ecosystem.",
      },
      {
        slug: "psychology",
        name: "Psychology",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "One of Laurier's most popular programs, with strong research opportunities despite the school's smaller size.",
      },
      {
        slug: "music",
        name: "Music",
        category: "ARTS_HUMANITIES",
        hasCoop: false,
        description:
          "A respected music program out of the Laurier Faculty of Music, known for its performance and music therapy streams.",
      },
      {
        slug: "social-work",
        name: "Social Work",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "A well-established social work program with a strong field placement network across the Waterloo region.",
      },
      {
        slug: "kinesiology",
        name: "Kinesiology & Physical Education",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A close-knit kinesiology program with hands-on lab work and strong varsity athletics ties.",
      },
      {
        slug: "communication-studies",
        name: "Communication Studies",
        category: "MEDIA_COMMUNICATIONS",
        hasCoop: true,
        description:
          "Covers media production, public relations, and digital communication, with an optional co-op stream.",
      },
      {
        slug: "economics",
        name: "Economics",
        category: "SOCIAL_SCIENCES",
        hasCoop: true,
        description:
          "Housed alongside the Lazaridis School, with a co-op option and strong quantitative grounding.",
      },
      {
        slug: "biology",
        name: "Biology",
        category: "LIFE_SCIENCES",
        hasCoop: false,
        description:
          "A smaller biology program offering close faculty contact and hands-on lab opportunities from first year.",
      },
      {
        slug: "criminology",
        name: "Criminology",
        category: "SOCIAL_SCIENCES",
        hasCoop: false,
        description:
          "One of Laurier's most popular social science majors, with strong placement into policing, law, and social services.",
      },
    ],
  },
];

type ReviewSeed = {
  universitySlug: string;
  programSlug?: string;
  authorName: string;
  studentStatus: string;
  overallRating: number;
  academicsRating: number;
  campusLifeRating: number;
  careerSupportRating: number;
  valueRating: number;
  comment: string;
};

const reviews: ReviewSeed[] = [
  // Waterloo: university-level
  {
    universitySlug: "waterloo",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 2,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "Co-op completely changed my career trajectory. I graduated with 2 years of real work experience. Just know the social scene is what you make of it; it's not a party school.",
  },
  {
    universitySlug: "waterloo",
    authorName: "Anonymous",
    studentStatus: "Alumni",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 3,
    comment:
      "Winters are brutal on a campus this spread out, but between co-op terms and the startup culture around campus, it's the best place in Canada to build a career in tech.",
  },
  // Waterloo: program-level
  {
    universitySlug: "waterloo",
    programSlug: "computer-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "Brutally competitive grading curve, but the co-op pipeline into FAANG-tier internships is unmatched in Canada. Worth the stress if you're serious about software.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "software-engineering",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "Heaviest course load of any program I know, but the double accreditation (Engineering + CS) opens doors most other software programs can't.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "mathematics",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "If you love proofs, this is heaven. The Faculty of Math has resources no other Canadian school can match, from actuarial clubs to combinatorics research groups.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "mechanical-engineering",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Design teams (Formula SAE, Baja) are the real highlight here. Way more hands-on than I expected going in, and great co-op employers come specifically to recruit us.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "civil-engineering",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Smaller cohort than mechanical or software but the co-op placements with major infrastructure firms across Ontario are consistently strong.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "electrical-computer-engineering",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "ECE at Waterloo is a grind but the breadth (hardware, embedded, signal processing) means co-op options are everywhere from chip design to robotics startups.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "biology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Solid lab facilities and the co-op option is underrated compared to Waterloo's tech programs. Got a great biotech placement in second year.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "economics",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "More quantitative than most economics programs, which pays off. Co-op placements skew toward fintech and consulting rather than generic office roles.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "kinesiology",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Great foundation if you're aiming for physio or grad school. The co-op option got me clinical hours most programs elsewhere don't offer until much later.",
  },
  {
    universitySlug: "waterloo",
    programSlug: "architecture",
    authorName: "Anonymous",
    studentStatus: "Alumni",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Studio culture in Cambridge is intense but incredibly tight-knit. Small cohort, dedicated faculty, and co-op terms with real architecture firms from second year on.",
  },

  // UofT: university-level
  {
    universitySlug: "uoft",
    authorName: "Anonymous",
    studentStatus: "Alumni",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The name opens doors and the research opportunities as an undergrad were incredible, but you have to be proactive. Nobody holds your hand in a school this size.",
  },
  {
    universitySlug: "uoft",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 3,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "It can feel anonymous at first, especially in first-year lecture halls of 1500 people, but once you find your college and clubs it opens up a lot.",
  },
  // UofT: program-level
  {
    universitySlug: "uoft",
    programSlug: "computer-science",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The AI research pedigree here is unreal. Getting to take courses adjacent to Vector Institute researchers was worth the lack of formal co-op.",
  },
  {
    universitySlug: "uoft",
    programSlug: "engineering-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "EngSci is the hardest undergrad program I know of in Canada. Brutal first two years, but the flexibility to pick a specialized major after is incredible.",
  },
  {
    universitySlug: "uoft",
    programSlug: "rotman-commerce",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 3,
    comment:
      "Insanely strong recruiting pipeline into Bay Street finance, but admission into upper year is competitive and the workload is heavy.",
  },
  {
    universitySlug: "uoft",
    programSlug: "life-sciences",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 3,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "Great if you want the pre-med route and can handle huge lecture sections. Office hours and TAs are the key to actually getting help.",
  },
  {
    universitySlug: "uoft",
    programSlug: "political-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Being downtown means guest lecturers from actual government and think tanks. Hard to replicate that access anywhere else in Ontario.",
  },
  {
    universitySlug: "uoft",
    programSlug: "psychology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "Huge range of research labs to get involved in if you email professors directly. The department is enormous so nobody will chase you down for you.",
  },
  {
    universitySlug: "uoft",
    programSlug: "economics",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Rigorous and theory-heavy, which some people love and others find dry. Pairs really well with a Rotman Commerce double major for recruiting.",
  },
  {
    universitySlug: "uoft",
    programSlug: "nursing",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Clinical placements at some of the best teaching hospitals in the country. Competitive to get in but the training quality shows immediately on the floor.",
  },
  {
    universitySlug: "uoft",
    programSlug: "pharmacy",
    authorName: "Anonymous",
    studentStatus: "Grad Student",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The PharmD program is intense but the Leslie Dan Faculty facilities and hospital partnerships are the best in the country.",
  },
  {
    universitySlug: "uoft",
    programSlug: "materials-engineering",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "Small program size means you actually get to know your professors. Research opportunities in nanomaterials labs are available from second year.",
  },

  // McMaster: university-level
  {
    universitySlug: "mcmaster",
    authorName: "Anonymous",
    studentStatus: "1st Year",
    overallRating: 5,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Welcome Week and the campus community here are genuinely unreal. Felt like I belonged from day one, and the health sciences building is gorgeous.",
  },
  {
    universitySlug: "mcmaster",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "The research output here is way higher than people give McMaster credit for. Being close to Toronto without the size and cost is a big plus too.",
  },
  // McMaster: program-level
  {
    universitySlug: "mcmaster",
    programSlug: "health-sciences",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "The problem-based learning style isn't for everyone (very self-directed), but if you thrive without lectures, this is the best pre-med pipeline in Ontario.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "engineering",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Common first year lets you explore before committing to a stream, and the optional co-op is genuinely well supported if you opt in.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "degroote-business",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "DeGroote's healthcare management specialization is unique. Nowhere else in Ontario pairs business training with McMaster's medical research ecosystem.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "kinesiology",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Great labs and access to varsity athletes for research. A lot of my classmates went straight into physio school after.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "life-sciences",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Flexible enough to pivot into different specializations by third year, which took a lot of pressure off first-year me who had no idea what I wanted to do.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "nursing",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "The PBL nursing model matches the Health Sciences philosophy. Took adjustment but clinical placements across Hamilton hospitals were excellent.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "psychology-neuroscience",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "PNB is genuinely unique to McMaster. Getting neuroscience lab access as an undergrad this early is rare, and the professors are very approachable.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "arts-and-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Small, intense, and interdisciplinary. The independent research project in fourth year is the closest thing to a grad-school experience as an undergrad.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "software-engineering",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Great mix of theory and practical software design courses, and co-op placements into the Toronto tech corridor are increasingly common.",
  },
  {
    universitySlug: "mcmaster",
    programSlug: "chemical-engineering",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Strong ties to McMaster's materials science institutes mean upper-year research opportunities are easy to find if you ask around.",
  },

  // Guelph: university-level
  {
    universitySlug: "guelph",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 3,
    valueRating: 5,
    comment:
      "Guelph feels like a small town where everyone looks out for each other. If you're into anything agriculture, environment, or animal science, there's nowhere better.",
  },
  {
    universitySlug: "guelph",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Campus is genuinely beautiful and walkable, and class sizes are smaller than most other Ontario schools even in first year.",
  },
  // Guelph: program-level
  {
    universitySlug: "guelph",
    programSlug: "biomedical-science",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "If vet school is the goal, this is the most direct pipeline in Canada. Access to OVC facilities as an undergrad is a huge advantage.",
  },
  {
    universitySlug: "guelph",
    programSlug: "environmental-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Field courses here are the real deal. Spent weeks doing actual fieldwork in conservation areas, not just lab simulations.",
  },
  {
    universitySlug: "guelph",
    programSlug: "agriculture",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 4,
    valueRating: 5,
    comment:
      "Access to the working research farms is unlike anything at other Ontario schools, and the co-op placements into agribusiness are strong.",
  },
  {
    universitySlug: "guelph",
    programSlug: "lang-business",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "The food and agribusiness specialization is genuinely unique. No other business school in Ontario has this depth in the sector.",
  },
  {
    universitySlug: "guelph",
    programSlug: "computer-science",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Smaller than Waterloo's program obviously, but professors know your name and the bioinformatics electives are a nice differentiator.",
  },
  {
    universitySlug: "guelph",
    programSlug: "animal-biology",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "The animal science facilities on campus are incredible for hands-on learning. This is exactly why people choose Guelph over anywhere else for this field.",
  },
  {
    universitySlug: "guelph",
    programSlug: "food-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "Every major food company recruits directly from this program. Placement rates are excellent and the food processing labs are top-tier.",
  },
  {
    universitySlug: "guelph",
    programSlug: "nutritional-sciences",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Solid foundation for dietetics or nutraceutical careers, with genuinely useful co-op placements in food product development.",
  },
  {
    universitySlug: "guelph",
    programSlug: "psychology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Smaller class sizes than you'd get at a bigger school, which made it much easier to get involved in a research lab by second year.",
  },
  {
    universitySlug: "guelph",
    programSlug: "water-resources-engineering",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "A genuinely niche program that opens doors into municipal and environmental engineering roles most other schools don't specifically train for.",
  },

  // TMU: university-level
  {
    universitySlug: "tmu",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Being right in the middle of downtown Toronto means real internships and industry connections from year one, but don't expect a traditional campus feel.",
  },
  // TMU: program-level
  {
    universitySlug: "tmu",
    programSlug: "journalism",
    authorName: "Anonymous",
    studentStatus: "Alumni",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "Downtown location means real newsrooms and internships from year one. It's a commuter school so don't expect a traditional campus feel.",
  },
  {
    universitySlug: "tmu",
    programSlug: "ted-rogers-business",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 5,
    valueRating: 4,
    comment:
      "Very career-focused curriculum with real case competitions. Recruiters specifically target Ted Rogers students for retail and marketing roles.",
  },
  {
    universitySlug: "tmu",
    programSlug: "computer-science",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Program has improved a lot in the last few years. The optional co-op combined with being downtown makes finding internships pretty easy.",
  },
  {
    universitySlug: "tmu",
    programSlug: "architectural-science",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "One of the most accredited and respected architectural science programs in the country. Heavy workload but the studio culture is excellent.",
  },
  {
    universitySlug: "tmu",
    programSlug: "fashion",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The final year runway show is a legitimate industry event. Designers and buyers actually show up, which is rare for an undergrad program.",
  },
  {
    universitySlug: "tmu",
    programSlug: "nursing",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Clinical placements across the GTA hospital network are extensive, though the program is demanding on top of a commuter lifestyle.",
  },
  {
    universitySlug: "tmu",
    programSlug: "social-work",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Field placements start early and are genuinely useful. Being downtown means access to a huge range of community agencies to work with.",
  },
  {
    universitySlug: "tmu",
    programSlug: "creative-industries",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Great hands-on production experience with real studio equipment. A lot of alumni end up at Canadian broadcasters and streaming companies.",
  },
  {
    universitySlug: "tmu",
    programSlug: "civil-engineering",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Smaller program than some other Ontario schools but the co-op option and downtown location make finding placements with city infrastructure firms easy.",
  },
  {
    universitySlug: "tmu",
    programSlug: "psychology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 3,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Solid intro program with flexible upper-year electives, though class sizes in first year are still pretty large.",
  },

  // Queen's: university-level
  {
    universitySlug: "queens",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 5,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The school spirit here is on another level. Homecoming alone is worth the experience. Small city, but everything revolves around the university.",
  },
  {
    universitySlug: "queens",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 5,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "First year residence experience is genuinely one of the best in Canada. Almost everyone lives on or near campus, which builds a real sense of community fast.",
  },
  // Queen's: program-level
  {
    universitySlug: "queens",
    programSlug: "commerce",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 5,
    careerSupportRating: 5,
    valueRating: 3,
    comment:
      "Smith Commerce recruiting into finance/consulting is elite for a Canadian school, tight cohort of ~500 students so everyone knows each other.",
  },
  {
    universitySlug: "queens",
    programSlug: "engineering",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The engineering culture here (jackets, frosh week, faculty pride) is unlike anywhere else. Academically rigorous but the community carries you through.",
  },
  {
    universitySlug: "queens",
    programSlug: "life-sciences",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "Smaller class sizes than a school like UofT for the same pre-med track, which made office hours and lab time much more accessible.",
  },
  {
    universitySlug: "queens",
    programSlug: "political-studies",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Great placement into law school. Professors are very willing to write strong references if you actually show up to office hours.",
  },
  {
    universitySlug: "queens",
    programSlug: "nursing",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Clinical placements throughout the Kingston health region are well organized, and cohort sizes are small enough that instructors know you by name.",
  },
  {
    universitySlug: "queens",
    programSlug: "computer-science",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "Smaller program than the big co-op schools, but the human-computer interaction research group here is genuinely well regarded.",
  },
  {
    universitySlug: "queens",
    programSlug: "psychology",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "One of the most oversubscribed majors on campus for a reason. Research opportunities open up quickly once you're in the program.",
  },
  {
    universitySlug: "queens",
    programSlug: "economics",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Pairing Econ with Commerce as a double degree is common here and the quantitative rigor prepares you well for grad school or finance.",
  },
  {
    universitySlug: "queens",
    programSlug: "kinesiology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 3,
    comment:
      "Good access to varsity athletics facilities for lab work, and a lot of my cohort went on to physio or kinesiology grad programs.",
  },
  {
    universitySlug: "queens",
    programSlug: "concurrent-education",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "Getting a B.Ed alongside your bachelor's degree in five years is a huge head start. Practicum placements start earlier than most teacher's college programs.",
  },

  // Laurier: university-level
  {
    universitySlug: "laurier",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 5,
    careerSupportRating: 3,
    valueRating: 5,
    comment:
      "Smaller school but honestly the friendliest campus I've visited. Professors know your name. Being next to Waterloo also means you get the tech-region perks.",
  },
  {
    universitySlug: "laurier",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 5,
    careerSupportRating: 3,
    valueRating: 5,
    comment:
      "The community feel here is real. Clubs, intramurals, and residence life are all very tight-knit compared to bigger schools nearby.",
  },
  // Laurier: program-level
  {
    universitySlug: "laurier",
    programSlug: "business-economics",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "The Lazaridis alumni network punches above its weight for a school this size. Co-op placements into finance are consistently strong.",
  },
  {
    universitySlug: "laurier",
    programSlug: "computer-science",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Small class sizes mean way more direct access to professors than you'd get at Waterloo, while still getting some regional tech-scene benefits.",
  },
  {
    universitySlug: "laurier",
    programSlug: "psychology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "One of Laurier's most popular programs for a reason. Research assistant positions are easier to land here than at bigger universities.",
  },
  {
    universitySlug: "laurier",
    programSlug: "music",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 5,
    academicsRating: 5,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "The Faculty of Music facilities and performance opportunities are genuinely excellent for a school this size. Music therapy stream is a standout.",
  },
  {
    universitySlug: "laurier",
    programSlug: "social-work",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Field placements are well coordinated across the Waterloo region, and the program has a strong reputation with local social service agencies.",
  },
  {
    universitySlug: "laurier",
    programSlug: "kinesiology",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 3,
    valueRating: 4,
    comment:
      "Close-knit program with good lab access. A lot of students here are aiming for physiotherapy or kinesiology grad school.",
  },
  {
    universitySlug: "laurier",
    programSlug: "communication-studies",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Good mix of theory and practical media production, and the co-op option gave me a real internship at a local PR firm.",
  },
  {
    universitySlug: "laurier",
    programSlug: "economics",
    authorName: "Anonymous",
    studentStatus: "4th Year+",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "Smaller cohort than most economics programs, with a legit co-op option that a lot of students don't realize is available until later.",
  },
  {
    universitySlug: "laurier",
    programSlug: "criminology",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 4,
    campusLifeRating: 4,
    careerSupportRating: 4,
    valueRating: 4,
    comment:
      "One of the most popular social science majors at Laurier. Strong placement into policing and law programs after graduation.",
  },
];

async function main() {
  if (process.env.DATABASE_URL?.startsWith("libsql:") && (await prisma.university.count()) > 0) {
    console.log("Hosted database already has data, skipping the seed so real reviews aren't deleted.");
    return;
  }

  console.log("Seeding database...");

  await prisma.review.deleteMany();
  await prisma.program.deleteMany();
  await prisma.university.deleteMany();

  for (const u of universities) {
    const { programs, ...universityData } = u;
    const created = await prisma.university.create({
      data: {
        ...universityData,
        programs: {
          create: programs,
        },
      },
      include: { programs: true },
    });
    console.log(`Created ${created.name} with ${created.programs.length} programs`);
  }

  for (const r of reviews) {
    const university = await prisma.university.findUniqueOrThrow({
      where: { slug: r.universitySlug },
    });
    let programId: string | undefined;
    if (r.programSlug) {
      const program = await prisma.program.findFirstOrThrow({
        where: { universityId: university.id, slug: r.programSlug },
      });
      programId = program.id;
    }
    await prisma.review.create({
      data: {
        targetType: programId ? "PROGRAM" : "UNIVERSITY",
        universityId: university.id,
        programId,
        authorName: r.authorName,
        studentStatus: r.studentStatus,
        overallRating: r.overallRating,
        academicsRating: r.academicsRating,
        campusLifeRating: r.campusLifeRating,
        careerSupportRating: r.careerSupportRating,
        valueRating: r.valueRating,
        comment: r.comment,
      },
    });
  }

  console.log(`Seeded ${reviews.length} reviews.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});
const prisma = new PrismaClient({ adapter });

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
        category: "ENGINEERING",
        hasCoop: true,
        description:
          "A highly regarded, accredited architectural science program combining design studio work with technical building science.",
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
        slug: "nursing",
        name: "Nursing",
        category: "HEALTH_SCIENCES",
        hasCoop: false,
        description:
          "A well-regarded, clinically-intensive nursing program with placements throughout the Kingston health region.",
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
      "A smaller school sharing the Waterloo region, best known for the Lazaridis School of Business & Economics and a distinctly warm, spirited, community-driven undergrad culture — often cited as one of Ontario's friendliest campuses despite being right next door to Waterloo.",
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
      "Co-op completely changed my career trajectory — I graduated with 2 years of real work experience. Just know the social scene is what you make of it; it's not a party school.",
  },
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
    universitySlug: "uoft",
    authorName: "Anonymous",
    studentStatus: "Alumni",
    overallRating: 4,
    academicsRating: 5,
    campusLifeRating: 3,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The name opens doors and the research opportunities as an undergrad were incredible, but you have to be proactive — nobody holds your hand in a school this size.",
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
    universitySlug: "queens",
    authorName: "Anonymous",
    studentStatus: "2nd Year",
    overallRating: 5,
    academicsRating: 4,
    campusLifeRating: 5,
    careerSupportRating: 4,
    valueRating: 3,
    comment:
      "The school spirit here is on another level — Homecoming alone is worth the experience. Small city, but everything revolves around the university.",
  },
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
    universitySlug: "laurier",
    authorName: "Anonymous",
    studentStatus: "3rd Year",
    overallRating: 4,
    academicsRating: 3,
    campusLifeRating: 5,
    careerSupportRating: 3,
    valueRating: 5,
    comment:
      "Smaller school but honestly the friendliest campus I've visited — professors know your name. Being next to Waterloo also means you get the tech-region perks.",
  },
];

async function main() {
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

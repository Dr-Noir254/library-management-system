
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not configured.");
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting library database seeding...");

  // 1. Create the genres
  const genreData = [
    {
      name: "Science Fiction",
      description: "Stories involving science, technology and imagined futures.",
    },
    {
      name: "Fantasy",
      description: "Stories involving magic, mythical creatures and imaginary worlds.",
    },
    {
      name: "Mystery",
      description: "Stories focused on solving crimes, puzzles and unexplained events.",
    },
    {
      name: "Technology",
      description: "Books about computing, software and modern technology.",
    },
  ];

  const genres: { id: string; name: string }[] = [];

  for (const genre of genreData) {
    const savedGenre = await prisma.genre.upsert({
      where: { name: genre.name },
      update: { description: genre.description },
      create: genre,
    });

    genres.push(savedGenre);
  }

  const genreByName = new Map(
    genres.map((genre) => [genre.name, genre]),
  );

  // 2. Define the books
  const bookData = [
    {
      title: "Dune",
      author: "Frank Herbert",
      isbn: "9780441172719",
      description: "A science fiction novel about politics, ecology and power.",
      publishedAt: new Date("1965-08-01"),
      genreName: "Science Fiction",
    },
    {
      title: "Foundation",
      author: "Isaac Asimov",
      isbn: "9780553293357",
      description: "A story about preserving knowledge across a declining empire.",
      publishedAt: new Date("1951-01-01"),
      genreName: "Science Fiction",
    },
    {
      title: "Neuromancer",
      author: "William Gibson",
      isbn: "9780441569595",
      description: "A cyberpunk novel exploring artificial intelligence and cyberspace.",
      publishedAt: new Date("1984-07-01"),
      genreName: "Science Fiction",
    },
    {
      title: "The Time Machine",
      author: "H. G. Wells",
      isbn: "9780451528551",
      description: "A scientist travels far into the future using a machine.",
      publishedAt: new Date("1895-01-01"),
      genreName: "Science Fiction",
    },
    {
      title: "The Hobbit",
      author: "J. R. R. Tolkien",
      isbn: "9780547928227",
      description: "Bilbo Baggins embarks on an unexpected adventure.",
      publishedAt: new Date("1937-09-21"),
      genreName: "Fantasy",
    },
    {
      title: "The Fellowship of the Ring",
      author: "J. R. R. Tolkien",
      isbn: "9780547928210",
      description: "The beginning of a journey to destroy a powerful ring.",
      publishedAt: new Date("1954-07-29"),
      genreName: "Fantasy",
    },
    {
      title: "A Game of Thrones",
      author: "George R. R. Martin",
      isbn: "9780553103540",
      description: "Noble families struggle for power in a fantasy kingdom.",
      publishedAt: new Date("1996-08-06"),
      genreName: "Fantasy",
    },
    {
      title: "The Name of the Wind",
      author: "Patrick Rothfuss",
      isbn: "9780756404741",
      description: "A gifted young man recounts his extraordinary life.",
      publishedAt: new Date("2007-03-27"),
      genreName: "Fantasy",
    },
    {
      title: "The Silent Patient",
      author: "Alex Michaelides",
      isbn: "9781250301697",
      description: "A psychological mystery involving a woman who stops speaking.",
      publishedAt: new Date("2019-02-05"),
      genreName: "Mystery",
    },
    {
      title: "The Hound of the Baskervilles",
      author: "Arthur Conan Doyle",
      isbn: "9780141032435",
      description: "Sherlock Holmes investigates a mysterious family curse.",
      publishedAt: new Date("1902-04-01"),
      genreName: "Mystery",
    },
    {
      title: "Gone Girl",
      author: "Gillian Flynn",
      isbn: "9780307588371",
      description: "A disappearance exposes secrets within a marriage.",
      publishedAt: new Date("2012-06-05"),
      genreName: "Mystery",
    },
    {
      title: "The Girl with the Dragon Tattoo",
      author: "Stieg Larsson",
      isbn: "9780307454546",
      description: "A journalist and hacker investigate a decades-old disappearance.",
      publishedAt: new Date("2005-08-01"),
      genreName: "Mystery",
    },
    {
      title: "Clean Code",
      author: "Robert C. Martin",
      isbn: "9780132350884",
      description: "Practical principles for writing maintainable software.",
      publishedAt: new Date("2008-08-01"),
      genreName: "Technology",
    },
    {
      title: "The Pragmatic Programmer",
      author: "David Thomas and Andrew Hunt",
      isbn: "9780135957059",
      description: "Practical techniques for effective software development.",
      publishedAt: new Date("2019-09-13"),
      genreName: "Technology",
    },
    {
      title: "Introduction to Algorithms",
      author: "Thomas H. Cormen and others",
      isbn: "9780262046305",
      description: "A comprehensive textbook on computer algorithms.",
      publishedAt: new Date("2022-04-05"),
      genreName: "Technology",
    },
    {
      title: "Designing Data-Intensive Applications",
      author: "Martin Kleppmann",
      isbn: "9781449373320",
      description: "Principles for building reliable and scalable data systems.",
      publishedAt: new Date("2017-03-16"),
      genreName: "Technology",
    },
  ];

  // 3. Insert or update the books
  for (const book of bookData) {
    const genre = genreByName.get(book.genreName);

    if (!genre) {
      throw new Error(`Genre not found: ${book.genreName}`);
    }

    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        author: book.author,
        description: book.description,
        publishedAt: book.publishedAt,
        genreId: genre.id,
      },
      create: {
        title: book.title,
        author: book.author,
        isbn: book.isbn,
        description: book.description,
        publishedAt: book.publishedAt,
        genreId: genre.id,
      },
    });
  }

    const spaceData = [
    {
      name: "Individual Study Desk",
      description: "A quiet desk for individual reading and study.",
      location: "Reading Hall",
      capacity: 1,
    },
    {
      name: "Group Study Room",
      description: "A shared room for collaborative learning.",
      location: "Study Wing",
      capacity: 6,
    },
    {
      name: "Computer Workstation",
      description: "A workstation equipped for digital research and study.",
      location: "Computer Lab",
      capacity: 1,
    },
    {
      name: "Quiet Study Area",
      description: "A designated quiet area for focused study.",
      location: "Quiet Zone",
      capacity: 1,
    },
  ];

  for (const space of spaceData) {
    await prisma.space.upsert({
      where: { name: space.name },
      update: {
        description: space.description,
        location: space.location,
        capacity: space.capacity,
        isActive: true,
      },
      create: space,
    });
  }

  console.log(`Successfully seeded ${genres.length} genres.`);
  console.log(`Successfully seeded ${bookData.length} books.`);
  console.log(`Successfully seeded ${spaceData.length} study spaces.`);
}

main()
  .catch((error) => {
    console.error("Database seeding failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

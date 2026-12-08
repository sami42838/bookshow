const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });
const mongoose = require("mongoose");
const connectDB = require("./index");
const Movies = require("../model/movies.model");

const SAMPLE_MOVIES = [
  {
    title: "Avengers: Infinity War",
    genres: ["Action", "Adventure", "Sci-Fi"],
    year: 2018,
    duration: "2h 29m",
    rating: 4.8,
    languages: ["English", "Hindi"],
    releaseDate: new Date("2018-04-27"),
    description:
      "The Avengers and their allies must be willing to sacrifice everything in an attempt to defeat the powerful Thanos before his blitz of devastation puts an end to the universe.",
    thumbnailImage:
      "https://static1.srcdn.com/wordpress/wp-content/uploads/2018/09/Avengers-Infinity-War-poster.jpg?q=50&fit=crop&w=1140&h=&dpr=1.5",
    trailer: [
      {
        url: "https://youtu.be/6ZfuNTqbHE8",
        thumbnail:
          "https://static1.srcdn.com/wordpress/wp-content/uploads/2018/09/Avengers-Infinity-War-poster.jpg?q=50&fit=crop&w=1140&h=&dpr=1.5",
      },
    ],
    cast: [
      { name: "Robert Downey Jr.", character: "Tony Stark / Iron Man" },
      { name: "Chris Evans", character: "Steve Rogers / Captain America" },
      { name: "Scarlett Johansson", character: "Natasha Romanoff / Black Widow" },
    ],
  },
  {
    title: "Inception",
    genres: ["Sci-Fi", "Thriller", "Action"],
    year: 2010,
    duration: "2h 28m",
    rating: 4.9,
    languages: ["English"],
    releaseDate: new Date("2010-07-16"),
    description:
      "A thief who steals corporate secrets through the use of dream-sharing technology is given the inverse task of planting an idea into the mind of a CEO.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/912AErFSBHL._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/YoHD9XEInc0",
        thumbnail:
          "https://m.media-amazon.com/images/I/912AErFSBHL._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Leonardo DiCaprio", character: "Dom Cobb" },
      { name: "Joseph Gordon-Levitt", character: "Arthur" },
      { name: "Elliot Page", character: "Ariadne" },
    ],
  },
  {
    title: "The Dark Knight",
    genres: ["Action", "Crime", "Drama"],
    year: 2008,
    duration: "2h 32m",
    rating: 5.0,
    languages: ["English", "Hindi"],
    releaseDate: new Date("2008-07-18"),
    description:
      "When the menace known as the Joker wreaks havoc and chaos on Gotham City, Batman must accept one of the greatest psychological and physical tests of his ability to fight injustice.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/81IfoBox2TL._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/EXeTwQWrcwY",
        thumbnail:
          "https://m.media-amazon.com/images/I/81IfoBox2TL._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Christian Bale", character: "Bruce Wayne / Batman" },
      { name: "Heath Ledger", character: "The Joker" },
      { name: "Aaron Eckhart", character: "Harvey Dent" },
    ],
  },
  {
    title: "Interstellar",
    genres: ["Adventure", "Drama", "Sci-Fi"],
    year: 2014,
    duration: "2h 49m",
    rating: 4.8,
    languages: ["English"],
    releaseDate: new Date("2014-11-07"),
    description:
      "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/91kFYg4fX3L._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/zSWdZVtXT7E",
        thumbnail:
          "https://m.media-amazon.com/images/I/91kFYg4fX3L._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Matthew McConaughey", character: "Cooper" },
      { name: "Anne Hathaway", character: "Brand" },
      { name: "Jessica Chastain", character: "Murph" },
    ],
  },
  {
    title: "Spider-Man: No Way Home",
    genres: ["Action", "Adventure", "Fantasy"],
    year: 2021,
    duration: "2h 28m",
    rating: 4.9,
    languages: ["English", "Hindi", "Tamil"],
    releaseDate: new Date("2021-12-17"),
    description:
      "With Spider-Man's identity now revealed, Peter asks Doctor Strange for help. When a spell goes wrong, dangerous foes from other worlds appear.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/81QchL2M9EL._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/JfVOs4VSpmA",
        thumbnail:
          "https://m.media-amazon.com/images/I/81QchL2M9EL._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Tom Holland", character: "Peter Parker / Spider-Man" },
      { name: "Zendaya", character: "MJ" },
      { name: "Benedict Cumberbatch", character: "Doctor Strange" },
    ],
  },
  {
    title: "Black Panther",
    genres: ["Action", "Adventure", "Sci-Fi"],
    year: 2018,
    duration: "2h 14m",
    rating: 4.7,
    languages: ["English"],
    releaseDate: new Date("2018-02-16"),
    description:
      "T'Challa, heir to the hidden but advanced kingdom of Wakanda, must step forward to lead his people into a new future and confront a challenger from his country's past.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/81E4R2Q9cGL._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/xjDjIWPwcPU",
        thumbnail:
          "https://m.media-amazon.com/images/I/81E4R2Q9cGL._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Chadwick Boseman", character: "T'Challa / Black Panther" },
      { name: "Michael B. Jordan", character: "Erik Killmonger" },
      { name: "Lupita Nyong'o", character: "Nakia" },
    ],
  },
  {
    title: "Doctor Strange in the Multiverse of Madness",
    genres: ["Action", "Adventure", "Fantasy"],
    year: 2022,
    duration: "2h 6m",
    rating: 4.5,
    languages: ["English", "Hindi"],
    releaseDate: new Date("2022-05-06"),
    description:
      "Doctor Strange teams up with a mysterious teenage girl who can travel across multiverses to battle threats including other-universe versions of himself.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/81r+LNw5KDL._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/aWzlQ2N6qqg",
        thumbnail:
          "https://m.media-amazon.com/images/I/81r+LNw5KDL._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Benedict Cumberbatch", character: "Dr. Stephen Strange" },
      { name: "Elizabeth Olsen", character: "Wanda Maximoff" },
      { name: "Xochitl Gomez", character: "America Chavez" },
    ],
  },
  {
    title: "Alita: Battle Angel",
    genres: ["Action", "Adventure", "Sci-Fi"],
    year: 2019,
    duration: "2h 2m",
    rating: 4.6,
    languages: ["English"],
    releaseDate: new Date("2019-02-14"),
    description:
      "A deactivated cyborg is revived, but cannot remember anything of her past life and goes on a quest to find out who she is.",
    thumbnailImage:
      "https://m.media-amazon.com/images/I/71k7V2k3fDL._AC_UF894,1000_QL80_.jpg",
    trailer: [
      {
        url: "https://youtu.be/w7pYhpJaJW8",
        thumbnail:
          "https://m.media-amazon.com/images/I/71k7V2k3fDL._AC_UF894,1000_QL80_.jpg",
      },
    ],
    cast: [
      { name: "Rosa Salazar", character: "Alita" },
      { name: "Christoph Waltz", character: "Dr. Dyson Ido" },
      { name: "Jennifer Connelly", character: "Chiren" },
    ],
  },
];

async function seedMovies() {
  const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!mongoUri) {
    console.error("Missing MONGODB_URI or MONGO_URI in server/.env");
    process.exit(1);
  }

  await connectDB();
  console.log("Connected to MongoDB (db: bookmyshow, collection: shows) for seeding...");

  let upserted = 0;
  for (const movie of SAMPLE_MOVIES) {
    await Movies.updateOne(
      { title: movie.title },
      { $set: movie },
      { upsert: true }
    );
    upserted += 1;
  }

  console.log(`Seeded ${upserted} movies successfully.`);
  await mongoose.disconnect();
}

seedMovies().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

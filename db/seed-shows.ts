import { db } from "./index";
import * as schema from "@shared/schema";

async function seedShows() {
  try {
    const existingShows = await db.select().from(schema.shows);
    if (existingShows.length > 0) {
      console.log(`Shows already seeded (${existingShows.length} found). Skipping...`);
      return;
    }

    console.log("Seeding TVii+ shows...");
    const shows = await db.insert(schema.shows).values([
      {
        title: "La Légende du Gaming",
        description: "L'histoire complète de Nintendo, de 1889 à aujourd'hui",
        type: "Documentary",
        duration: "1h 30m",
        imageUrl: "https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=800",
        isFeatured: true
      },
      {
        title: "Pro Gamer Life",
        description: "Dans les coulisses de la vie des joueurs professionnels",
        type: "Documentary",
        duration: "45m",
        imageUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?w=800",
        isFeatured: false
      },
      {
        title: "Pixel Pals",
        description: "Aventures animées pour enfants dans un monde de pixels",
        type: "Kids",
        duration: "22m",
        imageUrl: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800",
        isFeatured: false
      },
      {
        title: "Console Wars",
        description: "Les batailles épiques entre Sony, Sega et Nintendo",
        type: "Documentary",
        duration: "1h 45m",
        imageUrl: "https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=800",
        isFeatured: false
      },
      {
        title: "Game Masters",
        description: "Les créateurs légendaires qui ont façonné le jeu vidéo",
        type: "Documentary",
        duration: "55m",
        imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800",
        isFeatured: false
      },
      {
        title: "Wii Sports World Tour",
        description: "Tournois mondiaux de Wii Sports — tennis, bowling et golf",
        type: "Sports",
        duration: "1h 10m",
        imageUrl: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800",
        isFeatured: false
      },
      {
        title: "Zelda: Hyrule Stories",
        description: "Histoires épiques inspirées de l'univers de Zelda",
        type: "Animation",
        duration: "30m",
        imageUrl: "https://images.unsplash.com/photo-1531525645387-7f14be1bdbbd?w=800",
        isFeatured: false
      },
      {
        title: "Mario Kart Championship",
        description: "Le championnat mondial de Mario Kart en direct",
        type: "Sports",
        duration: "2h 00m",
        imageUrl: "https://images.unsplash.com/photo-1585504198199-20277593b94f?w=800",
        isFeatured: false
      }
    ]).returning();

    console.log(`✅ Seeded ${shows.length} shows successfully!`);
  } catch (error) {
    console.error("Error seeding shows:", error);
    process.exit(1);
  }
}

seedShows();

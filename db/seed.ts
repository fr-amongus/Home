import { db } from "./index";
import * as schema from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function seed() {
  try {
    console.log("Starting database seed...");

    // Check if we already have users to avoid duplicating data
    const existingUsers = await db.select().from(schema.users);
    if (existingUsers.length > 0) {
      console.log("Database already has data. Skipping seed...");
      return;
    }

    // Create users
    console.log("Creating users...");
    const users = await db.insert(schema.users).values([
      {
        username: "demo",
        email: "demo@riiverse.com",
        password: await hashPassword("demo123"),
        language: "fr",
        warningCount: 0,
        isBanned: false,
      },
      {
        username: "Mario_Fan",
        email: "mario.fan@riiverse.com",
        password: await hashPassword("mario123"),
        language: "fr",
        warningCount: 0,
        isBanned: false,
      },
      {
        username: "Luigi123",
        email: "luigi123@riiverse.com",
        password: await hashPassword("luigi123"),
        language: "fr",
        warningCount: 1,
        isBanned: false,
      },
      {
        username: "PeachPrincess",
        email: "peach.princess@riiverse.com",
        password: await hashPassword("peach123"),
        language: "fr",
        warningCount: 0,
        isBanned: false,
      },
      {
        username: "Toad83",
        email: "toad83@riiverse.com",
        password: await hashPassword("toad123"),
        language: "fr",
        warningCount: 0,
        isBanned: false,
      },
      {
        username: "Yoshi_lover",
        email: "yoshi.lover@riiverse.com",
        password: await hashPassword("yoshi123"),
        language: "fr",
        warningCount: 0,
        isBanned: false,
      },
      {
        username: "Bowser_King",
        email: "bowser.king@riiverse.com",
        password: await hashPassword("bowser123"),
        language: "fr",
        warningCount: 1,
        isBanned: false,
      },
      {
        username: "GanondorfDark",
        email: "ganondorf.dark@riiverse.com",
        password: await hashPassword("ganondorf123"),
        language: "fr",
        warningCount: 20,
        isBanned: true,
      }
    ]).returning({
      id: schema.users.id,
      username: schema.users.username
    });

    console.log(`Created ${users.length} users`);

    // Create communities
    console.log("Creating communities...");
    const communities = await db.insert(schema.communities).values([
      {
        name: "Super Mario Bros. Wonder",
        description: "Share your adventures in the Flower Kingdom!",
        imageUrl: "https://cdn.pixabay.com/photo/2020/10/05/07/42/nintendo-5628918_1280.jpg"
      },
      {
        name: "Nintendo News",
        description: "The latest news and announcements from Nintendo",
        imageUrl: "https://cdn.pixabay.com/photo/2019/11/10/12/11/gaming-4616224_1280.jpg"
      },
      {
        name: "Super Mario Odyssey",
        description: "Share your moon discoveries and gameplay moments",
        imageUrl: "https://cdn.pixabay.com/photo/2021/01/19/23/48/mario-5933719_1280.jpg"
      },
      {
        name: "Zelda: Breath of the Wild",
        description: "Tips, screenshots, and discussion about Hyrule",
        imageUrl: "https://cdn.pixabay.com/photo/2022/02/07/02/24/link-7057125_1280.jpg"
      }
    ]).returning();

    console.log(`Created ${communities.length} communities`);

    // Create posts
    console.log("Creating posts...");
    const posts = await db.insert(schema.posts).values([
      {
        userId: users.find(u => u.username === "Mario_Fan")!.id,
        content: "Just finished World 3! The flower kingdom is amazing, and the elephant power-up is my new favorite!",
        imageUrl: "https://cdn.pixabay.com/photo/2023/06/02/15/36/gaming-8035907_1280.jpg",
        community: "Super Mario Bros. Wonder",
        likes: 24,
        shares: 3
      },
      {
        userId: users.find(u => u.username === "PeachPrincess")!.id,
        content: "Has anyone seen the announcement for the new Zelda game? I can't wait for it!",
        community: "Nintendo News",
        likes: 42,
        shares: 7
      },
      {
        userId: users.find(u => u.username === "Toad83")!.id,
        content: "Look at this moon I found! It was hidden behind the waterfall.",
        imageUrl: "https://cdn.pixabay.com/photo/2022/04/12/05/43/video-game-7127261_1280.jpg",
        community: "Super Mario Odyssey",
        likes: 18,
        shares: 2
      }
    ]).returning();

    console.log(`Created ${posts.length} posts`);

    // Create comments
    console.log("Creating comments...");
    const comments = await db.insert(schema.comments).values([
      {
        postId: posts[0].id,
        userId: users.find(u => u.username === "Luigi123")!.id,
        content: "That elephant power-up is awesome! Have you tried using it to break the blocks in the secret area?"
      },
      {
        postId: posts[1].id,
        userId: users.find(u => u.username === "Yoshi_lover")!.id,
        content: "I'm so excited for the new Zelda game! The trailer looks amazing!"
      }
    ]).returning();

    console.log(`Created ${comments.length} comments`);

    // Create warnings
    console.log("Creating warnings...");
    const warnings = await db.insert(schema.warnings).values([
      {
        userId: users.find(u => u.username === "Bowser_King")!.id,
        postId: posts[0].id,
        reason: "A comment was removed for inappropriate language.",
        warningNumber: 1
      },
      {
        userId: users.find(u => u.username === "Luigi123")!.id,
        postId: posts[1].id,
        reason: "Inappropriate language detected in comment. Warning 1/20.",
        warningNumber: 1
      },
      {
        userId: users.find(u => u.username === "GanondorfDark")!.id,
        postId: posts[1].id,
        reason: "This user has been banned after receiving 20 warnings for repeatedly violating community guidelines.",
        warningNumber: 20
      }
    ]).returning();

    console.log(`Created ${warnings.length} warnings`);

    // Create activities
    console.log("Creating activities...");
    const activities = await db.insert(schema.activities).values([
      {
        userId: users.find(u => u.username === "Toad83")!.id,
        type: "post",
        content: "Look at this moon I found! It was hidden behind the waterfall.",
        targetName: "Super Mario Odyssey",
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        userId: users.find(u => u.username === "Yoshi_lover")!.id,
        type: "watch",
        content: "",
        targetName: "Zelda: Breath of the Wild Documentary",
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000) // 3 hours ago
      },
      {
        userId: users.find(u => u.username === "Luigi123")!.id,
        type: "warning",
        content: "Inappropriate language detected in comment. Warning 1/20.",
        targetName: "ModBot",
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000) // 5 hours ago
      }
    ]).returning();

    console.log(`Created ${activities.length} activities`);

    // Create TVii+ shows
    console.log("Creating TVii+ shows...");
    const shows = await db.insert(schema.shows).values([
      {
        title: "The Legend of Gaming",
        description: "New Episode: The History of Nintendo",
        type: "Documentary",
        duration: "1h 30m",
        imageUrl: "https://cdn.pixabay.com/photo/2018/12/10/11/26/christmas-3866949_1280.jpg",
        isFeatured: true
      },
      {
        title: "Pro Gamer Life",
        description: "Follow the lives of professional gamers",
        type: "Documentary",
        duration: "45m",
        imageUrl: "https://cdn.pixabay.com/photo/2017/08/18/10/51/laptop-2655582_1280.jpg",
        isFeatured: false
      },
      {
        title: "Anime Heroes",
        description: "Anime-inspired adventures of iconic game characters",
        type: "Animation",
        duration: "24m",
        imageUrl: "https://cdn.pixabay.com/photo/2016/11/21/15/08/computer-1845880_1280.jpg",
        isFeatured: false
      },
      {
        title: "Console Wars",
        description: "The historic battles between gaming companies",
        type: "Documentary",
        duration: "1h 30m",
        imageUrl: "https://cdn.pixabay.com/photo/2017/05/15/15/19/nintendo-switch-2315199_1280.jpg",
        isFeatured: false
      },
      {
        title: "Pixel Pals",
        description: "Animated show for kids about friendship in a game world",
        type: "Kids",
        duration: "22m",
        imageUrl: "https://cdn.pixabay.com/photo/2020/07/28/13/22/legend-of-zelda-5444964_1280.jpg",
        isFeatured: false
      }
    ]).returning();

    console.log(`Created ${shows.length} shows`);

    // Create watch progress for a user
    console.log("Creating watch progress...");
    await db.insert(schema.watchProgress).values([
      {
        userId: users.find(u => u.username === "Mario_Fan")!.id,
        showId: shows.find(s => s.title === "The Art of Gaming")?.id || shows[0].id,
        episode: "Episode 3: Game Design Evolution",
        progress: 35,
        remainingTime: "48:23"
      }
    ]);

    console.log("Database seeding completed successfully!");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}

seed();

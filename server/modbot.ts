import { IStorage } from "./storage";

export class ModBot {
  private storage: IStorage;
  private forbiddenWords: string[];

  constructor(storage: IStorage) {
    this.storage = storage;
    this.forbiddenWords = [
      "porn", "porno", "xxx", "nsfw",
      "harassment", "harcelement", "harcèlement",
      "spam", "flood", "spammer"
    ];
  }

  async checkContent(content: string): Promise<{ approved: boolean; reason?: string }> {
    if (!content) return { approved: true };

    const normalizedContent = content.toLowerCase();

    for (const word of this.forbiddenWords) {
      if (normalizedContent.includes(word)) {
        return { 
          approved: false, 
          reason: `Contenu inapproprié détecté ("${word}"). Veuillez réviser votre message.` 
        };
      }
    }

    return { approved: true };
  }

  async issueWarning(userId: number, content: string, type: 'post' | 'comment' | 'spam', postId: number | null = null): Promise<void> {
    const user = await this.storage.getUser(userId);
    if (!user) throw new Error("Utilisateur non trouvé");

    const updatedWarningCount = user.warningCount + 1;

    let banDuration = "";
    if (updatedWarningCount === 5) {
      banDuration = "1 jour";
    } else if (updatedWarningCount === 7) {
      banDuration = "1 semaine";
    } else if (updatedWarningCount === 8) {
      banDuration = "1 mois";
    } else if (updatedWarningCount >= 9) {
      banDuration = "définitif";
    }

    await this.storage.createWarning({
      userId,
      postId: postId || undefined,
      reason: `Avertissement pour ${type}: "${content.substring(0, 30)}${content.length > 30 ? '...' : ''}"`,
      warningNumber: updatedWarningCount,
    });

    await this.storage.updateUserWarningCount(userId, updatedWarningCount);

    if (banDuration) {
      await this.storage.banUser(userId, banDuration);
      await this.storage.createActivity({
        userId,
        type: "warning",
        content: `Cet utilisateur a été banni (${banDuration}) après ${updatedWarningCount} avertissements.`,
        targetName: "ModBot",
      });
    } else {
      await this.storage.createActivity({
        userId,
        type: "warning",
        content: `Avertissement ${updatedWarningCount}/5. Attention, vous risquez un bannissement.`,
        targetName: "ModBot",
      });
    }
  }

  async checkSpam(userId: number): Promise<boolean> {
    const recentMessages = await this.storage.getUserRecentMessages(userId, 20);
    if (recentMessages.length >= 20) {
      const timeSpan = recentMessages[0].createdAt.getTime() - recentMessages[19].createdAt.getTime();
      if (timeSpan < 300000) { // 5 minutes
        return true;
      }
    }
    return false;
  }
}
import { IStorage } from "./storage";

export class ModBot {
  private storage: IStorage;
  private forbiddenWords: string[];

  constructor(storage: IStorage) {
    this.storage = storage;
    // List of words to check for inappropriate content
    this.forbiddenWords = [
      "badword", "inappropriate", "offensive", "insult",
      "swear", "profanity", "curse", "explicit", "rude"
    ];
  }

  /**
   * Check content for inappropriate language
   */
  async checkContent(content: string): Promise<{ approved: boolean; reason?: string }> {
    if (!content) {
      return { approved: true };
    }
    
    const normalizedContent = content.toLowerCase();
    
    // Check for forbidden words
    for (const word of this.forbiddenWords) {
      if (normalizedContent.includes(word)) {
        return { 
          approved: false, 
          reason: `Your content contains inappropriate language ("${word}"). Please revise your content.` 
        };
      }
    }
    
    // Content is clean
    return { approved: true };
  }

  /**
   * Issue a warning to a user
   */
  async issueWarning(
    userId: number, 
    content: string, 
    type: 'post' | 'comment',
    postId: number | null,
    commentId?: number
  ): Promise<void> {
    try {
      // Get current user
      const user = await this.storage.getUser(userId);
      
      if (!user) {
        throw new Error("User not found");
      }
      
      // Update user warning count
      const updatedWarningCount = user.warningCount + 1;
      
      // Create warning record
      const warning = await this.storage.createWarning({
        userId,
        postId: postId || undefined,
        commentId: commentId,
        reason: `Inappropriate content detected: "${content.substring(0, 30)}${content.length > 30 ? '...' : ''}"`,
        warningNumber: updatedWarningCount,
      });
      
      // Update user's warning count
      await this.storage.updateUserWarningCount(userId, updatedWarningCount);
      
      // If user has reached 20 warnings, ban them
      if (updatedWarningCount >= 20) {
        await this.storage.banUser(userId);
        
        // Create activity for the ban
        await this.storage.createActivity({
          userId,
          type: "warning",
          content: "This user has been banned after receiving 20 warnings for repeatedly violating community guidelines.",
          targetName: "ModBot",
        });
      } else {
        // Create activity for warning
        await this.storage.createActivity({
          userId,
          type: "warning",
          content: `Inappropriate ${type} content detected. Warning ${updatedWarningCount}/20.`,
          targetName: "ModBot",
        });
      }
    } catch (error) {
      console.error("Error issuing warning:", error);
      throw error;
    }
  }
}

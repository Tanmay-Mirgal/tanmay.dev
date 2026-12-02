import { mutation } from "./_generated/server";
import { ConvexError, v } from "convex/values";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOLDOWN_MS = 60_000;

/**
 * Public contact-form endpoint. Anyone can call it, so it validates everything
 * server-side, ignores honeypot hits, and allows one message per address per minute.
 * Errors are ConvexError so their text reaches the browser in production.
 */
export const sendMessage = mutation({
  args: {
    email: v.string(),
    subject: v.optional(v.string()),
    message: v.string(),
    // Hidden field real people never fill in; bots do
    website: v.optional(v.string()),
  },
  returns: v.null(),
  handler: async (ctx, args) => {
    if (args.website) return null;

    const email = args.email.trim().toLowerCase();
    const subject = args.subject?.trim();
    const message = args.message.trim();

    if (email.length > 254 || !EMAIL_RE.test(email)) {
      throw new ConvexError("Enter a valid email address.");
    }
    if (subject !== undefined && subject.length > 150) {
      throw new ConvexError("Subject is too long (150 characters max).");
    }
    if (message.length < 10) {
      throw new ConvexError("Write at least a sentence so I know what you have in mind.");
    }
    if (message.length > 4000) {
      throw new ConvexError("Message is too long (4000 characters max).");
    }

    const last = await ctx.db
      .query("messages")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .first();
    if (last && Date.now() - last._creationTime < COOLDOWN_MS) {
      throw new ConvexError("You just sent a message. Please wait a minute before sending another.");
    }

    await ctx.db.insert("messages", {
      email,
      message,
      ...(subject ? { subject } : {}),
    });
    return null;
  },
});

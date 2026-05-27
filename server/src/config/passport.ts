import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import { prisma } from "../lib/prisma.js";

function generateUsername(displayName: string, email: string): string {
  const base =
    displayName
      .toLowerCase()
      .replace(/\s+/g, "_")
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 18) ||
    email
      .split("@")[0]
      .replace(/[^a-z0-9_-]/g, "")
      .slice(0, 18);
  return base || "usuario";
}

passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      callbackURL: process.env.GOOGLE_CALLBACK_URL!,
    },
    async (_accessToken, _refreshToken, profile, done) => {
      try {
        const email = profile.emails?.[0]?.value;
        if (!email) return done(new Error("Google no proporciono email"), undefined);

        let user = await prisma.user.findFirst({
          where: { OR: [{ googleId: profile.id }, { email }] },
        });

        if (!user) {
          let username = generateUsername(profile.displayName, email);
          let suffix = 0;
          while (await prisma.user.findUnique({ where: { username } })) {
            suffix++;
            username = `${username.slice(0, 17)}${suffix}`;
          }
          user = await prisma.user.create({
            data: {
              email,
              username,
              googleId: profile.id,
              score: {
                create: { totalPoints: 0, matchesPredicted: 0, correctResults: 0 },
              },
            },
          });
        } else if (!user.googleId) {
          user = await prisma.user.update({
            where: { id: user.id },
            data: { googleId: profile.id },
          });
        }

        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() },
        });

        return done(null, user);
      } catch (error) {
        return done(error as Error, undefined);
      }
    }
  )
);

export default passport;

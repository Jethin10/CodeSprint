import { database } from "../lib/database.js";
import { SqliteFeedbackRepository } from "../modules/feedback/sqlite-feedback-repository.js";

const repository = new SqliteFeedbackRepository(database);

const demoTargets = [
  {
    slug: "opening-keynote",
    title: "Opening Keynote",
    description: "Main event kickoff session",
    category: "Events",
    team: "Product Team",
    maxRating: 5,
    longDescription: "The opening keynote sets the tone for the event and gives attendees their first impression of the overall experience.",
    highlights: ["Speaker clarity", "Energy", "Relevance"],
    isActive: true,
  },
  {
    slug: "product-demo",
    title: "Product Demo",
    description: "Live feature demonstration",
    category: "Product",
    team: "Engineering",
    maxRating: 5,
    longDescription: "This target measures how clearly the product demo communicates value, usability, and feature depth to the audience.",
    highlights: ["Feature depth", "Clarity", "Audience excitement"],
    isActive: true,
  },
  {
    slug: "closing-session",
    title: "Closing Session",
    description: "Wrap-up and final feedback",
    category: "Events",
    team: "Operations",
    maxRating: 5,
    longDescription: "The closing session captures attendee sentiment after the full experience and helps evaluate overall satisfaction.",
    highlights: ["Summary quality", "Pacing", "Final impression"],
    isActive: true,
  },
];

const run = async () => {
  for (const target of demoTargets) {
    const existing = await repository.getTargetSummary(target.slug);
    if (!existing) {
      await repository.createTarget(target);
      console.log(`Created target: ${target.slug}`);
    } else {
      database
        .prepare(
          `UPDATE feedback_targets
           SET title = ?,
               description = ?,
               category = ?,
               team = ?,
               max_rating = ?,
               long_description = ?,
               highlights_json = ?,
               updated_at = CURRENT_TIMESTAMP
           WHERE slug = ?`,
        )
        .run(
          target.title,
          target.description,
          target.category,
          target.team,
          target.maxRating,
          target.longDescription,
          JSON.stringify(target.highlights),
          target.slug,
        );
      console.log(`Updated target: ${target.slug}`);
    }
  }
};

run().catch((error) => {
  console.error(error);
  process.exit(1);
});

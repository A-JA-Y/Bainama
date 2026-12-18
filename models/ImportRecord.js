import mongoose from "mongoose";

/**
 * The import ledger: one record per listing brought in from a bundle in data/import/.
 * It is what makes the import safe to run again: a listing that was imported once is never
 * created a second time, even after the team edits it, changes its reference code or deletes it.
 * It also remembers which revision of the bundle the listing was last brought up to date with.
 */
const ImportRecordSchema = new mongoose.Schema(
  {
    _id: { type: String }, // "<bundle>/<ref>", e.g. "commercial/W-008"
    bundle: { type: String, required: true, index: true },
    ref: { type: String, required: true },
    listingId: { type: Number, required: true }, // the listing it became
    revision: { type: Number }, // the bundle's revision this listing is up to date with; none means 1
    syncedAt: { type: Date }, // the listing's own updatedAt as the import left it; a later one means the team edited it
    adopted: { type: Boolean }, // the listing was already there (added by hand): a newer revision only fills its gaps
  },
  { timestamps: true },
);

export const ImportRecordModel = mongoose.models.ImportRecord || mongoose.model("ImportRecord", ImportRecordSchema);

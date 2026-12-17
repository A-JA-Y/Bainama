import mongoose from "mongoose";

/**
 * The import ledger: one record per listing brought in from a bundle in data/import/.
 * It is what makes the import safe to run again: a listing that was imported once is never
 * created a second time, even after the team edits it, changes its reference code or deletes it.
 */
const ImportRecordSchema = new mongoose.Schema(
  {
    _id: { type: String }, // "<bundle>/<ref>", e.g. "commercial/W-008"
    bundle: { type: String, required: true, index: true },
    ref: { type: String, required: true },
    listingId: { type: Number, required: true }, // the listing it became
  },
  { timestamps: true },
);

export const ImportRecordModel = mongoose.models.ImportRecord || mongoose.model("ImportRecord", ImportRecordSchema);

import mongoose, { Schema, model, models } from "mongoose";

export interface ISnippet {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  code: string;
  language: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const SnippetSchema = new Schema<ISnippet>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: "" },
    code: { type: String, required: true },
    language: { type: String, default: "plaintext", trim: true },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default models.Snippet || model<ISnippet>("Snippet", SnippetSchema);

import { z } from "zod";

export const b2bPartnershipTypes = [
  "vet-clinic",
  "shelter",
  "retail",
  "corporate",
  "breeder",
  "manufacturer",
  "other",
] as const;

export const b2bInquirySchema = z
  .object({
    companyName: z.string().min(2, "Enter company name").max(160),
    contactName: z.string().min(2, "Enter contact name").max(120),
    email: z.string().email("Invalid email address").max(254),
    phone: z
      .string()
      .min(9, "Enter a valid phone number")
      .max(30)
      .regex(/^[\d\s+()-]+$/, "Invalid phone format"),
    partnershipType: z.enum(b2bPartnershipTypes),
    /** Free-text partnership kind · required when partnershipType is "other". */
    customType: z.string().max(120).optional(),
    message: z.string().min(20, "Tell us more about your partnership goals").max(4000),
    website: z.string().max(0).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.partnershipType === "other" && !value.customType?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["customType"],
        message: "Describe the partnership you have in mind",
      });
    }
  });

export type B2BInquiryInput = z.infer<typeof b2bInquirySchema>;

export interface StoredB2BInquiry extends B2BInquiryInput {
  id: string;
  createdAt: string;
}

export const PARTNERSHIP_TYPE_LABELS: Record<
  (typeof b2bPartnershipTypes)[number],
  string
> = {
  "vet-clinic": "Veterinary clinic / hospital",
  shelter: "Shelter or rescue organization",
  retail: "Pet retail or e-commerce",
  corporate: "Corporate employee benefits",
  breeder: "Breeder or kennel",
  manufacturer: "Manufacturer / supplier",
  other: "Other partnership",
};

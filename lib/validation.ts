import { z } from "zod";

const prescriptionUrlSchema = z
  .string()
  .max(2_800_000, "Prescription image is too large (max ~2 MB).")
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      /^data:image\/(png|jpeg|jpg|webp);base64,/.test(val),
    "Prescription must be a valid image upload (PNG, JPG, WebP)."
  )
  .optional()
  .nullable();

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Full name must be at least 2 characters.").max(100),
    email: z.string().trim().toLowerCase().email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters.").max(100),
    phone: z.string().trim().min(7, "Enter a valid phone number.").max(30),
    role: z.enum(["PATIENT", "PHARMACIST"]),
    address: z.string().trim().max(240).optional().default(""),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    pharmacyName: z.string().trim().max(140).optional(),
    licenseId: z.string().trim().max(80).optional(),
    pharmacyAddress: z.string().trim().max(240).optional(),
    operatingHours: z.string().trim().max(120).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === "PHARMACIST") {
      if (!data.pharmacyName || data.pharmacyName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pharmacyName"],
          message: "Pharmacy name is required.",
        });
      }
      if (!data.licenseId || data.licenseId.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["licenseId"],
          message: "State pharmacy license ID is required.",
        });
      }
      if (!data.pharmacyAddress || data.pharmacyAddress.length < 4) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["pharmacyAddress"],
          message: "Pharmacy street address is required.",
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

export const createRequestSchema = z.object({
  drugName: z.string().trim().min(2, "Enter a medication name.").max(140),
  dosage: z.string().trim().min(1, "Enter dosage or strength.").max(80),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1.").max(999),
  searchRadiusKm: z.coerce.number().int().min(1).max(50).default(5),
  prescriptionUrl: prescriptionUrlSchema,
});

export const createQuoteSchema = z
  .object({
    status: z.enum(["AVAILABLE", "OUT_OF_STOCK"]),
    price: z.coerce.number().min(0).max(99999999).optional(),
    holdDurationMins: z.coerce.number().int().min(15).max(1440).optional(),
    notes: z.string().trim().max(300).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "AVAILABLE") {
      if (data.price === undefined || Number.isNaN(data.price) || data.price <= 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["price"],
          message: "Enter a valid total price greater than ₦0.",
        });
      }
      if (!data.holdDurationMins) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["holdDurationMins"],
          message: "Select a hold duration.",
        });
      }
    }
  });

export const createReservationSchema = z.object({
  requestId: z.string().min(1),
  quoteId: z.string().min(1),
});

export const completeReservationSchema = z.object({
  pickupCode: z
    .string()
    .transform((v) => v.replace(/\s+/g, "").toUpperCase())
    .refine((v) => /^[0-9A-Z]{6}$/.test(v), "Enter a valid 6-digit pickup code."),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(30),
  address: z.string().trim().max(240),
  latitude: z.number().min(-90).max(90).optional().nullable(),
  longitude: z.number().min(-180).max(180).optional().nullable(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password."),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(100, "New password is too long."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "New passwords do not match.",
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    path: ["newPassword"],
    message: "New password must be different from your current password.",
  });

export const updatePharmacyProfileSchema = z.object({
  pharmacyName: z.string().trim().min(2).max(140).optional(),
  address: z.string().trim().min(4).max(240).optional(),
  operatingHours: z.string().trim().min(3).max(120),
});

export const pushSubscriptionSchema = z.object({
  endpoint: z.string().url(),
  expirationTime: z.number().nullable().optional(),
  keys: z.object({
    p256dh: z.string().min(1),
    auth: z.string().min(1),
  }),
});

import { z } from 'zod';

// ─── Schemas ─────────────────────────────────

export const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email format'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
  role: z.enum(['patient', 'family'], { message: 'Role must be patient or family' }),
  condition: z.string().optional().nullable(),
});

export const loginSchema = z.object({
  email: z.string().min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export const verifyEmailSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d{6}$/, 'OTP must contain only digits'),
});

export const resendOtpSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  purpose: z.enum(['verification', 'reset'], { message: 'Purpose must be verification or reset' }),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email format'),
});

export const resetPasswordSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits').regex(/^\d{6}$/, 'OTP must contain only digits'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number')
    .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character'),
});

export const triageSchema = z.object({
  symptoms: z
    .string()
    .min(5, 'Please provide a more detailed description (at least 5 characters)')
    .max(2000, 'Description too long (max 2000 characters)'),
  followUpAnswers: z
    .array(
      z.object({
        id: z.string(),
        answer: z.string(),
      })
    )
    .optional(),
});

export const profileSchema = z.object({
  age: z.number().int().min(1).max(150).optional().nullable(),
  gender: z.enum(['male', 'female', 'other']).optional().nullable(),
  height: z.number().min(30).max(300).optional().nullable(), // cm
  weight: z.number().min(1).max(500).optional().nullable(), // kg
  existingDiseases: z.array(z.string()).optional(),
  allergies: z.array(z.string()).optional(),
  currentMedications: z.array(z.string()).optional(),
});

// ─── Validation Middleware Factory ───────────

/**
 * Creates an Express middleware that validates req.body against a Zod schema.
 * Usage: router.post('/register', validate(registerSchema), register);
 */
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return res.status(400).json({
        error: 'Validation failed',
        details: errors,
      });
    }
    // Replace req.body with parsed (and coerced) data
    req.body = result.data;
    next();
  };
}

const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128)
});

const loginSchema = z.object({
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(1)
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1)
});

const urlStringSchema = z
  .string()
  .trim()
  .url()
  .refine((val) => {
    try {
      const u = new URL(val);
      return (
        (u.protocol === 'http:' || u.protocol === 'https:') &&
        !u.username &&
        !u.password &&
        (u.port === '' || u.port === '80' || u.port === '443')
      );
    } catch {
      return false;
    }
  }, 'URL must use http or https on standard ports 80/443 without credentials');

const createScanSchema = z.object({
  url: urlStringSchema,
  authorized: z.literal(true, {
    errorMap: () => ({ message: 'You must confirm authorization to scan this site' })
  }),
  endpoints: z.array(z.string().trim().min(1).max(120)).max(5).optional(),
  applicability: z
    .object({
      coop: z.boolean().optional(),
      corp: z.boolean().optional()
    })
    .optional(),
  hasLoginForm: z.boolean().optional(),
  category: z
    .enum(['education', 'ecommerce', 'government', 'healthcare', 'corporate'])
    .optional()
});

const createLabelSchema = z.object({
  scanId: z.string().min(1),
  riskClass: z.enum(['low', 'moderate', 'high', 'critical']),
  confidence: z.number().int().min(1).max(5).default(4),
  notes: z.string().max(1000).optional().default(''),
  adjudicated: z.boolean().optional().default(false)
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema,
  urlStringSchema,
  createScanSchema,
  createLabelSchema
};

import { createUploadthing, type FileRouter } from 'uploadthing/next';
import { UploadThingError } from 'uploadthing/server';
import { getApiUrl } from '@/lib/apiConfig';

const f = createUploadthing();

export const ourFileRouter = {
  productImages: f({
    image: {
      maxFileSize: '8MB',
      maxFileCount: 10,
    },
  })
    .middleware(async ({ req }) => {
      const token =
        req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
        req.cookies.get('abo_admin_token')?.value;
      const sessionError = {
        code: 'FORBIDDEN',
        message: 'Sign in as an admin to upload product images.',
      } as const;
      if (!token) throw new UploadThingError(sessionError);

      const session = await fetch(getApiUrl('auth/session'), {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(10000),
      }).catch(() => null);

      if (session?.status === 401 || session?.status === 403) {
        throw new UploadThingError(sessionError);
      }
      if (session?.status !== 204) {
        throw new UploadThingError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Unable to verify your admin session. Try uploading again shortly.',
        });
      }
      return {};
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),
  orderAttachment: f({
    image: { maxFileSize: '8MB', maxFileCount: 1 },
  })
    .middleware(async () => {
      // Legacy public payment-proof uploads must never be used for new orders.
      throw new UploadThingError('Use the private checkout proof uploader');
    })
    .onUploadComplete(async ({ file }) => {
      // This will be used in the checkout flow for payment proof
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;

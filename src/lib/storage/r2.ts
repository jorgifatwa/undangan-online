import "server-only";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { r2Bases } from "./r2-public";
import type { StorageDriver, StoredObject } from "./types";

/**
 * Driver "r2" (PRODUCTION): Cloudflare R2 lewat API S3. Browser mengunggah
 * file mentah langsung ke R2 dengan presigned PUT (tidak melewati server →
 * aman dari batas ukuran body serverless). Ukuran file dicek ulang saat
 * finalize (HEAD), karena presigned PUT tidak bisa membatasi ukuran.
 */
function config() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_PUBLIC_URL } =
    process.env;
  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !R2_PUBLIC_URL)
    throw new Error("Konfigurasi R2 belum lengkap (lihat .env.example)");
  return {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET,
    R2_PUBLIC_URL: R2_PUBLIC_URL.replace(/\/$/, ""),
  };
}

let client: S3Client | null = null;
function s3() {
  const c = config();
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${c.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: c.R2_ACCESS_KEY_ID, secretAccessKey: c.R2_SECRET_ACCESS_KEY },
  });
  return { client, bucket: c.R2_BUCKET, publicBase: r2Bases().publicBase };
}

export const r2Driver: StorageDriver = {
  name: "r2",
  async createUploadTarget(key, contentType) {
    const { client, bucket } = s3();
    const url = await getSignedUrl(
      client,
      new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType }),
      {
        expiresIn: 15 * 60,
      },
    );
    return { url, method: "PUT", headers: { "Content-Type": contentType } };
  },
  async put(key, body, contentType) {
    const { client, bucket } = s3();
    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: body,
        ContentType: contentType,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );
  },
  async get(key) {
    const { client, bucket } = s3();
    try {
      const res = await client.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
      return Buffer.from(await res.Body!.transformToByteArray());
    } catch {
      return null;
    }
  },
  async size(key) {
    const { client, bucket } = s3();
    try {
      return (
        (await client.send(new HeadObjectCommand({ Bucket: bucket, Key: key }))).ContentLength ??
        null
      );
    } catch {
      return null;
    }
  },
  async delete(key) {
    const { client, bucket } = s3();
    await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
  },
  publicUrl(key) {
    return `${s3().publicBase}/${key}`;
  },
  keyFromUrl(url) {
    // kenali alamat lewat situs (/r2/…) maupun alamat asli bucket (data lama)
    const { origin, publicBase } = r2Bases();
    for (const b of new Set([publicBase, origin]))
      if (b && url.startsWith(`${b}/`)) return url.slice(b.length + 1);
    return null;
  },
  async list(prefix) {
    const { client, bucket } = s3();
    const out: StoredObject[] = [];
    let token: string | undefined;
    do {
      const res = await client.send(
        new ListObjectsV2Command({ Bucket: bucket, Prefix: prefix, ContinuationToken: token }),
      );
      for (const o of res.Contents ?? [])
        if (o.Key)
          out.push({ key: o.Key, size: o.Size ?? 0, lastModified: o.LastModified ?? new Date(0) });
      token = res.IsTruncated ? res.NextContinuationToken : undefined;
    } while (token);
    return out;
  },
};

/**
 * Baca objek untuk dilayani ulang lewat situs sendiri (route /r2/…): aliran
 * data + metadata, mendukung Range (musik bisa digeser). null = tidak ada.
 */
export async function r2Stream(key: string, range?: string | null) {
  const { client, bucket } = s3();
  try {
    const res = await client.send(
      new GetObjectCommand({ Bucket: bucket, Key: key, ...(range ? { Range: range } : {}) }),
    );
    return {
      body: res.Body!.transformToWebStream(),
      contentType: res.ContentType ?? "application/octet-stream",
      contentLength: res.ContentLength,
      contentRange: res.ContentRange,
      etag: res.ETag,
      lastModified: res.LastModified,
    };
  } catch (e) {
    const status = (e as { $metadata?: { httpStatusCode?: number } }).$metadata?.httpStatusCode;
    if (status === 404 || status === 416) return { missing: true as const, status };
    throw e;
  }
}

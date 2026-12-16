# SnapCut AI — n8n Automated Background Removal Workflow Guide

This guide explains the production-ready n8n workflow in [image-processing-workflow.json](file:///c:/Users/Om/Downloads/snap%20cut/docs/n8n/image-processing-workflow.json):

```text
Webhook - Receive Upload
  → Validate Uploaded Image
  → Is Image Valid?
      ├── (False) → Respond - Validation Error (400 / 413 / 415)
      └── (True)  → Clipdrop - Remove Background (onError → Respond - Processing Error)
                      → Cloudinary - Upload Transparent PNG (onError → Respond - Processing Error)
                          → Respond - Success (200 JSON)
```

---

## 1. Binary Property Names Across the Pipeline

Understanding how binary data flows through `$binary` prevents silent upload failures:

1. **`Webhook - Receive Upload`** (`n8n-nodes-base.webhook` v2.1)
   - Receives `multipart/form-data` from the SnapCut AI frontend (`formData.append('image', file, file.name)`).
   - Leaving `options.binaryPropertyName` unset preserves the incoming form field name (`image`, `file`, `data`, etc.) inside `$binary`.
   - `options.allowedOrigins` is set to `*` (restrict to your production domain, e.g. `https://snapcut.ai`, before going live).
2. **`Validate Uploaded Image`** (`n8n-nodes-base.set` v3.4)
   - Has `includeOtherFields: true`, which keeps both incoming `$json` fields and `$binary` intact in n8n v3.4+.
   - Dynamically discovers the uploaded binary key via `Object.keys($binary || {})[0]` and writes `$json.validation` (`valid`, `statusCode`, `error`, `message`, `binaryKey`, `fileName`, `mimeType`, `fileSizeBytes`).
   - Enforces:
     - Image presence (`400 missing_image`)
     - Format/MIME check (`image/png`, `image/jpeg`, `image/jpg`, `image/webp` — matching Clipdrop's supported formats; `415 unsupported_media_type`)
     - Non-empty payload (`400 empty_file`) and size limit (`<= 10 MB`, safely below Clipdrop's `30 MB` / `25 MP` ceiling; `413 file_too_large`)
   - *Older n8n note (<1.40):* If your self-hosted n8n strips `$binary` inside Edit Fields (`Set`), insert a `Merge` node (`Combine -> Combine By Position`) taking the Webhook item and the Set output so `$binary` stays attached.
3. **`Clipdrop - Remove Background`** (`n8n-nodes-base.httpRequest` v4.2)
   - **Input Binary Property:** `={{ $('Validate Uploaded Image').item.json.validation.binaryKey }}` mapped to multipart form field **`image_file`** (required by Clipdrop v1).
   - **Response Format:** Explicitly set to **`File`** (`responseFormat: "file"`) with **`outputPropertyName: "processed_image"`** because Clipdrop returns raw binary PNG bytes on `200 OK`, not JSON.
4. **`Cloudinary - Upload Transparent PNG`** (`n8n-nodes-base.httpRequest` v4.2)
   - **Input Binary Property:** Reads **`processed_image`** (produced by the Clipdrop node) and maps it to Cloudinary's multipart form field **`file`**.
   - **Response Format:** `json` (`secure_url`, `public_id`, `format`, `bytes`, etc.).

---

## 2. Credential & API Setup (Zero Secrets in Workflow JSON)

### A. Clipdrop Remove Background API Credential
Never paste API keys into HTTP Request header fields directly.
1. In n8n, open **Credentials → Add Credential**.
2. Choose **Header Auth** (`httpHeaderAuth`).
3. Configure:
   - **Credential Name:** `Clipdrop API Key`
   - **Name (Header):** `x-api-key`
   - **Value:** `<your Clipdrop API key>`
4. Open the **`Clipdrop - Remove Background`** node and select your `Clipdrop API Key` credential under **Authentication → Generic Credential Type → Header Auth**.

**Verified Clipdrop Request Configuration:**
- **Method:** `POST`
- **URL:** `https://clipdrop-api.co/remove-background/v1`
- **Body Content Type:** `Multipart Form-Data`
- **Form Parameter:** `Form Binary Data` → Name: `image_file`, Input Data Field Name: `={{ $('Validate Uploaded Image').item.json.validation.binaryKey }}`
- **Options:** Timeout `30000` ms, Response Format `File`, Output Property Name `processed_image`

### B. Cloudinary Upload Setup (`snapcut-ai` Folder)
The **`Cloudinary - Upload Transparent PNG`** node uses Cloudinary's official REST Upload endpoint:
- **Method:** `POST`
- **URL:** `https://api.cloudinary.com/v1_1/YOUR_CLOUDINARY_CLOUD_NAME/image/upload`
- **Body Content Type:** `Multipart Form-Data`
- **Form Parameters:**
  - `file` (Form Binary Data) ← `processed_image`
  - `upload_preset` ← `YOUR_CLOUDINARY_UNSIGNED_PRESET`
  - `folder` ← `snapcut-ai`
  - `tags` ← `snapcut-ai,background-removed`

**Setup in Cloudinary Console:**
1. Go to **Settings → Upload → Upload presets → Add upload preset**.
2. Set **Signing Mode** to `Unsigned`.
3. Lock **Folder** to `snapcut-ai` and optionally restrict **Allowed formats** to `png`.
4. Replace `YOUR_CLOUDINARY_CLOUD_NAME` and `YOUR_CLOUDINARY_UNSIGNED_PRESET` in the node parameters.

> **Optional Signed Upload Upgrade:** If you disable unsigned presets in Cloudinary, add a **Date & Time / Set** timestamp + n8n **Crypto** node (`SHA1` hash of `folder=snapcut-ai&tags=snapcut-ai,background-removed&timestamp=<ts><API_SECRET>`) and pass `api_key`, `timestamp`, and `signature` in the multipart form body (Cloudinary's Upload API does not accept HTTP Basic Auth).

---

## 3. Response Contract Returned to SnapCut AI Frontend

### Success (`200 OK`)
```json
{
  "success": true,
  "message": "Background removed and uploaded successfully.",
  "original_image_url": null,
  "processed_image_url": "https://res.cloudinary.com/<cloud_name>/image/upload/v.../snapcut-ai/....png",
  "cloudinary_public_id": "snapcut-ai/...",
  "processing_status": "completed"
}
```

### Validation Failures (`400`, `413`, `415`)
```json
{
  "success": false,
  "error": "unsupported_media_type",
  "message": "Unsupported image format (image/gif). Allowed formats: PNG, JPG, JPEG, WEBP.",
  "original_image_url": null,
  "processed_image_url": null,
  "cloudinary_public_id": null,
  "processing_status": "validation_failed"
}
```

### Upstream Failures (`429`, `502`, `504`)
Both `Clipdrop - Remove Background` and `Cloudinary - Upload Transparent PNG` have:
- `retryOnFail: true` (`maxTries: 3`, `waitBetweenTries: 5000`) to absorb transient 429s/blips.
- `onError: "continueErrorOutput"` wired to **`Respond - Processing Error`**, which inspects the failure without leaking internal tokens or stack traces.

---

## 4. Incremental Node-by-Node Testing Checklist

1. **Test 1 — Webhook & Validation:**
   - Pin or send a test POST without an image:
     ```bash
     curl -i -X POST http://localhost:5678/webhook-test/snapcut-remove-bg
     ```
     Expect `400` with `"error": "missing_image"`.
   - Send a non-supported file (e.g., `.txt` or `.gif`):
     ```bash
     curl -i -X POST -F "image=@test.txt;type=text/plain" http://localhost:5678/webhook-test/snapcut-remove-bg
     ```
     Expect `415` with `"error": "unsupported_media_type"`.
2. **Test 2 — Clipdrop Removal:**
   - Execute with a valid `.jpg` or `.png` (`-F "image=@sample.jpg"`).
   - Inspect the **`Clipdrop - Remove Background`** output panel → **Binary** tab → verify `processed_image` exists with `mimeType: image/png`.
3. **Test 3 — Cloudinary Upload & Final JSON:**
   - Verify **`Cloudinary - Upload Transparent PNG`** returns `secure_url` and `public_id` inside `snapcut-ai/`.
   - Verify **`Respond - Success`** returns `200 OK` with all 6 JSON keys.
4. **Activate & Wire to Frontend:**
   - Publish/Activate the workflow in n8n.
   - Copy the **Production Webhook URL** into SnapCut AI's `.env` as `VITE_N8N_WEBHOOK_URL`.

---

## 5. Future Extensibility

Because validation, AI processing, storage, and response formatting are cleanly separated:
- **Supabase Credit Check & Usage Logging:** Insert a Supabase JWT verification + `deduct_credit_and_log` HTTP Request node between `Is Image Valid?` and `Clipdrop - Remove Background` (see [schema.sql](file:///c:/Users/Om/Downloads/snap%20cut/docs/supabase/schema.sql)).
- **Auto-Cleanup / Ephemeral Images:** Add a scheduled n8n cleanup workflow using Cloudinary's Admin/Destroy API for assets tagged `snapcut-ai` older than N hours.
- **Error Monitoring:** Set a workflow-level **Error Workflow** in n8n Workflow Settings to alert Slack/Email on unexpected crashes.

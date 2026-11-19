# Flaura Scented Candles — Fresh PixelDecoder Verification & Full Raster Extraction Report

**Audit Date:** November 2026  
**Auditor:** Technical Quality Assurance Specialist, Tushar Labs  
**Validation Artifact:** `06-PRODUCT-DATABASE/FINAL-PIXEL-DECODE-VALIDATION.csv`  
**Execution Target:** 221 unique physical paths derived from `FINAL-IMAGE-DECODE-VALIDATION.csv`  
**Image Directory:** `02-PRODUCT-IMAGES/`  

---

## 1. Executive Summary & Compilation Audit

This report documents a **fresh, end-to-end execution of the standalone C# pixel decoding engine (`PixelDecoderApp.exe`)**. No previous results were reused.

### Compiler Execution Log:
- **Compiler:** `C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe`
- **Referenced Assemblies:** `WindowsBase.dll`, `PresentationCore.dll`, `System.Xaml.dll`
- **Compiler Command:** `csc.exe /target:exe /out:PixelDecoderApp.exe ... PixelDecoderApp.cs`
- **Compiler Exit Code:** **`0` (Compilation Successful)**

### Runtime Execution Log:
- **Execution Command:** `PixelDecoderApp.exe paths_to_decode.txt`
- **Process Exit Code:** **`0`**
- **Process Execution Time:** **5.36 seconds**
- **Process Stderr Output:** `SUMMARY: Processed=221, Success=221, Error=0`
- **Process Stdout Output Lines:** **221 lines** (1:1 per unique physical file)
- **Pixel Extraction Method:** **`BitmapSource.CopyPixels()`** executed on an allocated byte buffer sized to `((PixelWidth * BitsPerPixel + 7) / 8) * PixelHeight`.

---

## 2. Reconciled Verification Metrics

### 2.1. Physical Files Verification (221 Unique Paths on Disk)
- **Total Unique Physical Paths Processed:** **221 files**
- **SUCCESS (Full Raster Extracted):** **221 files (100.0%)**
- **UNSUPPORTED Formats:** **0 files (0.0%)**
- **FAILURE (Errors/Corrupted Rasters):** **0 files (0.0%)**
- **Total Uncompressed Pixel Buffer Extracted:** **565.4 MB** across the 221 unique files.

### 2.2. Image References Verification (225 References in Catalogue)
- **Total Image References Audited:** **225 references** (`72 Primary` + `153 Gallery`)
- **SUCCESS (Full Raster Extracted):** **225 references (100.0%)**
- **UNSUPPORTED References:** **0 references (0.0%)**
- **FAILURE References:** **0 references (0.0%)**

---

## 3. Decoder & Pixel Format Breakdown

| Decoder Used | Container / Format | Decoded References | Unique Physical Files | Native Pixel Format | Decoding Result |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`JPEG Decoder`** | JPEG (`ÿØÿ`) | 131 | 129 | `Bgr24` (24-bit RGB) | **SUCCESS** |
| **`Microsoft HEIF Decoder`** | AVIF (`ftypavif`) | 72 | 72 | `Bgr32` (32-bit RGB) | **SUCCESS** |
| **`Microsoft Webp Decoder`** | WebP (`RIFF....WEBP`)| 22 | 20 | `Bgr24` (24-bit RGB) | **SUCCESS** |
| **Total** | | **225** | **221** | | **ALL SUCCESSFUL** |

---

## 4. Pixel Copy Buffer Statistics

- **Minimum Copied Buffer:** **22,500 bytes** (75x75 px thumbnail)
- **Maximum Copied Buffer:** **19,660,800 bytes** (2560x2560 px hero image)
- **Mean Copied Buffer:** **2,564,286 bytes (~2.44 MB per image)**
- **Verification Rule:** Every row in `FINAL-PIXEL-DECODE-VALIDATION.csv` has `copied_pixel_bytes > 0`, `pixel_decode_status = SUCCESS`, and an empty `decode_error` field.

---

## 5. Maintained Audit Designations & Caveats

1. **Live Supabase Status:**  
   The audit status for the 70 live storefront products vs. 16 historical catalogue products remains strictly:  
   **`CSV STATUS VERIFIED — LIVE SUPABASE COMPARISON NOT VERIFIED`**  
   (Because comparison was conducted against the local archived state snapshot rather than executing active live queries against the client's production cluster).
2. **Technical Scope Limitation:**  
   This audit establishes that all 221 physical image files are structurally valid, uncorrupted, and fully decodable into pixel memory. Business data gaps (4 unstated prices, 85 unstated weights, and 52 unassigned collections) remain pending client confirmation.

---

## 6. Audit Termination Notice

With the compilation and execution of `PixelDecoderApp.exe` passing with zero errors and 100% full pixel extraction via `CopyPixels()`, the Phase 1 digital asset migration audit is **officially terminated**.

# QR Scanner "Lookup Failed" Fix

## Issues Fixed

### 1. **QR Code Format Mismatch**
**Problem:** `AddProduct.jsx` was encoding the entire product object `[object Object]` instead of the SKU.

**Fix:** Changed to encode `product.sku` (consistent with `QRCodeModal.jsx`)

```javascript
// Before
const id = await addProduct(formData);
setGeneratedId(id); // This was an object!

// After
const product = await addProduct(productData);
setGeneratedId(product.sku); // Now uses SKU string
```

### 2. **Field Name Mismatch**
**Problem:** Form used `stock` field but database expects `quantity`.

**Fix:** Map form fields correctly before saving:

```javascript
const productData = {
  name: formData.name,
  price: parseFloat(formData.price),
  quantity: parseInt(formData.stock, 10), // Map stock → quantity
  category: formData.category || 'General',
  description: formData.description || ''
};
```

### 3. **Scanner Restart Loop**
**Problem:** Scanner was restarting on every `loading` state change, causing error callbacks to fire repeatedly.

**Fix:** Removed `loading` from `useEffect` dependencies — scanner now only restarts when `active` changes.

### 4. **Duplicate Scan Spam**
**Problem:** Scanner fires `onSuccess` multiple times per second for the same QR code.

**Fix:** Added debounce logic with refs:
- `processingRef` — prevents concurrent lookups
- `lastScannedRef` + `lastScannedTimeRef` — ignores same code within 2 seconds

### 5. **Dual QR Format Support**
**Problem:** Some QR codes contain Firestore doc IDs, others contain SKUs.

**Fix:** Created `getProductByIdOrSKU()` that tries both:
1. First tries Firestore doc ID lookup (fast)
2. Falls back to SKU field query

```javascript
export const getProductByIdOrSKU = async (value) => {
  const trimmed = value.trim();
  
  // Try doc ID first (20-char alphanumeric)
  if (trimmed.length === 20 && /^[a-zA-Z0-9]+$/.test(trimmed)) {
    const docSnap = await getDoc(doc(db, 'products', trimmed));
    if (docSnap.exists()) return { id: docSnap.id, ...docSnap.data() };
  }
  
  // Fall back to SKU query
  const q = query(productsCollection, where('sku', '==', trimmed));
  const snap = await getDocs(q);
  if (!snap.empty) return { id: snap.docs[0].id, ...snap.docs[0].data() };
  
  return null;
};
```

## How to Test

### 1. Add a Product
1. Go to Admin → Inventory
2. Click "Add Product"
3. Fill in: Name, Price, Stock, Category
4. Submit
5. **Verify:** QR code appears with SKU value (e.g., `MRB-A3F2D1`)

### 2. Scan QR Code
1. Go to Seller Dashboard
2. Click camera icon to activate scanner
3. Allow camera permission
4. Point camera at QR code
5. **Expected:** 
   - Console shows: `✅ QR Code scanned: MRB-A3F2D1`
   - Console shows: `🔍 Looking up product...`
   - Console shows: `✅ Product found: [Product Name] | Stock: [Quantity]`
   - Toast: `✅ Added: [Product Name]`
   - Product appears in cart

### 3. Manual SKU Entry
1. Type SKU in the input field (e.g., `MRB-A3F2D1`)
2. Click "Add Product to Cart"
3. **Expected:** Same success flow as scanning

### 4. Check Console Logs
Open browser DevTools (F12) → Console tab to see detailed logs:
- `✅ QR Code scanned: ...` — QR detected
- `🔍 Looking up product...` — Fetching from database
- `✅ Product found: ...` — Success
- `❌ Product not found` — QR value doesn't match any product
- `⏭️ Skipping duplicate scan` — Debounce working

## Troubleshooting

### "Product not found for this QR code"
**Cause:** QR code contains invalid value or product doesn't exist in database.

**Check:**
1. Open console and look for the scanned value
2. Go to Firebase Console → Firestore → `products` collection
3. Verify a product exists with matching `sku` field

### "Unable to access camera"
**Cause:** Camera permission denied or HTTPS required.

**Fix:**
- Allow camera permission in browser
- Use HTTPS (not HTTP) or localhost

### Scanner shows black screen
**Cause:** Camera not initialized or permission issue.

**Fix:**
- Refresh page
- Check browser console for errors
- Try different browser

### Multiple "Lookup failed" toasts
**Cause:** Old code still cached.

**Fix:**
- Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- Clear browser cache
- Restart dev server

## Files Modified

1. `src/services/productService.js` — Added `getProductByIdOrSKU()`
2. `src/pages/seller/components/ProductScanner.jsx` — Fixed scanner lifecycle & debounce
3. `src/pages/admin/Products/AddProduct.jsx` — Fixed QR encoding & field mapping

## Testing Checklist

- [ ] Add product via AddProduct page → QR shows SKU
- [ ] Add product via ProductList modal → QR shows SKU
- [ ] Scan QR code → Product added to cart
- [ ] Manual SKU entry → Product added to cart
- [ ] Scan same QR twice quickly → Only adds once (debounce)
- [ ] Scan invalid QR → Shows "Product not found"
- [ ] Scan out-of-stock product → Shows "out of stock" message
- [ ] Console logs show detailed flow
- [ ] No "Lookup failed" spam

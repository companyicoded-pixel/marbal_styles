import { collection, addDoc, getDocs, updateDoc, deleteDoc, doc, getDoc, serverTimestamp, query, where } from 'firebase/firestore';
import { db } from '../firebase/config';

const productsCollection = collection(db, 'products');

export const addProduct = async (productData) => {
  try {
    const sku = productData.sku || `MRB-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    const docData = { ...productData, sku, createdAt: serverTimestamp() };
    const docRef = await addDoc(productsCollection, docData);
    return { id: docRef.id, ...docData };
  } catch (error) {
    throw error;
  }
};

export const getProducts = async () => {
  try {
    const querySnapshot = await getDocs(productsCollection);
    return querySnapshot.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (error) {
    throw error;
  }
};

export const getProductBySKU = async (sku) => {
  try {
    const q = query(productsCollection, where('sku', '==', sku));
    const snap = await getDocs(q);
    if (snap.empty) return null;
    return { id: snap.docs[0].id, ...snap.docs[0].data() };
  } catch (error) {
    throw error;
  }
};

// Handles both QR formats: Firestore doc ID (from AddProduct) and SKU (from QRCodeModal)
export const getProductByIdOrSKU = async (value) => {
  try {
    if (!value || typeof value !== 'string') {
      console.error('Invalid QR value:', value);
      return null;
    }

    const trimmed = value.trim();
    if (!trimmed) return null;

    console.log('Looking up product with value:', trimmed);

    // 1. Try Firestore doc ID first (20-char alphanumeric)
    if (trimmed.length === 20 && /^[a-zA-Z0-9]+$/.test(trimmed)) {
      try {
        const docSnap = await getDoc(doc(db, 'products', trimmed));
        if (docSnap.exists()) {
          console.log('Found by doc ID:', trimmed);
          return { id: docSnap.id, ...docSnap.data() };
        }
      } catch (err) {
        console.warn('Doc ID lookup failed:', err.message);
      }
    }

    // 2. Try SKU field query (works for any format)
    const q = query(productsCollection, where('sku', '==', trimmed));
    const snap = await getDocs(q);
    if (!snap.empty) {
      console.log('Found by SKU:', trimmed);
      return { id: snap.docs[0].id, ...snap.docs[0].data() };
    }

    console.warn('Product not found for value:', trimmed);
    return null;
  } catch (error) {
    console.error('getProductByIdOrSKU error:', error);
    throw error;
  }
};

export const updateProduct = async (id, updateData) => {
  try {
    await updateDoc(doc(db, 'products', id), updateData);
  } catch (error) {
    throw error;
  }
};

export const deleteProduct = async (id) => {
  try {
    await deleteDoc(doc(db, 'products', id));
  } catch (error) {
    throw error;
  }
};

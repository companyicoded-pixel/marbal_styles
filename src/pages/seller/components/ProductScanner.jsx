import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { getProductBySKU } from '../../../services/productService';
import { MdQrCodeScanner, MdAddCircle, MdSearch, MdCameraAlt, MdClose, MdFlipCameraIos } from 'react-icons/md';
import toast from 'react-hot-toast';

export default function ProductScanner({ onAddToCart, active, setActive }) {
  const [sku, setSku]           = useState('');
  const [loading, setLoading]   = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const scannerRef = useRef(null);
  const showCam = active;
  const setShowCam = setActive;

  useEffect(() => {
    if (showCam) {
      const scanner = new Html5Qrcode('qr-reader');
      scannerRef.current = scanner;
      
      const config = { fps: 10, qrbox: { width: 250, height: 250 } };
      
      scanner.start(
        { facingMode: "environment" }, 
        config,
        async (text) => {
          if (loading) return;
          setLoading(true);
          try {
            const p = await getProductBySKU(text);
            if (p) {
              if (p.quantity <= 0) {
                toast.error('Out of stock!');
              } else {
                onAddToCart(p);
                toast.success(`Scanned: ${p.name}`);
                // Pause simulation using a local flag since start doesn't have pause/resume in this way
                // We just rely on the 1.5s timeout logic
                scanner.pause();
                setTimeout(() => scanner.resume(), 1500);
              }
            } else {
              toast.error('Unknown SKU');
            }
          } catch {
            toast.error('Lookup failed');
          } finally {
            setLoading(true); // Keep loading state for the 1.5s cooldown
            setTimeout(() => setLoading(false), 1500);
          }
        }
      ).catch(() => {
        toast.error("Camera access denied or error");
        setShowCam(false);
      });

      return () => {
        if (scannerRef.current?.isScanning) {
          scannerRef.current.stop().catch(() => {});
        }
      };
    }
  }, [showCam]);

  const handleManual = async e => {
    e.preventDefault();
    if (!sku.trim()) return;
    setLoading(true);
    try {
      const p = await getProductBySKU(sku.trim());
      if (p) { 
        if (p.quantity <= 0) toast.error('Out of stock!'); 
        else { onAddToCart(p); setSku(''); toast.success(`Added: ${p.name}`); } 
      }
      else toast.error('Product not found');
    } catch { toast.error('Lookup failed'); } finally { setLoading(false); }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <div className="p-4 sm:p-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
              <MdQrCodeScanner className="text-xl" />
            </div>
            <div>
              <p className="font-bold text-slate-800 text-sm">Product Scanner</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">Ready to scan</p>
            </div>
          </div>
          <button 
            onClick={() => setShowCam(!showCam)}
            className={`w-10 h-10 flex items-center justify-center rounded-2xl transition-all active:scale-95 ${showCam ? 'bg-red-50 text-red-500 hover:bg-red-100' : 'bg-blue-600 text-white shadow-lg shadow-blue-100 hover:bg-blue-700'}`}
          >
            {showCam ? <MdClose className="text-xl" /> : <MdCameraAlt className="text-xl" />}
          </button>
        </div>

        <div className="relative mb-5">
          {!showCam ? (
            <div
              onClick={() => setShowCam(true)}
              className="aspect-square rounded-3xl border-2 border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center cursor-pointer hover:bg-blue-50 hover:border-blue-200 transition-all group"
            >
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 group-hover:shadow-md transition-all">
                <MdCameraAlt className="text-3xl text-blue-600" />
              </div>
              <p className="text-sm font-bold text-slate-700">Tap to Start Scanner</p>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mt-1 font-semibold">Enable Camera Access</p>
            </div>
          ) : (
            <div className="aspect-square rounded-3xl overflow-hidden bg-black relative border-4 border-blue-500/20">
              <div id="qr-reader" className="w-full h-full" />
              <div className="absolute inset-0 pointer-events-none border-[40px] border-black/40" />
              <div className="absolute inset-[40px] border-2 border-white/50 rounded-2xl pointer-events-none">
                <div className="absolute inset-0 border-2 border-blue-500 animate-pulse opacity-50 rounded-2xl" />
              </div>
              <div className="absolute bottom-4 left-0 right-0 text-center">
                <span className="bg-blue-600/90 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest backdrop-blur-sm">
                  Scanning active
                </span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleManual} className="space-y-3">
          <div className="relative group">
            <input 
              type="text" 
              placeholder="Enter SKU manually…"
              className="w-full pl-4 pr-10 py-3 text-sm bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:bg-white transition-all placeholder:text-slate-400"
              value={sku} 
              onChange={e => setSku(e.target.value)} 
            />
            <MdSearch className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-xl group-focus-within:text-blue-600 transition-colors" />
          </div>
          <button 
            type="submit" 
            disabled={loading || !sku.trim()}
            className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-2xl transition-all disabled:opacity-50 disabled:bg-slate-300 active:scale-95 shadow-lg shadow-blue-100"
          >
            {loading ? <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <MdAddCircle className="text-xl" />}
            {loading ? 'Searching…' : 'Add Product to Cart'}
          </button>
        </form>
      </div>

      <div className="px-5 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Scanner Engine Online</p>
        </div>
        <p className="text-[10px] font-bold text-blue-600 uppercase tracking-widest cursor-help">Need Help?</p>
      </div>
    </div>
  );
}

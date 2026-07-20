"use client";
import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

export default function AddShipmentForm() {
  const [store, setStore] = useState("");
  const [tracking, setTracking] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
      const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
      const supabase = createClient(supabaseUrl, supabaseAnonKey);

      const { error } = await supabase.from("shipments").insert([
        {
          store: store,
          tracking: tracking,
        },
      ]);

      if (error) throw error;

      setMessage("تم إضافة الشحنة بنجاح وإرسالها للنظام! 🚀");
      setStore("");
      setTracking("");
    } catch (err: any) {
      setMessage("حدث خطأ أثناء الإضافة: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded-xl shadow-lg border border-gray-100 mt-6 text-right" dir="rtl">
      <h2 className="text-xl font-bold mb-4 text-gray-800">إضافة شحنة جديدة لنظام ركين</h2>
      
      {message && (
        <div className={`p-3 mb-4 rounded text-sm ${message.includes("نجاح") ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">اسم المتجر</label>
          <input 
            type="text" 
            value={store}
            onChange={(e) => setStore(e.target.value)}
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="مثلاً: SHEIN, Amazon"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">رقم التتبع / الطلب</label>
          <input 
            type="text" 
            value={tracking}
            onChange={(e) => setTracking(e.target.value)}
            className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
            placeholder="أدخل رقم التتبع الخاص بالشحنة"
            required
          />
        </div>

        <button 
          type="submit" 
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition font-medium disabled:opacity-50"
        >
          {loading ? "جاري الإضافة..." : "إرسال الشحنة"}
        </button>
      </form>
    </div>
  );
}
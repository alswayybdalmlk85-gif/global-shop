"use client";

import { useState } from "react";

import { supabase } from "./supabaseClient";
interface Product {
  id: number;
  name: string;
  category: string;
  costPrice: number;
  salePrice: number;
  quantity: number;
  supplier: string;
  supplierDebt: number;
  image: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface Order {
  id: number;
  customerName: string;
  customerPhone: string;
  bankName: string;
  totalAmount: number;
  receiptImage: string | null;
  status: "pending" | "confirmed";
  items: string;
}

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: "حذاء رياضي للمشي والجري نيو-كلاسيك", category: "shoes", costPrice: 30, salePrice: 45, quantity: 15, supplier: "مورد الأحذية التركية", supplierDebt: 150, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80" },
  { id: 2, name: "حذاء كلاسيكي رسمي جلد طبيعي", category: "shoes", costPrice: 40, salePrice: 65, quantity: 8, supplier: "مصنع النخبة للأحذية", supplierDebt: 320, image: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=500&q=80" },
  { id: 3, name: "قميص صيفي عصري مريح - قطن 100%", category: "clothing", costPrice: 15, salePrice: 25, quantity: 25, supplier: "مجموعة الأناقة للملابس", supplierDebt: 0, image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80" },
  { id: 4, name: "بنطال جينز شبابي كلاسيكي مريح", category: "clothing", costPrice: 20, salePrice: 35, quantity: 18, supplier: "مجموعة الأناقة للملابس", supplierDebt: 100, image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=500&q=80" },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [view, setView] = useState<"store" | "dashboard">("store");
  const [showCheckout, setShowCheckout] = useState(false);

  // نظام الحماية (Authentication)
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // بيانات حسابات الدفع الافتراضية للعميل (التي عدلتها أنت)
  const MY_KRIMI_ACCOUNT = "12345678"; // ضع هنا رقمك الفعلي
  const MY_QUTAIBI_ACCOUNT = "98765432"; // ضع هنا رقمك الفعلي

  // حقول العميل
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedBank, setSelectedBank] = useState("الكريمي");
  const [receiptFile, setReceiptFile] = useState<string | null>(null);
  const MY_KRIMI_OLD = "3140285788";
  const MY_KRIMI_NEW = "3137799005";
  const MY_KRIMI_SAUDI = "3140410712";

  // حقول إضافة بضاعة جديدة
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("clothing");
  const [newCost, setNewCost] = useState("");
  const [newSale, setNewSale] = useState("");
  const [newQty, setNewQty] = useState("");
  const [newSupplier, setNewSupplier] = useState("");
  const [newDebt, setNewDebt] = useState("");
  const [newImage, setNewImage] = useState("");

  const filteredProducts = selectedCategory === "all" ? products : products.filter(p => p.category === selectedCategory);
  const totalStockItems = products.reduce((acc, p) => acc + p.quantity, 0);
  const totalSupplierDebts = products.reduce((acc, p) => acc + p.supplierDebt, 0);
  const expectedProfit = products.reduce((acc, p) => acc + ((p.salePrice - p.costPrice) * p.quantity), 0);
  const cartTotal = cart.reduce((acc, item) => acc + (item.product.salePrice * item.quantity), 0);

  // دالة تسجيل الدخول
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // يمكنك تغيير اسم المستخدم وكلمة المرور من هنا كما تحب
    if (username === "admin" && password === "global2026") {
      setIsLoggedIn(true);
      setLoginError("");
      setUsername("");
      setPassword("");
    } else {
      setLoginError("عذراً، بيانات الدخول غير صحيحة! تنبيه أمني.");
    }
  };

  const handleLogOut = () => {
    setIsLoggedIn(false);
    setView("store");
  };

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newCost || !newSale || !newQty) return alert("الرجاء ملء الحقول الأساسية!");
    
    const defaultImg = newCategory === "shoes" 
      ? "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80" 
      : "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80";

    const newProd: Product = {
      id: Date.now(), name: newName, category: newCategory, costPrice: Number(newCost),
      salePrice: Number(newSale), quantity: Number(newQty), supplier: newSupplier || "غير محدد",
      supplierDebt: Number(newDebt) || 0, image: newImage || defaultImg
    };
    setProducts([...products, newProd]);
    setNewName(""); setNewCost(""); setNewSale(""); setNewQty(""); setNewSupplier(""); setNewDebt(""); setNewImage("");
  };

  const updateQuantity = (id: number, amount: number) => {
    setProducts(products.map(p => p.id === id ? { ...p, quantity: Math.max(0, p.quantity + amount) } : p));
  };

  const addToCart = (product: Product) => {
    if (product.quantity === 0) return alert("عذراً، هذا المنتج نفذ من المخزن حالياً!");
    const existing = cart.find(item => item.product.id === product.id);
    if (existing) {
      if (existing.quantity >= product.quantity) return alert("لا يمكنك إضافة كمية أكبر مما هو متوفر في المخزن!");
      setCart(cart.map(item => item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setReceiptFile(e.target.files[0].name);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!customerName || !customerPhone) return alert("الرجاء تعبئة الاسم ورقم الهاتف");

  const { error } = await supabase
    .from('orders')
    .insert([
      { 
        customer_name: customerName,
        phone: customerPhone,
        bank_name: selectedBank,
        amount: cartTotal.toString()
      },
    ]);

  if (error) {
    console.error("خطأ:", error);
    alert("حدث خطأ، حاول مرة أخرى");
  } else {
    alert("تم إرسال طلبك بنجاح!");
    setCart([]);
    setShowCheckout(false);
  }
};

  const confirmOrder = (orderId: number) => {
    setOrders(orders.map(o => o.id === orderId ? { ...o, status: "confirmed" } : o));
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900" dir="rtl">
      {/* الـ Navbar العلوية */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <span className="text-xl md:text-2xl font-bold bg-gradient-to-l from-blue-600 to-indigo-600 bg-clip-text text-transparent">Global Shop 🚀</span>
          <nav className="flex items-center gap-2 md:gap-4 font-semibold text-xs md:text-sm">
            <button onClick={() => setView("store")} className={`px-3 py-2 rounded-lg transition ${view === "store" ? "bg-blue-50 text-blue-600" : "text-gray-600"}`}>المتجر 🛍️</button>
            <button onClick={() => setView("dashboard")} className={`px-3 py-2 rounded-lg transition relative ${view === "dashboard" ? "bg-blue-50 text-blue-600" : "text-gray-600"}`}>
              لوحة التحكم والمستودع 📊
            </button>
            {isLoggedIn && (
              <button onClick={handleLogOut} className="text-red-500 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg transition">خروج 🔓</button>
            )}
          </nav>
        </div>
      </header>

      {/* 🛍️ واجهة عرض المتجر للمستهلك */}
      {view === "store" && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* قسم المنتجات */}
            <div className="lg:col-span-2">
              <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
                {[{ id: "all", label: "الكل" }, { id: "clothing", label: "الملابس 👕" }, { id: "shoes", label: "الأحذية 👟" }].map(cat => (
                  <button key={cat.id} onClick={() => setSelectedCategory(cat.id)} className={`px-4 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${selectedCategory === cat.id ? "bg-blue-600 text-white" : "bg-white text-gray-700 border"}`}>{cat.label}</button>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-2 gap-3 md:gap-4">
                {filteredProducts.map(product => (
                  <div key={product.id} className="bg-white border border-gray-100 rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:shadow-md transition duration-200">
                    <div className="relative w-full h-36 sm:h-48 bg-gray-100">
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 flex flex-col flex-grow justify-between">
                      <div>
                        <h3 className="font-bold text-xs md:text-sm text-gray-800 line-clamp-2 h-8 md:h-10">{product.name}</h3>
                        <p className="text-[10px] text-gray-400 mt-1">المتوفر: {product.quantity} قطع</p>
                      </div>
                      <div className="mt-3">
                        <span className="text-base md:text-lg font-black text-blue-600 block">${product.salePrice}</span>
                        <button onClick={() => addToCart(product)} disabled={product.quantity === 0} className="w-full bg-gray-900 hover:bg-blue-600 text-white py-2 rounded-xl text-[11px] font-bold mt-2 transition">
                          {product.quantity === 0 ? "نفذت" : "إضافة للسلة 🛒"}
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* سلة المشتريات */}
            <div className="bg-white border border-gray-100 rounded-2xl p-4 md:p-6 shadow-sm h-fit">
              <h2 className="text-base md:text-lg font-black border-b pb-3 mb-4">سلة المشتريات 🛒</h2>
              {cart.length === 0 ? <p className="text-xs text-gray-400 text-center py-6">السلة فارغة، تصفح السلع وأضف للمشتريات.</p> : (
                <div>
                  <div className="divide-y max-h-60 overflow-y-auto mb-4">
                    {cart.map(item => (
                      <div key={item.product.id} className="py-3 flex justify-between text-xs md:text-sm">
                        <div>
                          <p className="font-bold text-gray-800 line-clamp-1">{item.product.name}</p>
                          <span className="text-[11px] text-gray-400">{item.quantity} قطعة × ${item.product.salePrice}</span>
                        </div>
                        <span className="font-bold text-gray-900">${item.product.salePrice * item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t pt-4 flex justify-between font-black text-base md:text-lg mb-4">
                    <span>الإجمالي:</span> <span className="text-blue-600">${cartTotal}</span>
                  </div>
                  <button onClick={() => setShowCheckout(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl text-xs md:text-sm transition shadow-lg shadow-blue-100">انتقل للدفع وإرسال الإشعار 💰</button>
                </div>
              )}
            </div>
          </div>

          {/* نافذة الدفع */}
          {showCheckout && (
            <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-sm">
              <div className="bg-white rounded-2xl max-w-lg w-full p-5 md:p-6 shadow-xl max-h-[90vh] overflow-y-auto">
                <h2 className="text-lg md:text-xl font-black mb-1 text-gray-900">إتمام الشراء وحسابات الدفع 🏦</h2>
                <p className="text-[11px] text-gray-400 mb-5">يرجى تحويل المبلغ إلى أحد الحسابات التالية، ثم إرفاق إشعار التحويل أدناه.</p>

                <div className="space-y-2 mb-5">
                  <div className="p-3 border border-blue-50 bg-blue-50/50 rounded-xl">
                    <p className="text-[11px] font-bold text-blue-800">🏦 بنك الكريمي الإسلامي</p>
                    <p className="text-sm font-black mt-0.5 text-gray-800">رقم الحساب المميز: <span className="text-blue-600 select-all">{MY_KRIMI_ACCOUNT}</span></p>
                  </div>
                  <div className="p-3 border border-purple-50 bg-purple-50/50 rounded-xl">
                    <p className="text-[11px] font-bold text-purple-800">🏦 بنك القطيبي الإسلامي</p>
                    <p className="text-sm font-black mt-0.5 text-gray-800">رقم الحساب: <span className="text-purple-600 select-all">{MY_QUTAIBI_ACCOUNT}</span></p>
                  </div>
                  <div className="p-3 border border-blue-50 bg-blue-50/50 rounded-xl">
                    <p className="text-[11px] font-bold text-blue-800">بنك الكريمي - عملة قديمة</p>
                    <p className="text-sm font-black mt-0.5 text-gray-800">{MY_KRIMI_OLD}</p>
                </div>
                <div className="p-3 border border-blue-50 bg-blue-50/50 rounded-xl">
                    <p className="text-[11px] font-bold text-blue-800">بنك الكريمي - عملة جديدة</p>
                    <p className="text-sm font-black mt-0.5 text-gray-800">{MY_KRIMI_NEW}</p>
                </div>
                 <div className="p-3 border border-blue-50 bg-blue-50/50 rounded-xl">
                    <p className="text-[11px] font-bold text-blue-800">بنك الكريمي - سعودي</p>
                    <p className="text-sm font-black mt-0.5 text-gray-800">{MY_KRIMI_SAUDI}</p>
                </div>
                </div>
                <div className="mt-2 mb-4 p-3 bg-green-50 rounded-lg border border-green-200 text-center">
                        <p className="text-sm text-green-800">
                         للاستفسار عن التحويل:
                              <a 
                            href="https://wa.me/967782372161" 
                           target="_blank" 
                          rel="noopener noreferrer"
                         className="mr-2 text-blue-600 font-bold underline"
    >
                        تواصل معنا واتساب
                    </a>
                   </p>
                 </div>
                <form onSubmit={handlePlaceOrder} className="space-y-3.5 text-xs">
                  <div>
                    <label className="block font-bold mb-1 text-gray-700">اسم العميل بالكامل</label>
                    <input type="text" placeholder="الاسم لتدوينه في بوليصة الشحن" value={customerName} onChange={e => setCustomerName(e.target.value)} className="w-full p-2.5 border rounded-xl" required />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-gray-700">رقم هاتف التواصل والواتساب</label>
                    <input type="tel" placeholder="00967xxxxxxx" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} className="w-full p-2.5 border rounded-xl text-left" dir="ltr" required />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-gray-700">الحساب الذي أودعت فيه</label>
                    <select value={selectedBank} onChange={e => setSelectedBank(e.target.value)} className="w-full p-2.5 border rounded-xl">
                      <option value="الكريمي">بنك الكريمي</option>
                      <option value="القطيبي">بنك القطيبي</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-gray-700">أرفق صورة إشعار أو سند الإيداع 📸</label>
                    <input type="file" accept="image/*" onChange={handleFileChange} className="w-full p-2 border border-dashed border-gray-300 bg-gray-50 rounded-xl text-[11px]" required />
                    {receiptFile && <p className="text-[10px] text-green-600 mt-1 font-semibold">✓ تم اختيار: {receiptFile}</p>}
                  </div>
                  <div className="flex gap-2 pt-3">
                    <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white font-bold py-2.5 rounded-xl transition">إرسال الطلب والإشعار للمراجعة 💾</button>
                    <button type="button" onClick={() => setShowCheckout(false)} className="bg-gray-100 text-gray-600 font-semibold px-4 rounded-xl transition">إلغاء</button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      )}

      {/* 🔐 لوحة التحكم المحمية بصفحة تسجيل الدخول */}
      {view === "dashboard" && !isLoggedIn && (
        <main className="max-w-md mx-auto px-4 py-16">
          <div className="bg-white border rounded-2xl p-6 shadow-xl">
            <div className="text-center mb-6">
              <span className="text-3xl block mb-2">🔐</span>
              <h2 className="text-lg font-black text-gray-800">بوابة الإدارة الآمنة</h2>
              <p className="text-xs text-gray-400 mt-1">هذه المنطقة مشفرة ومخصصة لمالك المنصة فقط.</p>
            </div>
            {loginError && (
              <div className="bg-red-50 border border-red-200 text-red-600 text-xs p-3 rounded-xl mb-4 font-semibold text-center">
                {loginError}
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1 text-gray-600">اسم المستخدم للـ Admin</label>
                <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="أدخل اسم المستخدم" className="w-full p-3 border rounded-xl text-left" dir="ltr" required />
              </div>
              <div>
                <label className="block font-bold mb-1 text-gray-600">كلمة المرور المشفرة</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full p-3 border rounded-xl text-left" dir="ltr" required />
              </div>
              <button type="submit" className="w-full bg-gray-900 hover:bg-blue-600 text-white font-bold py-3 rounded-xl text-xs transition shadow-md">
                التحقق من الهوية السيبرانية والدخول 🚀
              </button>
            </form>
          </div>
        </main>
      )}

      {/* 📊 واجهة لوحة التحكم بعد تسجيل الدخول الناجح */}
      {view === "dashboard" && isLoggedIn && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 text-sm">
            <div className="bg-white p-4 border rounded-xl shadow-sm"><span className="text-xs text-gray-400 font-bold">مجموع البضاعة في المستودع</span><span className="text-xl font-black text-blue-600 block mt-0.5">{totalStockItems} قطعة</span></div>
            <div className="bg-white p-4 border rounded-xl shadow-sm"><span className="text-xs text-gray-400 font-bold">ديون الموردين المتبقية</span><span className="text-xl font-black text-red-600 block mt-0.5">{totalSupplierDebts}$</span></div>
            <div className="bg-white p-4 border rounded-xl shadow-sm"><span className="text-xs text-gray-400 font-bold">الأرباح المتوقعة عند تصفية المخزن</span><span className="text-xl font-black text-green-600 block mt-0.5">{expectedProfit}$</span></div>
          </div>

          {/* جدول مراجعة الطلبات */}
          <div className="bg-white border rounded-xl shadow-sm mb-6 overflow-hidden">
            <div className="p-4 border-b bg-gray-50/50"><h2 className="font-black text-xs md:text-sm text-gray-800">طلبات العملاء ومراجعة سندات الإيداع 🔔</h2></div>
            <div className="overflow-x-auto">
              {orders.length === 0 ? <p className="text-xs text-gray-400 text-center py-6">لا توجد طلبات جديدة قادمة حتى الآن.</p> : (
                <table className="w-full text-right text-[11px] md:text-xs">
                  <thead className="bg-gray-50 text-gray-400 font-bold">
                    <tr>
                      <th className="p-3">رقم الطلب</th>
                      <th className="p-3">العميل وهاتفه</th>
                      <th className="p-3">المنتجات المطلوبة</th>
                      <th className="p-3">الحساب والمبلغ</th>
                      <th className="p-3">سند الإيداع</th>
                      <th className="p-3">الحالة والتحكم</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50 transition">
                        <td className="p-3 font-bold text-gray-500">#{order.id}</td>
                        <td className="p-3">
                          <p className="font-bold text-gray-800">{order.customerName}</p>
                          <p className="text-gray-400 text-[10px] mt-0.5">{order.customerPhone}</p>
                        </td>
                        <td className="p-3 text-gray-600 font-medium">{order.items}</td>
                        <td className="p-3">
                          <span className="font-bold text-blue-600">${order.totalAmount}</span>
                          <span className="block text-[10px] text-gray-400 mt-0.5">عبر: {order.bankName}</span>
                        </td>
                        <td className="p-3 text-green-600 font-bold">📄 {order.receiptImage}</td>
                        <td className="p-3">
                          {order.status === "pending" ? (
                            <button onClick={() => confirmOrder(order.id)} className="bg-green-600 hover:bg-green-700 text-white px-2.5 py-1 rounded-md font-bold text-[10px] transition">✓ تأكيد استلام المبلغ</button>
                          ) : (
                            <span className="bg-green-50 text-green-600 font-bold px-2.5 py-1 rounded-md text-[10px]">✓ تم الشحن للعميل</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* إضافة منتج */}
          <div className="bg-white p-4 border rounded-xl shadow-sm mb-6">
            <h2 className="font-bold text-xs md:text-sm text-gray-800 mb-3">إضافة موديل جديد للمخزن ➕</h2>
            <form onSubmit={handleAddProduct} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-2.5 text-xs">
              <input type="text" placeholder="اسم الموديل" value={newName} onChange={e => setNewName(e.target.value)} className="p-2.5 border rounded-xl" required />
              <select value={newCategory} onChange={e => setNewCategory(e.target.value)} className="p-2.5 border rounded-xl"><option value="clothing">ملابس 👕</option><option value="shoes">أحذية 👟</option></select>
              <input type="number" placeholder="سعر التكلفة ($)" value={newCost} onChange={e => setNewCost(e.target.value)} className="p-2.5 border rounded-xl" required />
              <input type="number" placeholder="سعر البيع ($)" value={newSale} onChange={e => setNewSale(e.target.value)} className="p-2.5 border rounded-xl" required />
              <input type="number" placeholder="الكمية الداخلة للمستودع" value={newQty} onChange={e => setNewQty(e.target.value)} className="p-2.5 border rounded-xl" required />
              <input type="text" placeholder="رابط صورة البضاعة (URL)" value={newImage} onChange={e => setNewImage(e.target.value)} className="p-2.5 border rounded-xl bg-blue-50/30 placeholder-blue-400" />
              <input type="text" placeholder="اسم المورد" value={newSupplier} onChange={e => setNewSupplier(e.target.value)} className="p-2.5 border rounded-xl" />
              <input type="number" placeholder="دين المورد ($)" value={newDebt} onChange={e => setNewDebt(e.target.value)} className="p-2.5 border rounded-xl" />
              <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl p-2.5 transition sm:col-span-2 md:col-span-4">حفظ وتحديث المستودع الفوري 💾</button>
            </form>
          </div>

          {/* جدول تفاصيل المخزون */}
          <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div className="p-4 border-b bg-gray-50/50"><h2 className="font-bold text-xs md:text-sm text-gray-800">تفاصيل البضاعة المتواجدة بالمستودع 📦</h2></div>
            <div className="overflow-x-auto">
              <table className="w-full text-right text-[11px] md:text-xs">
                <thead className="bg-gray-50 text-gray-400 font-bold">
                  <tr><th className="p-3">صورة المنتج</th><th className="p-3">اسم الموديل</th><th className="p-3">التصنيف</th><th className="p-3">التكلفة</th><th className="p-3">البيع</th><th className="p-3">الكمية</th><th className="p-3">المورد والديون</th><th className="p-3">التحكم</th></tr>
                </thead>
                <tbody className="divide-y">
                  {products.map(p => (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-3"><img src={p.image} alt="" className="w-10 h-10 object-cover rounded-lg border" /></td>
                      <td className="p-3 font-bold text-gray-800">{p.name}</td>
                      <td className="p-3"><span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full font-bold">{p.category === "shoes" ? "أحذية" : "ملابس"}</span></td>
                      <td className="p-3 text-gray-500">${p.costPrice}</td>
                      <td className="p-3 font-bold text-blue-600">${p.salePrice}</td>
                      <td className="p-3"><span className={`font-bold px-2 py-0.5 rounded ${p.quantity < 5 ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>{p.quantity} متوفرة</span></td>
                      <td className="p-3"><p className="font-bold text-gray-600">{p.supplier}</p><p className="text-red-500">الدين: ${p.supplierDebt}</p></td>
                      <td className="p-3"><div className="flex gap-1"><button onClick={() => updateQuantity(p.id, 1)} className="bg-gray-100 px-2 py-1 rounded font-bold hover:bg-gray-200">+</button><button onClick={() => updateQuantity(p.id, -1)} className="bg-gray-100 px-2 py-1 rounded font-bold hover:bg-gray-200">-</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Shipping Policy" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Shipping Policy</h1>
      
      <div className="prose prose-slate max-w-none">
        <h2>Delivery Areas</h2>
        <p>We deliver across India to all serviceable pin codes. Check delivery availability by entering your pin code at checkout.</p>
        
        <h2>Delivery Timeline</h2>
        <ul>
          <li><strong>Same Day Delivery:</strong> Available in select metro cities for orders placed before 2 PM</li>
          <li><strong>Next Day Delivery:</strong> Available in major cities</li>
          <li><strong>Standard Delivery:</strong> 2-5 business days for other locations</li>
        </ul>
        
        <h2>Shipping Charges</h2>
        <ul>
          <li>Free shipping on orders above ₹499</li>
          <li>₹49 shipping charge for orders below ₹499</li>
          <li>Express delivery charges may apply for same-day/next-day delivery</li>
        </ul>
        
        <h2>Order Tracking</h2>
        <p>Track your order status in real-time through your account dashboard or via SMS/email notifications.</p>
        
        <h2>Prescription Orders</h2>
        <p>Prescription medicines require valid prescription upload. Orders will be processed only after prescription verification by our licensed pharmacists.</p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Privacy Policy</h1>
      
      <div className="prose prose-slate max-w-none">
        <h2>Information We Collect</h2>
        <ul>
          <li><strong>Personal Information:</strong> Name, email, phone, address for order processing</li>
          <li><strong>Medical Information:</strong> Prescription details (stored securely and used only for order fulfillment)</li>
          <li><strong>Payment Information:</strong> Processed securely through encrypted payment gateways</li>
          <li><strong>Usage Data:</strong> Website analytics to improve user experience</li>
        </ul>
        
        <h2>How We Use Your Information</h2>
        <ul>
          <li>Process and fulfill your orders</li>
          <li>Verify prescriptions with licensed pharmacists</li>
          <li>Send order updates and delivery notifications</li>
          <li>Provide customer support</li>
          <li>Improve our services and website functionality</li>
        </ul>
        
        <h2>Data Security</h2>
        <p>We implement industry-standard security measures including SSL encryption, secure servers, and regular security audits to protect your personal and medical information.</p>
        
        <h2>Information Sharing</h2>
        <p>We do not sell or share your personal information with third parties except:</p>
        <ul>
          <li>With delivery partners for order fulfillment</li>
          <li>With payment processors for transaction processing</li>
          <li>When required by law or regulatory authorities</li>
        </ul>
        
        <h2>Your Rights</h2>
        <p>You have the right to access, update, or delete your personal information. Contact us at privacy@dawai365.com for any privacy-related requests.</p>
      </div>
    </div>
  );
}

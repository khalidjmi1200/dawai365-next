import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Terms & Conditions</h1>
      
      <div className="prose prose-slate max-w-none">
        <h2>Acceptance of Terms</h2>
        <p>By using Dawai365, you agree to these terms and conditions. Please read them carefully before placing any orders.</p>
        
        <h2>Prescription Requirements</h2>
        <ul>
          <li>Valid prescription required for prescription medicines</li>
          <li>Prescriptions must be from licensed medical practitioners</li>
          <li>We reserve the right to verify prescriptions with issuing doctors</li>
          <li>Expired or invalid prescriptions will not be accepted</li>
        </ul>
        
        <h2>Order Processing</h2>
        <ul>
          <li>Orders are subject to product availability</li>
          <li>We reserve the right to cancel orders for any reason</li>
          <li>Prices are subject to change without notice</li>
          <li>Payment must be completed for order confirmation</li>
        </ul>
        
        <h2>Medical Disclaimer</h2>
        <p><strong>Important:</strong> Dawai365 is a licensed pharmacy, not a medical practice. Always consult qualified healthcare professionals for medical advice. Do not use our platform as a substitute for professional medical consultation.</p>
        
        <h2>Liability Limitations</h2>
        <ul>
          <li>We are not liable for adverse reactions to medicines</li>
          <li>Customers are responsible for checking medicine compatibility</li>
          <li>Our liability is limited to the value of products purchased</li>
        </ul>
        
        <h2>Governing Law</h2>
        <p>These terms are governed by Indian law and subject to the jurisdiction of Indian courts.</p>
      </div>
    </div>
  );
}

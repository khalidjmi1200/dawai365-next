import type { Metadata } from "next";

export const metadata: Metadata = { title: "Returns Policy" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">Returns & Refunds Policy</h1>
      
      <div className="prose prose-slate max-w-none">
        <h2>Return Eligibility</h2>
        <p>We accept returns for the following reasons:</p>
        <ul>
          <li>Damaged or defective products</li>
          <li>Wrong product delivered</li>
          <li>Expired products (rare, but we take full responsibility)</li>
        </ul>
        
        <h2>Non-Returnable Items</h2>
        <ul>
          <li>Prescription medicines (for safety and regulatory compliance)</li>
          <li>Personal care items that have been opened</li>
          <li>Items damaged due to misuse</li>
        </ul>
        
        <h2>Return Process</h2>
        <ol>
          <li>Contact our customer support within 7 days of delivery</li>
          <li>Provide order details and reason for return</li>
          <li>Our team will arrange pickup (free of charge)</li>
          <li>Refund will be processed within 5-7 business days after verification</li>
        </ol>
        
        <h2>Refund Methods</h2>
        <ul>
          <li>Original payment method (preferred)</li>
          <li>Bank transfer for cash on delivery orders</li>
          <li>Store credit (if requested)</li>
        </ul>
        
        <h2>Contact for Returns</h2>
        <p>Email: returns@dawai365.com | Phone: +91-XXXXXXXXXX</p>
      </div>
    </div>
  );
}

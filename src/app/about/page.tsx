import type { Metadata } from "next";

export const metadata: Metadata = { title: "About Dawai365" };

export default function Page() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-3xl font-bold text-slate-900 mb-8">About Dawai365</h1>
      
      <div className="prose prose-slate max-w-none space-y-8">
        <section>
          <h2>Your Trusted Online Pharmacy</h2>
          <p>Dawai365 is a licensed online pharmacy committed to making healthcare accessible, affordable, and convenient for everyone across India. We bridge the gap between patients and quality medicines through our digital-first approach.</p>
        </section>
        
        <section>
          <h2>Our Mission</h2>
          <p>To provide genuine, quality medicines with fast and reliable delivery, ensuring every Indian has access to essential healthcare products at their doorstep.</p>
        </section>
        
        <section>
          <h2>Why Choose Dawai365?</h2>
          <div className="grid md:grid-cols-2 gap-6 not-prose">
            <div className="bg-emerald-50 p-6 rounded-xl">
              <h3 className="font-semibold text-emerald-900 mb-2">✓ Licensed & Verified</h3>
              <p className="text-emerald-800 text-sm">Fully licensed pharmacy with qualified pharmacists</p>
            </div>
            <div className="bg-blue-50 p-6 rounded-xl">
              <h3 className="font-semibold text-blue-900 mb-2">✓ Genuine Medicines</h3>
              <p className="text-blue-800 text-sm">100% authentic products from authorized distributors</p>
            </div>
            <div className="bg-purple-50 p-6 rounded-xl">
              <h3 className="font-semibold text-purple-900 mb-2">✓ Fast Delivery</h3>
              <p className="text-purple-800 text-sm">Same-day delivery in metro cities, pan-India coverage</p>
            </div>
            <div className="bg-orange-50 p-6 rounded-xl">
              <h3 className="font-semibold text-orange-900 mb-2">✓ Secure & Private</h3>
              <p className="text-orange-800 text-sm">Your health data is protected with bank-level security</p>
            </div>
          </div>
        </section>
        
        <section>
          <h2>Our Services</h2>
          <ul>
            <li><strong>Prescription Medicines:</strong> Upload prescription and get medicines delivered</li>
            <li><strong>OTC Products:</strong> Over-the-counter medicines and health products</li>
            <li><strong>Healthcare Devices:</strong> Medical equipment and monitoring devices</li>
            <li><strong>Wellness Products:</strong> Nutrition, fitness, and personal care items</li>
            <li><strong>Consultation:</strong> Connect with licensed pharmacists for guidance</li>
          </ul>
        </section>
        
        <section>
          <h2>Quality Assurance</h2>
          <p>All medicines are sourced directly from authorized distributors and stored in temperature-controlled facilities. Our licensed pharmacists verify every prescription and ensure proper dispensing according to medical guidelines.</p>
        </section>
        
        <section className="bg-slate-50 p-6 rounded-xl">
          <h2>Contact Us</h2>
          <div className="grid md:grid-cols-2 gap-4 text-sm">
            <div>
              <strong>Customer Support:</strong><br/>
              Phone: +91-XXXXXXXXXX<br/>
              Email: support@dawai365.com
            </div>
            <div>
              <strong>Business Hours:</strong><br/>
              Mon-Sat: 9 AM - 9 PM<br/>
              Sunday: 10 AM - 6 PM
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

import { notFound } from "next/navigation";
import { use } from "react";

const articles: Record<string, any> = {
  "managing-type-2-diabetes": {
    title: "10 Tips for Managing Type 2 Diabetes",
    category: "Diabetes Care",
    published_at: "2024-01-15",
    content: `
      <h2>Understanding Type 2 Diabetes</h2>
      <p>Type 2 diabetes affects how your body processes blood sugar (glucose). Here are essential tips for management:</p>
      
      <h3>1. Monitor Blood Sugar Regularly</h3>
      <p>Check your blood glucose levels as recommended by your healthcare provider.</p>
      
      <h3>2. Follow a Balanced Diet</h3>
      <p>Focus on whole grains, lean proteins, and vegetables. Limit processed foods and sugary drinks.</p>
      
      <h3>3. Stay Physically Active</h3>
      <p>Aim for at least 150 minutes of moderate exercise per week.</p>
      
      <h3>4. Take Medications as Prescribed</h3>
      <p>Never skip doses and consult your doctor before making changes.</p>
      
      <p><strong>Disclaimer:</strong> This information is for educational purposes only. Always consult your healthcare provider for personalized medical advice.</p>
    `
  },
  "prevent-cold-flu-season": {
    title: "How to Prevent Cold and Flu This Season",
    category: "Prevention",
    published_at: "2024-01-10",
    content: `
      <h2>Staying Healthy During Cold & Flu Season</h2>
      <p>Prevention is the best medicine when it comes to seasonal illnesses.</p>
      
      <h3>Key Prevention Strategies:</h3>
      <ul>
        <li>Wash hands frequently with soap and water</li>
        <li>Get an annual flu vaccination</li>
        <li>Avoid touching your face</li>
        <li>Maintain distance from sick individuals</li>
        <li>Eat a balanced diet rich in vitamins</li>
        <li>Get adequate sleep (7-9 hours)</li>
      </ul>
      
      <h3>When to Seek Medical Care</h3>
      <p>Contact your healthcare provider if symptoms worsen or persist beyond 10 days.</p>
    `
  },
  "safe-medication-storage": {
    title: "Safe Medication Storage at Home",
    category: "Safety",
    published_at: "2024-01-05",
    content: `
      <h2>Proper Medicine Storage Guidelines</h2>
      <p>Correct storage ensures medication effectiveness and family safety.</p>
      
      <h3>Storage Best Practices:</h3>
      <ul>
        <li>Store in original containers with labels</li>
        <li>Keep in cool, dry places away from heat and moisture</li>
        <li>Avoid bathroom medicine cabinets due to humidity</li>
        <li>Check expiration dates regularly</li>
        <li>Keep medications out of children's reach</li>
        <li>Never share prescription medications</li>
      </ul>
      
      <h3>Disposal of Expired Medications</h3>
      <p>Take unused medications to pharmacy take-back programs or follow FDA disposal guidelines.</p>
    `
  },
  "understanding-blood-pressure": {
    title: "Understanding Blood Pressure Readings",
    category: "Heart Health",
    published_at: "2024-01-12",
    content: `
      <h2>What Your Blood Pressure Numbers Mean</h2>
      <p>Blood pressure is measured in millimeters of mercury (mmHg) and recorded as two numbers.</p>
      
      <h3>Blood Pressure Categories:</h3>
      <ul>
        <li><strong>Normal:</strong> Less than 120/80 mmHg</li>
        <li><strong>Elevated:</strong> 120-129 systolic and less than 80 diastolic</li>
        <li><strong>High Blood Pressure Stage 1:</strong> 130-139/80-89 mmHg</li>
        <li><strong>High Blood Pressure Stage 2:</strong> 140/90 mmHg or higher</li>
      </ul>
      
      <h3>Managing High Blood Pressure:</h3>
      <p>Lifestyle changes including diet, exercise, and medication can help control hypertension.</p>
    `
  },
  "vitamins-immune-support": {
    title: "Essential Vitamins for Immune Support",
    category: "Nutrition",
    published_at: "2024-01-08",
    content: `
      <h2>Key Vitamins for Immune Health</h2>
      <p>Certain vitamins play crucial roles in supporting your immune system.</p>
      
      <h3>Important Immune-Supporting Vitamins:</h3>
      <ul>
        <li><strong>Vitamin C:</strong> Found in citrus fruits, helps white blood cell function</li>
        <li><strong>Vitamin D:</strong> Supports immune cell regulation</li>
        <li><strong>Vitamin A:</strong> Maintains healthy skin and mucous membranes</li>
        <li><strong>Zinc:</strong> Essential for immune cell development</li>
        <li><strong>Vitamin E:</strong> Acts as an antioxidant</li>
      </ul>
      
      <h3>Getting Vitamins Naturally:</h3>
      <p>A balanced diet with fruits, vegetables, and whole grains provides most essential nutrients.</p>
    `
  },
  "first-aid-kit-essentials": {
    title: "First Aid Kit Essentials for Every Home",
    category: "Emergency Care",
    published_at: "2024-01-03",
    content: `
      <h2>Building Your Home First Aid Kit</h2>
      <p>Every household should have a well-stocked first aid kit for common emergencies.</p>
      
      <h3>Essential Items to Include:</h3>
      <ul>
        <li>Adhesive bandages (various sizes)</li>
        <li>Sterile gauze pads and tape</li>
        <li>Antiseptic wipes and ointment</li>
        <li>Pain relievers (acetaminophen, ibuprofen)</li>
        <li>Thermometer</li>
        <li>Disposable gloves</li>
        <li>Emergency contact numbers</li>
      </ul>
      
      <h3>Maintenance Tips:</h3>
      <p>Check expiration dates every 6 months and replace used or expired items promptly.</p>
    `
  }
};

export default function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const article = articles[slug];
  
  if (!article) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 sm:px-6 py-8 max-w-4xl">
      <div className="mb-6">
        <div className="text-sm text-emerald-600 font-medium mb-2">{article.category}</div>
        <h1 className="text-3xl font-bold mb-4">{article.title}</h1>
        <div className="text-slate-500 text-sm">{article.published_at}</div>
      </div>
      
      <div 
        className="prose max-w-none"
        dangerouslySetInnerHTML={{ __html: article.content }}
      />
      
      <div className="mt-8 p-4 bg-slate-50 rounded-lg">
        <p className="text-sm text-slate-600">
          <strong>Medical Disclaimer:</strong> This content is for informational purposes only and should not replace professional medical advice. Always consult with your healthcare provider before making any medical decisions.
        </p>
      </div>
    </div>
  );
}
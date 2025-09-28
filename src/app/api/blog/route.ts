import { NextResponse } from "next/server";

const articles = [
  {
    id: "1",
    title: "10 Tips for Managing Type 2 Diabetes",
    excerpt: "Simple lifestyle changes can help you control blood sugar levels and prevent complications from diabetes.",
    slug: "managing-type-2-diabetes",
    category: "Diabetes Care",
    published_at: "2024-01-15",
    source: "Based on WHO guidelines"
  },
  {
    id: "2", 
    title: "How to Prevent Cold and Flu This Season",
    excerpt: "Boost your immune system with proper hygiene, nutrition, and vaccination to stay healthy during flu season.",
    slug: "prevent-cold-flu-season",
    category: "Prevention",
    published_at: "2024-01-10",
    source: "CDC recommendations"
  },
  {
    id: "3",
    title: "Safe Medication Storage at Home", 
    excerpt: "Learn proper storage techniques to maintain medicine effectiveness and keep your family safe from accidental poisoning.",
    slug: "safe-medication-storage",
    category: "Safety",
    published_at: "2024-01-05",
    source: "FDA guidelines"
  },
  {
    id: "4",
    title: "Understanding Blood Pressure Readings",
    excerpt: "Know what your blood pressure numbers mean and when to seek medical attention for hypertension management.",
    slug: "understanding-blood-pressure",
    category: "Heart Health",
    published_at: "2024-01-12",
    source: "American Heart Association"
  },
  {
    id: "5",
    title: "Essential Vitamins for Immune Support",
    excerpt: "Discover which vitamins and minerals can help strengthen your immune system naturally through diet and supplements.",
    slug: "vitamins-immune-support",
    category: "Nutrition",
    published_at: "2024-01-08",
    source: "NIH research"
  },
  {
    id: "6",
    title: "First Aid Kit Essentials for Every Home",
    excerpt: "Build a comprehensive first aid kit with essential medicines and supplies for common household emergencies.",
    slug: "first-aid-kit-essentials",
    category: "Emergency Care",
    published_at: "2024-01-03",
    source: "Red Cross guidelines"
  }
];

export async function GET() {
  return NextResponse.json({ articles });
}
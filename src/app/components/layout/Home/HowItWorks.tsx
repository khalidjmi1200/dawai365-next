export default function HowItWorks() {
  const steps = [
    { title: "Search or upload RX", text: "Find products or upload your prescription securely." },
    { title: "Pharmacist verifies", text: "We verify your prescription and confirm your order." },
    { title: "Doorstep delivery", text: "Track your package and get medicine on time." },
  ];
  return (
    <section className="bg-white">
      <div className="container mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border p-4 sm:p-6">
          <h2 className="text-lg md:text-xl font-bold mb-4">How it works</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {steps.map((s) => (
              <div key={s.title} className="rounded-xl border p-4 bg-slate-50">
                <div className="font-semibold">{s.title}</div>
                <div className="text-sm text-slate-700 mt-1">{s.text}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

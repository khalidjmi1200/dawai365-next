export const metadata = { title: "Help Center" };
export default function Page() {
  return (
    <main className="container mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold mb-4">Help Center</h1>
      <div className="space-y-3 text-slate-700">
        <p>How can we help you today?</p>
        <ul className="list-disc ml-5">
          <li><a className="underline" href="/faq">FAQ</a></li>
          <li><a className="underline" href="/contact">Contact us</a></li>
          <li><a className="underline" href="/account/orders">Track your order</a></li>
          <li><a className="underline" href="/policies/returns">Returns policy</a></li>
          <li><a className="underline" href="/policies/shipping">Shipping policy</a></li>
          <li><a className="underline" href="/account/prescriptions">Upload prescription</a></li>
        </ul>
      </div>
    </main>
  );
}

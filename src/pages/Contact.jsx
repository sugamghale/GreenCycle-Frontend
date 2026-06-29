export default function Contact() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      <h1 className="font-heading text-4xl font-semibold text-emerald-950 mb-4">
        Contact <span className="italic text-emerald-700">Us</span>
      </h1>
      <p className="font-body text-gray-600 leading-relaxed mb-8">
        Have questions or feedback? We'd love to hear from you.
      </p>
      <div className="font-body space-y-4 text-gray-700">
        <div className="flex items-center gap-3">
          <span className="text-emerald-600 font-semibold">Email:</span>
          <span>hello@greencycle.np</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-emerald-600 font-semibold">Phone:</span>
          <span>+977-1-4XXXXXX</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-emerald-600 font-semibold">Address:</span>
          <span>Kathmandu, Nepal</span>
        </div>
      </div>
    </div>
  );
}

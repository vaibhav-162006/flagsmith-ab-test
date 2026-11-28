import SignupForm from '@/components/SignupForm';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white flex items-center justify-center px-4 py-12">
      <div className="w-full">
        <SignupForm />
      </div>

      {/* Experiment info banner */}
      <div className="fixed bottom-4 right-4 bg-gray-900 text-white text-xs px-3 py-2 rounded opacity-70 hover:opacity-100 transition-opacity">
        Flagsmith Experiment: signup_form_fields
      </div>
    </main>
  );
}
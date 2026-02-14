import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center space-y-8">
        <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          AI Video Host Platform
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto">
          Create stunning product demonstration videos with AI-powered hosts.
          Upload your product, configure your AI host personality, and generate
          professional videos in minutes.
        </p>
        <div className="flex gap-4 justify-center pt-8">
          <Link
            href="/create"
            className="px-8 py-4 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
          >
            Create Video
          </Link>
          <Link
            href="/projects"
            className="px-8 py-4 bg-gray-100 text-gray-900 rounded-lg font-semibold hover:bg-gray-200 transition"
          >
            My Projects
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 mt-4 sm:mt-8">
      <div className="bg-rose-100 rounded-xl shadow-sm p-4 sm:p-8">

        <h1 className="text-2xl font-bold mb-2 text-pink-700">About EchoFlow</h1>
        <p className="text-sm text-gray-500 mb-8">
          A space to pause, reflect, and create together — one contribution at a time.
        </p>

        {/* What */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-2">What is EchoFlow?</h2>
          <p className="text-sm text-gray-700 leading-relaxed">
            EchoFlow is a collaborative creativity platform where stories, debates,
            perspectives, and appreciation messages grow through the voices of many
            people, not just one. Instead of writing alone, you contribute a piece
            at a time — and watch something unfold that no single person could have
            written on their own.
          </p>
        </section>

        {/* The four types */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3">Four ways to contribute</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className=" border-purple-300 pl-3">
              <p className="text-sm font-medium text-purple-700">🕮 Story</p>
              <p className="text-xs text-gray-500">Build a story, one paragraph at a time.</p>
            </div>
            <div className="border-amber-300 pl-3">
              <p className="text-sm font-medium text-amber-700">⋆𓆩⚔𓆪 Debate</p>
              <p className="text-xs text-gray-500">Present arguments and counterarguments on a topic.</p>
            </div>
            <div className="border-green-300 pl-3">
              <p className="text-sm font-medium text-green-700">🗫 Perspective</p>
              <p className="text-xs text-gray-500">Explore the same event through different viewpoints.</p>
            </div>
            <div className="border-pink-300 pl-3">
              <p className="text-sm font-medium text-pink-700">𖹭𓆩❤︎𓆪 Appreciation</p>
              <p className="text-xs text-gray-500">Write something meaningful about a friend.</p>
            </div>
          </div>
        </section>

        {/* The two modes */}
        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-3">Two ways to collaborate</h2>
          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium">Friends mode</p>
              <p className="text-xs text-gray-500">
                Invite up to 6 friends with a shareable link. Choose whether the
                chain stays private between you, or becomes public for anyone to read.
              </p>
            </div>
            <div>
              <p className="text-sm font-medium"> Community mode</p>
              <p className="text-xs text-gray-500">
                Open to anyone. Contributions are anonymous, and each person can
                add one paragraph per chain per day, to keep things thoughtful
                rather than rushed.
              </p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section>
          <h2 className="text-lg font-semibold mb-2">How it works</h2>
          <ol className="text-sm text-gray-700 space-y-1 list-decimal list-inside">
            <li>Pick a chain type and get a random starting prompt</li>
            <li>Write your first thought to begin the chain</li>
            <li>Invite friends, or let the community carry it forward</li>
            <li>Watch it grow — one contribution, one voice at a time</li>
          </ol>
        </section>

      </div>
    </div>
  )
}
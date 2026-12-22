export function WelcomeScreen() {
  return (
    <section className="flex flex-col items-center px-4 pb-4 text-center">
      <div
        aria-hidden="true"
        className="mb-5 flex size-16 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground"
      >
        AM
      </div>
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        Ask anything about Aditya.
      </h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
        Aditya Mishra is a full-stack and AI developer. Ask about his
        experience, projects, skills or education.
      </p>
    </section>
  );
}

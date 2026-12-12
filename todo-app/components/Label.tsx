export const Label = ({ htmlFor, children }: { htmlFor: string; children: React.ReactNode }) => (
  <label htmlFor={htmlFor} className="mb-1 block font-mono text-xs font-semibold tracking-widest text-accent-ink uppercase">
    {children}
  </label>
);
